import type { SceneProps } from "@/lib/projects";
import { resolvedFlow } from "@/lib/project-flow";
import { FlowPreview } from "../FlowPreview";
import { Signature } from "../Signature";
import s from "../Projects.module.css";

export default function Flow({ project, projects }: SceneProps) {
  if (project.flowType && project.flow.length >= 3) {
    return (
      <section id="flow" className={s.flow}>
        <h2 className={s.kicker}>{projects.labels.flow}</h2>
        <FlowPreview steps={project.flow} type={resolvedFlow(project)} />
      </section>
    );
  }
  const sample = !project.flowType && project.signature && project.sample;
  return (
    <section id="flow" className={s.flow} data-flow={project.style.flowStyle}>
      <h2 className={s.kicker}>{projects.labels.flow}</h2>
      <div className={s.diagram}>
        {sample && (
          <figure className={s.figure}>
            <Signature
              name={project.signature}
              sample={sample}
              values={project.sampleValues}
              illustrations={projects.illustrations}
            />
            <figcaption>
              {projects.labels.sample} · {sample}
            </figcaption>
          </figure>
        )}
        <ol>
          {project.flow.map((step, i) => (
            <li key={i} data-step>
              <span className={s.number}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{step.title}</h3>
                {step.description && <p>{step.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
