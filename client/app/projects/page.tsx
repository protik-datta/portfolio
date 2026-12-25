import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { PortfolioTheme } from "@/components/layout/PortfolioTheme";
import { getPortfolio } from "@/lib/portfolio";
import { indexPath, visibleProjects } from "@/lib/projects";
import { buildProjectMetadata } from "@/lib/seo";
import { Gallery } from "./Gallery";
import s from "./Index.module.css";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const { content } = await getPortfolio();
  return buildProjectMetadata(content, content.projects.indexSeo, {
    title: content.projects.labels.index,
    description: content.projects.title.subtitle || content.site.description,
    url: indexPath,
  });
}

export default async function ProjectIndex() {
  await connection();
  const { content } = await getPortfolio();
  const projects = visibleProjects(content);
  if (!projects.length) notFound();
  const { labels } = content.projects;
  const items = projects.map(
    (
      {
        slug,
        title,
        description,
        tags,
        category,
        image,
        mobileImage,
        imageAlt,
      },
      i,
    ) => ({
      slug,
      title,
      description,
      tags,
      category,
      image: image || mobileImage,
      imageAlt,
      number: String(i + 1).padStart(2, "0"),
    }),
  );

  return (
    <>
      <PortfolioTheme theme={content.theme} />
      <main className={s.index}>
        <header>
          <a href={content.projects.backHref} className={s.home}>
            <ArrowLeft size={18} aria-hidden /> {content.site.name}
          </a>
          <h1>
            {labels.index}
            <span aria-hidden>.</span>
          </h1>
        </header>
        <Gallery
          items={items}
          all={labels.back}
          more={labels.more}
          open={labels.open}
          filter={labels.filter}
        />
      </main>
    </>
  );
}
