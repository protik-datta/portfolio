import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getPortfolio } from "@/lib/portfolio";
import { buildProjectMetadata } from "@/lib/seo";
import { assignStyles, projectPath, visibleProjects, visibleScenes } from "@/lib/projects";
import { PortfolioTheme } from "@/components/layout/PortfolioTheme";
import { StoryMotion } from "@/components/sections/projects/StoryMotion";
import s from "@/components/sections/projects/Projects.module.css";

const Title = dynamic(
  () => import("@/components/sections/projects/scenes/Title"),
);
const Reveal = dynamic(
  () => import("@/components/sections/projects/scenes/Reveal"),
);
const Problem = dynamic(
  () => import("@/components/sections/projects/scenes/Problem"),
);
const Features = dynamic(
  () => import("@/components/sections/projects/scenes/Features"),
);
const Flow = dynamic(
  () => import("@/components/sections/projects/scenes/Flow"),
);
const Finale = dynamic(
  () => import("@/components/sections/projects/scenes/Finale"),
);

type Props = { params: Promise<{ slug: string }> };

async function lookup({ params }: Props) {
  await connection();
  const { slug } = await params;
  const { content } = await getPortfolio();
  const items = visibleProjects(content);
  const index = items.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  return {
    content,
    items,
    project: items[index],
    next: items.length > 1 ? items[(index + 1) % items.length] : undefined,
  };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { content, project } = await lookup(props);
  return buildProjectMetadata(content, project.seo, {
    title: `${project.title} | ${content.site.name}`,
    description: project.description || project.problem || project.title,
    url: projectPath(project),
    image: project.image,
    imageAlt: project.imageAlt,
    keywords: project.tags,
  });
}

export default async function Story(props: Props) {
  const { content, items, project, next } = await lookup(props);
  const { site, projects } = content;
  const style = assignStyles(projects.items).get(project.id)!;
  const scene = { project: { ...project, style }, projects: { ...projects, items } };
  const sections = { reveal: Reveal, problem: Problem, features: Features, flow: Flow };
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.description,
    url: new URL(projectPath(project), site.url).href,
    image: project.image ? new URL(project.image, site.url).href : undefined,
    codeRepository: project.githubUrl.startsWith("https://")
      ? project.githubUrl
      : undefined,
    keywords: project.tags,
    author: { "@type": "Person", name: site.name, url: site.url },
  };

  return (
    <>
      <PortfolioTheme theme={content.theme} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <main
        id="story"
        className={s.story}
        data-layout={style.layout}
        data-accent={style.accent}
        data-motion={style.motion}
      >
        <Title {...scene} />
        {visibleScenes(project).map(({ id }) => {
          const Section = sections[id];
          return <Section key={id} {...scene} />;
        })}
        <Finale {...scene} next={next} />
        <StoryMotion />
      </main>
    </>
  );
}
