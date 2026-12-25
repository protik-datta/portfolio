import { deploymentOrigin, portfolioApiOrigin } from "../client/lib/deployment-env";

export const adminBasePath = "/admin";

export function adminApiUrl(path: string) {
  return new URL("/api/admin" + path, portfolioApiOrigin());
}

export function publicPortfolioOrigin() {
  return deploymentOrigin(
    "NEXT_PUBLIC_PORTFOLIO_URL",
    process.env.NEXT_PUBLIC_PORTFOLIO_URL,
    "http://localhost:3000",
  );
}
