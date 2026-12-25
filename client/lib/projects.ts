import options from "@/data/project-options.json";
import type { Portfolio } from "./portfolio";
import type { ProjectItem, ProjectStyle } from "@/types/portfolio";

export type Projects = Portfolio["projects"];
export type SceneProps = { project: ProjectItem; projects: Projects };
export const indexPath = "/projects";
export const projectPath = (project: Pick<ProjectItem, "slug">) =>
  `${indexPath}/${project.slug}`;
export const visibleProjects = ({ sections, projects }: Portfolio) =>
  sections.some((section) => section.id === "projects" && section.visible)
    ? projects.items.filter(({ visible }) => visible)
    : [];

export function visibleScenes(project: ProjectItem) {
  const hasContent: Record<string, boolean> = {
    reveal: Boolean(project.image || project.mobileImage),
    problem: Boolean(project.problem),
    features: project.features.length > 0,
    flow: project.flow.length > 0,
  };
  return project.scenes.filter(({ id, visible }) => visible && hasContent[id]);
}

const keys = Object.keys(options) as (keyof ProjectStyle)[];
function choices(project: ProjectItem) {
  return keys.map((key) =>
    project.style[key] ? [project.style[key]] : options[key],
  );
}

// Reserve explicit choices first. Mixed radix enumerates every allowed combination
// without materializing the Cartesian product. The admin's display order is irrelevant.
export function assignStyles(items: ProjectItem[]) {
  const used = new Set<string>();
  const ranked = items
    .map((project) => {
      const variants = choices(project);
      const count = variants.reduce((n, list) => n * list.length, 1);
      return { project, variants, count };
    })
    .sort((a, b) => a.count - b.count || a.project.id - b.project.id);

  const result = new Map<number, ProjectStyle>();
  for (const { project, variants, count } of ranked) {
    const seed = [...project.slug].reduce(
      (hash, c) => (Math.imul(hash, 31) + c.charCodeAt(0)) >>> 0,
      0,
    );
    for (let offset = 0; offset < count; offset++) {
      let n = (seed + offset) % count;
      const values = variants.map((list) => {
        const value = list[n % list.length];
        n = Math.floor(n / list.length);
        return value;
      });
      const id = values.join("/");
      if (used.has(id) && offset + 1 < count) continue;
      used.add(id);
      result.set(
        project.id,
        Object.fromEntries(
          keys.map((key, i) => [key, values[i]]),
        ) as ProjectStyle,
      );
      break;
    }
  }
  return result;
}
