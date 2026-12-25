import path from "node:path";
import type { NextConfig } from "next";
import { adminBasePath, adminApiUrl, publicPortfolioOrigin } from "./paths";

const apiDestination = adminApiUrl("/:path*").href;
publicPortfolioOrigin();

const privateHeaders = [
  { key: "Cache-Control", value: "private, no-store" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const config: NextConfig = {
  basePath: adminBasePath,
  async rewrites() {
    return [{ source: "/api/:path*", destination: apiDestination }];
  },
  async headers() {
    return ["/", "/login"].map((source) => ({ source, headers: privateHeaders }));
  },
  devIndicators: false,
  poweredByHeader: false,
  experimental: {
    // Avoid Turbopack's task-cache panic during cross-app builds.
    turbopackFileSystemCacheForBuild: false,
  },
  turbopack: {
    root: path.resolve(import.meta.dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default config;
