import type { NextConfig } from "next";
import { deploymentOrigin, portfolioApiOrigin } from "./lib/deployment-env";

const backend = portfolioApiOrigin();
const admin = deploymentOrigin(
  "PORTFOLIO_ADMIN_URL",
  process.env.PORTFOLIO_ADMIN_URL,
  "http://localhost:3001",
);
if (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
  deploymentOrigin("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL);
}

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/admin/:path*",
        destination: new URL("/admin/:path*", admin).href,
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/portfolio/public/:path*",
        destination: new URL("/api/public/:path*", backend).href,
      },
      { source: "/opengraph-image", destination: "/share-image" },
      { source: "/twitter-image", destination: "/share-image" },
    ];
  },
  devIndicators: false,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
