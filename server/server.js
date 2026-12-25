import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { ObjectId } from "mongodb";
import { connectDatabase, contentId, defaults, production, setting, siteOrigin } from "./config.js";
import { auth } from "./auth.js";
import {
  credentialsSchema,
  messageSchema,
  projectsSchema,
  portfolioSchema,
  readSchema,
  updateSchema,
} from "./schema.js";
import { uploadImage, uploadLimit, uploadTypes } from "./uploads.js";

const origin = siteOrigin();
const adminOrigin = siteOrigin("ADMIN_ORIGIN", "http://localhost:3001");
const proxyHops = Number(setting("TRUST_PROXY_HOPS", "0"));
if (!Number.isSafeInteger(proxyHops) || proxyHops < 0)
  throw new Error("TRUST_PROXY_HOPS must be a nonnegative integer.");
const host = process.env.HOST?.trim() || (production ? "0.0.0.0" : "127.0.0.1");
const port = Number(setting("PORT", "4000"));
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("PORT must be an integer from 1 to 65535.");

const { client, db } = await connectDatabase();
const portfolios = db.collection("portfolios");
const inbox = db.collection("inbox");
await Promise.all([
  db
    .collection("sessions")
    .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  inbox.createIndex({ createdAt: -1, _id: -1 }),
]);

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", proxyHops);
app.use(helmet());
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const expectedOrigin = /^\/admin(?:\/|$)/i.test(req.path) ? adminOrigin : origin;
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    req.get("origin") !== expectedOrigin
  ) {
    return res.status(403).json({ error: "Request origin is not allowed." });
  }
  next();
});

const json = express.json({ limit: "16kb", inflate: false });
const contentJson = express.json({ limit: "512kb", inflate: false });
const limiter = (limit, windowMs) =>
  rateLimit({
    limit,
    windowMs,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many requests. Try again later." },
  });

function validate(schema) {
  return (req, res, next) => {
    if (!req.is("application/json"))
      return res.status(415).json({ error: "Send application/json." });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        error: "Check the submitted fields.",
        fields: parsed.error.issues
          .slice(0, 20)
          .map(({ path, message }) => ({ path: path.join("."), message })),
      });
    }
    req.input = parsed.data;
    next();
  };
}

app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Supply defaults for fields added after a portfolio was first published.
function withContentDefaults(content) {
  const categories = content.skills.categories.map((category) => ({
    ...category,
    role:
      category.role ??
      defaults.skills.categories.find((item) => item.id === category.id)
        ?.role ??
      "",
  }));
  return {
    ...content,
    projects: projectsSchema.parse(content.projects),
    about: portfolioSchema.shape.about.parse(content.about),
    github: portfolioSchema.shape.github.parse(content.github),
    layout: portfolioSchema.shape.layout.parse(content.layout),
    navItems: portfolioSchema.shape.navItems.parse(content.navItems),
    services: portfolioSchema.shape.services.parse(content.services),
    contact: portfolioSchema.shape.contact.parse(content.contact),
    theme: portfolioSchema.shape.theme.parse(content.theme),
    seo: portfolioSchema.shape.seo.parse(content.seo),
    skills: portfolioSchema.shape.skills.parse({ ...content.skills, categories }),
  };
}

app.get("/api/public/content", async (_req, res) => {
  const document = await portfolios.findOne({ _id: contentId });
  if (!document)
    return res.status(503).json({ error: "Portfolio has not been seeded." });
  res.json({
    content: withContentDefaults(document.content),
    updatedAt: document.updatedAt,
  });
});

app.post(
  "/api/public/contact",
  limiter(6, 15 * 60_000),
  json,
  validate(messageSchema),
  async (req, res) => {
    const { name, email, message, service } = req.input;
    const result = await inbox.insertOne({
      name,
      email,
      message,
      service,
      read: false,
      createdAt: new Date(),
    });
    if (!result.acknowledged) return res.sendStatus(503);
    res.status(201).json({ received: true });
  },
);

const admin = express.Router();
const authentication = auth(db);
app.use("/api/admin", admin);
admin.use(limiter(120, 60_000));
admin.post(
  "/login",
  limiter(8, 15 * 60_000),
  json,
  validate(credentialsSchema),
  authentication.login,
);
admin.use(authentication.requireAdmin);
admin.get("/session", (_req, res) => res.json({ authenticated: true }));
admin.post("/logout", authentication.logout);

admin.get("/content", async (_req, res) => {
  const document = await portfolios.findOne({ _id: contentId });
  if (!document)
    return res.status(503).json({ error: "Portfolio has not been seeded." });
  res.json({
    content: withContentDefaults(document.content),
    revision: document.revision,
    updatedAt: document.updatedAt,
  });
});

admin.put("/content", contentJson, validate(updateSchema), async (req, res) => {
  const { content, revision } = req.input;
  const updatedAt = new Date();
  const result = await portfolios.updateOne(
    { _id: contentId, revision },
    { $set: { content, updatedAt }, $inc: { revision: 1 } },
  );
  if (!result.matchedCount)
    return res
      .status(409)
      .json({ error: "The portfolio changed. Reload before saving again." });
  res.json({ revision: revision + 1, content, projects: content.projects, updatedAt });
});

admin.post(
  "/uploads",
  limiter(12, 15 * 60_000),
  express.raw({
    type: uploadTypes,
    limit: uploadLimit,
    inflate: false,
  }),
  uploadImage,
);

admin.get("/inbox", async (req, res) => {
  const rawPage = req.query.page ?? "1";
  if (typeof rawPage !== "string" || !/^[1-9][0-9]{0,3}$/.test(rawPage)) {
    return res.status(422).json({ error: "Use a valid page number." });
  }
  const page = Number(rawPage);
  const limit = 20;
  const messages = await inbox
    .find()
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit + 1)
    .toArray();
  res.json({
    messages: messages.slice(0, limit),
    page,
    hasMore: messages.length > limit,
  });
});

admin.get("/inbox/summary", async (_req, res) => {
  const counts = await inbox.aggregate([{
    $group: {
      _id: null,
      total: { $sum: 1 },
      unread: { $sum: { $cond: [{ $eq: ["$read", false] }, 1, 0] } },
    },
  }]).next();
  res.json({ total: counts?.total ?? 0, unread: counts?.unread ?? 0 });
});

admin.patch("/inbox/:id", json, validate(readSchema), async (req, res) => {
  if (!/^[\da-f]{24}$/i.test(req.params.id))
    return res.status(422).json({ error: "Invalid message ID." });
  const result = await inbox.updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: req.input },
  );
  if (!result.matchedCount)
    return res.status(404).json({ error: "Message not found." });
  res.status(204).end();
});

app.use((_req, res) => res.status(404).json({ error: "Endpoint not found." }));
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 413)
    return res.status(413).json({ error: "Request is too large." });
  if (error.status === 400 || error.status === 415)
    return res.status(error.status).json({ error: "Invalid request body." });
  console.error(error.name, error.code ?? "");
  res.status(500).json({ error: "Unexpected server error." });
});

const server = app.listen(port, host);
server.requestTimeout = 30_000;
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => server.close(() => client.close()));
}
