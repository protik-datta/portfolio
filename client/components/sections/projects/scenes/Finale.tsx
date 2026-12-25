import { ArrowRight } from "lucide-react";
import { projectPath, type SceneProps } from "@/lib/projects";
import type { ProjectItem } from "@/types/portfolio";
import { ProjectLinks } from "../ProjectLinks";
import s from "../Projects.module.css";

export default function Finale({
  project,
  projects,
  next,
}: SceneProps & { next?: ProjectItem }) {
  return (
    <footer
      id="stack"
      className={s.finale}
      data-finale={project.style.finaleStyle}
    >
      {!!project.tags.length && (
        <div data-enter>
          <h2 className={s.kicker}>{projects.labels.stack}</h2>
          <ul>
            {project.tags.map((tag, i) => (
              <li key={i}>{tag}</li>
            ))}
          </ul>
        </div>
      )}
      <ProjectLinks project={project} projects={projects} />
      <a href={next ? projectPath(next) : projects.backHref} className={s.next}>
        <div>
          {next && <span className={s.kicker}>{projects.labels.next}</span>}
          <strong>{next ? next.title : projects.labels.back}</strong>
        </div>
        <ArrowRight aria-hidden />
      </a>
    </footer>
  );
}
