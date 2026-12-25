import { connectDatabase, contentId, defaults } from "./config.js";
import { projectsSchema } from "./schema.js";

// Upgrade a seeded portfolio without replacing any admin-edited stories.
const { client, db } = await connectDatabase();
try {
  const portfolios = db.collection("portfolios");
  const current = await portfolios.findOne({ _id: contentId });
  if (!current) throw new Error("Run npm run seed first.");
  const projects = projectsSchema.parse(current.content.projects);
  const incoming = defaults.projects.items.filter(
    (item) => !projects.items.some((existing) => existing.slug === item.slug),
  );
  if (incoming.length) {
    let id = Math.max(0, ...projects.items.map((item) => item.id));
    const items = projects.items.concat(
      incoming.map((item) => ({ ...item, id: ++id })),
    );
    if (projects.labels.sample === "Sample file")
      projects.labels.sample = defaults.projects.labels.sample;
    const result = await portfolios.updateOne(
      { _id: contentId, revision: current.revision },
      {
        $set: {
          "content.projects": projectsSchema.parse({ ...projects, items }),
          updatedAt: new Date(),
        },
        $inc: { revision: 1 },
      },
    );
    if (!result.matchedCount)
      throw new Error(
        "Portfolio changed during import. Retry the project seed.",
      );
  }
  console.log(`Added ${incoming.length} projects.`);
} finally {
  await client.close();
}
