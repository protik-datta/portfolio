import { indexPath, projectPath, visibleProjects } from "@/lib/projects";
import type { MetadataRoute } from "next";
import { getPortfolio } from "@/lib/portfolio";
import { pageIndexing } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { content, updatedAt } = await getPortfolio();
  const { site, seo } = content;
  const items = visibleProjects(content);
  const { indexSeo } = content.projects;
  return [
    ...(seo.index ? [{
      url: new URL(seo.canonical, site.url).href,
      lastModified: updatedAt,
      changeFrequency: seo.sitemap.changeFrequency as MetadataRoute.Sitemap[number]["changeFrequency"],
      priority: seo.sitemap.priority,
    }] : []),
    ...(items.length && pageIndexing(content, indexSeo)
      ? [{ url: new URL(indexSeo.canonical || indexPath, site.url).href, lastModified: updatedAt }]
      : []),
    ...items.filter((project) => pageIndexing(content, project.seo)).map((project) => ({
      url: new URL(project.seo.canonical || projectPath(project), site.url).href,
      lastModified: updatedAt,
    })),
  ];
}
