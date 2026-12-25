import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { adminId, cookieName, production } from "./config.js";

const derive = promisify(scrypt);
const digest = (value) => createHash("sha256").update(value).digest();
const ttl = 8 * 60 * 60 * 1000;
const cookie = {
  httpOnly: true,
  secure: production,
  sameSite: "strict",
  path: "/",
};

async function passwordKey(password, salt) {
  return derive(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
}

export async function hashPassword(password) {
  const salt = randomBytes(24);
  const hash = await passwordKey(password, salt);
  return { salt: salt.toString("hex"), hash: hash.toString("hex") };
}

function sessionId(req) {
  const prefix = cookieName + "=";
  const token = req
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);
  return token && /^[a-f\d]{64}$/.test(token)
    ? digest(token).toString("hex")
    : null;
}

export function auth(db) {
  const admins = db.collection("admins");
  const sessions = db.collection("sessions");

  async function login(req, res) {
    const admin = await admins.findOne({ _id: adminId });
    const salt = admin ? Buffer.from(admin.salt, "hex") : Buffer.alloc(24);
    const actual = await passwordKey(req.input.password, salt);
    const passwordMatches = timingSafeEqual(
      actual,
      admin ? Buffer.from(admin.hash, "hex") : Buffer.alloc(64),
    );
    const emailMatches = timingSafeEqual(
      digest(req.input.email),
      digest(admin?.email ?? ""),
    );
    if (!admin || !passwordMatches || !emailMatches)
      return res.status(401).json({ error: "Invalid credentials." });

    const oldId = sessionId(req);
    if (oldId) await sessions.deleteOne({ _id: oldId });
    const token = randomBytes(32).toString("hex");
    await sessions.insertOne({
      _id: digest(token).toString("hex"),
      expiresAt: new Date(Date.now() + ttl),
    });
    res
      .cookie(cookieName, token, { ...cookie, maxAge: ttl })
      .json({ email: admin.email });
  }

  async function requireAdmin(req, res, next) {
    const id = sessionId(req);
    if (
      !id ||
      !(await sessions.findOne({ _id: id, expiresAt: { $gt: new Date() } }))
    ) {
      return res.status(401).json({ error: "Sign in required." });
    }
    req.sessionId = id;
    next();
  }

  async function logout(req, res) {
    await sessions.deleteOne({ _id: req.sessionId });
    res.clearCookie(cookieName, cookie).sendStatus(204);
  }

  return { login, logout, requireAdmin };
}
