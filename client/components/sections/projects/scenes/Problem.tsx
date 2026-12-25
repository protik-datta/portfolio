import type { SceneProps } from "@/lib/projects";
import s from "../Projects.module.css";

export default function Problem({ project, projects }: SceneProps) {
  return (
    <section
      id="problem"
      className={s.problem}
      data-problem={project.style.problemStyle}
    >
      <div data-enter>
        <p className={s.kicker}>{projects.labels.problem}</p>
        <h2>{project.problem}</h2>
      </div>
      {project.context && (
        <p className={s.summary} data-enter>
          {project.context}
        </p>
      )}
    </section>
  );
}
