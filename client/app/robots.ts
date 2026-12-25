import type { MetadataRoute } from "next";
import { getPortfolio } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const {
    content: { site, seo },
  } = await getPortfolio();
  const { crawlers } = seo;
  const protectedPaths = ["/api/", "/admin/"];
  const rule = {
    userAgent: crawlers.userAgent,
    allow: crawlers.allow,
    disallow: [...new Set([...crawlers.disallow, ...protectedPaths])],
  };
  return {
    rules: crawlers.userAgent === "*" ? [rule] : [rule, { userAgent: "*", disallow: protectedPaths }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
