import {
  adminId,
  connectDatabase,
  contentId,
  defaults,
  initialRevision,
  siteOrigin,
} from "./config.js";
import { hashPassword } from "./auth.js";
import { credentialsSchema, portfolioSchema } from "./schema.js";

const { client, db } = await connectDatabase();
try {
  const admins = db.collection("admins");
  if (!(await admins.findOne({ _id: adminId }))) {
    const { email, password } = credentialsSchema.parse({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    if (password.length < 14)
      throw new Error("ADMIN_PASSWORD must contain at least 14 characters.");
    await admins.updateOne(
      { _id: adminId },
      { $setOnInsert: { email, ...(await hashPassword(password)) } },
      { upsert: true },
    );
  }

  const content = portfolioSchema.parse({
    ...defaults,
    site: { ...defaults.site, url: siteOrigin() },
  });
  await db
    .collection("portfolios")
    .updateOne(
      { _id: contentId },
      {
        $setOnInsert: {
          content,
          revision: initialRevision,
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );
} finally {
  await client.close();
}
