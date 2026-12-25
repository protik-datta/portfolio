import { ArrowRight } from "lucide-react";
import { projectPath } from "@/lib/projects";
import type { ProjectItem } from "@/types/portfolio";
import { Screens } from "./Screens";
import s from "./Projects.module.css";

export function ProjectCard({
  project,
  label,
  index,
}: {
  project: ProjectItem;
  label: string;
  index: number;
}) {
  return (
    <article className={s.card}>
      <a href={projectPath(project)} className={s.cardLink}>
        <div className={s.intro}>
          <span className={s.kicker}>
            {String(index + 1).padStart(2, "0")} /{" "}
            {project.tags.slice(0, 3).join(" · ")}
          </span>
          <h3 style={{ viewTransitionName: `project-${project.slug}` }}>
            {project.title}
          </h3>
          <p>{project.description}</p>
          <span className={s.cta}>
            {label} <ArrowRight size={19} aria-hidden />
          </span>
        </div>
        <Screens project={project} variant="overlap" />
      </a>
    </article>
  );
}
