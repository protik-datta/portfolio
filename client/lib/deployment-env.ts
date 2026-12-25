export function deploymentOrigin(
  key: string,
  value: string | undefined,
  developmentFallback?: string,
) {
  const production = process.env.NODE_ENV === "production";
  const configured = value?.trim() || (production ? undefined : developmentFallback);
  if (!configured) throw new Error(`${key} is required.`);

  const url = URL.parse(configured);
  if (
    !url ||
    !["http:", "https:"].includes(url.protocol) ||
    (production && url.protocol !== "https:") ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(`${key} must be an HTTP(S) origin and use HTTPS in production.`);
  }
  return url.origin;
}

export function portfolioApiOrigin() {
  return deploymentOrigin(
    "PORTFOLIO_API_URL",
    process.env.PORTFOLIO_API_URL,
    "http://127.0.0.1:4000",
  );
}
