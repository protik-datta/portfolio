import { ArrowUpRight } from "lucide-react";
import type { SceneProps } from "@/lib/projects";
import s from "./Projects.module.css";

export function ProjectLinks({ project, projects }: SceneProps) {
  const live = project.demoUrl?.trim();
  return (
    <div className={s.links}>
      {(!live || live === "#") && project.demoStatus && (
        <span className={s.status}>{project.demoStatus}</span>
      )}
      {[
        [live, projects.demoLabel],
        [project.githubUrl, projects.sourceLabel],
      ].map(([url, label]) =>
        url && url !== "#" ? (
          <a
            key={label}
            className={s.link}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label} <ArrowUpRight size={18} aria-hidden />
          </a>
        ) : null,
      )}
    </div>
  );
}
