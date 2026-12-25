import { ArrowDown, ArrowLeft } from "lucide-react";
import { visibleScenes, type SceneProps } from "@/lib/projects";
import s from "../Projects.module.css";

export default function Title({ project, projects }: SceneProps) {
  const index = projects.items.findIndex((p) => p.id === project.id);
  const firstScene = visibleScenes(project)[0]?.id;
  const destination = firstScene === "reveal" ? "preview" : firstScene || "stack";
  return (
    <header className={s.title} data-title={project.style.titleStyle}>
      <nav>
        <a
          className={s.link}
          href={
            projects.items.length > projects.homeLimit
              ? projects.indexHref
              : projects.backHref
          }
        >
          <ArrowLeft size={18} aria-hidden />
          {projects.labels.back}
        </a>
        <span className={s.kicker}>
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(projects.items.length).padStart(2, "0")}
        </span>
      </nav>
      <div className={s.headline}>
        {!!project.tags.length && (
          <p className={s.kicker}>{project.tags.slice(0, 3).join(" · ")}</p>
        )}
        <h1 style={{ viewTransitionName: `project-${project.slug}` }}>
          {project.title}
        </h1>
        {project.description && (
          <p className={s.summary}>{project.description}</p>
        )}
      </div>
      <svg
        aria-hidden
        className={s.thread}
        viewBox="0 0 1200 110"
        fill="none"
        stroke="currentColor"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M0 76 C310 76 365 17 490 24 S541 107 484 80 S560 6 645 42 S960 76 1200 76"
        />
        <circle cx="645" cy="42" r="4" fill="currentColor" />
      </svg>
      <a className={s.down} href={`#${destination}`}>
        <ArrowDown size={18} aria-hidden /> {projects.labels[destination]}
      </a>
    </header>
  );
}
