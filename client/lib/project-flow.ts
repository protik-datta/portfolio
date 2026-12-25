import type { FlowType, ProjectItem } from "@/types/portfolio";

const suggestions: [RegExp, FlowType][] = [
  [/file|pdf|openssl|brotli|compress|upload|convert/i, "file-transform"],
  [/filter|sort|search|catalog|commerce|elastic/i, "filter-sort"],
  [/branch|router|workflow|decision/i, "branching"],
  [/before|after|image|editor|design|remov/i, "before-after"],
  [/api|express|axios|graphql|gemini|server|socket/i, "request-response"],
];

export function suggestedFlow(tags: string[]): FlowType {
  return (
    suggestions.find(([pattern]) =>
      tags.some((tag) => pattern.test(tag)),
    )?.[1] ?? "pipeline"
  );
}

export function resolvedFlow({
  flowType,
  tags,
}: Pick<ProjectItem, "flowType" | "tags">) {
  return flowType && flowType !== "auto" ? flowType : suggestedFlow(tags);
}
