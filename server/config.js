import { MongoClient } from "mongodb";
import defaults from "../client/data/portfolio.json" with { type: "json" };

export { defaults };
export const production = process.env.NODE_ENV === "production";
export const cookieName = production
  ? "__Host-portfolio_session"
  : "portfolio_session";
export const contentId = "portfolio";
export const adminId = "owner";
export const initialRevision = 1;

export function setting(key, fallback) {
  const value = process.env[key]?.trim();
  if (value) return value;
  if (!production && fallback !== undefined) return fallback;
  throw new Error(`${key} is required.`);
}

export async function connectDatabase() {
  const database = setting("MONGODB_DATABASE", "portfolio");
  const client = new MongoClient(setting("MONGODB_URI"), {
    serverSelectionTimeoutMS: 5000,
  });
  await client.connect();
  const db = client.db(database);
  return { client, db };
}

export function siteOrigin(key = "SITE_ORIGIN", fallback = defaults.site.url) {
  const value = setting(key, fallback);
  const url = URL.parse(value);
  if (
    !url ||
    !["http:", "https:"].includes(url.protocol) ||
    (production && url.protocol !== "https:") ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error(
      `${key} must be an HTTP(S) origin and use HTTPS in production.`,
    );
  return url.origin;
}
