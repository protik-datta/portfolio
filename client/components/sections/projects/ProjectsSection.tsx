import { ArrowUpRight } from "lucide-react";
import type { Portfolio } from "@/lib/portfolio";
import { ProjectCard } from "./ProjectCard";
import s from "./Projects.module.css";

export function ProjectsSection({
  projects,
  site,
}: Pick<Portfolio, "projects" | "site">) {
  const items = projects.items.filter(({ visible }) => visible);
  if (!items.length) return null;
  return (
    <section
      className={s.home}
      id="projects"
      aria-labelledby="projects-heading"
    >
      <header className={s.sectionHead}>
        <div>
          <h2 id="projects-heading">
            {projects.title.prefix} <span>{projects.title.highlight}</span>
          </h2>
          {projects.title.subtitle && <p>{projects.title.subtitle}</p>}
        </div>
        <a
          className={s.link}
          href={site.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          {projects.githubLabel} <ArrowUpRight aria-hidden size={17} />
        </a>
      </header>
      {items.slice(0, projects.homeLimit).map((project, index) => (
        <ProjectCard
          key={project.id}
          project={project}
          index={index}
          label={projects.labels.open}
        />
      ))}
      {items.length > projects.homeLimit && (
        <a
          className={s.link}
          href={projects.indexHref}
          style={{ viewTransitionName: "projects-index" }}
        >
          {projects.labels.viewAll} <ArrowUpRight aria-hidden size={18} />
        </a>
      )}
    </section>
  );
}
