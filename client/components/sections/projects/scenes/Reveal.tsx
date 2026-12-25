import type { SceneProps } from "@/lib/projects";
import { Screens } from "../Screens";
import s from "../Projects.module.css";

export default function Reveal({ project, projects }: SceneProps) {
  return (
    <section id="preview" className={s.preview}>
      <h2 className={s.kicker}>{projects.labels.preview}</h2>
      <Screens project={project} variant={project.style.revealStyle} />
    </section>
  );
}
