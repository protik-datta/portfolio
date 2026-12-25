import type { SceneProps } from "@/lib/projects";
import { Capture } from "../Screens";
import s from "../Projects.module.css";

export default function Features({ project, projects }: SceneProps) {
  return (
    <section
      id="features"
      className={s.features}
      data-features={project.style.featureStyle}
    >
      <h2 className={s.kicker}>{projects.labels.features}</h2>
      {project.features.map((feature, i) => (
        <article key={i} className={s.feature} data-feature>
          <div data-enter>
            <span className={s.number}>{String(i + 1).padStart(2, "0")}</span>
            <h3>{feature.title}</h3>
            {feature.description && <p>{feature.description}</p>}
          </div>
          {feature.image && (
            <div className={s.frame}>
              <div data-zoom>
                <Capture src={feature.image} alt={feature.imageAlt} />
              </div>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
