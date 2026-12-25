"use client";

import { useDiagram } from "./useDiagram";
import type { Projects } from "@/lib/projects";

function pack(t: gsap.core.Timeline, svg: SVGSVGElement) {
  const ratio = Number(svg.dataset.bytes);
  t.from("[data-grid]", { opacity: 0, y: 12, duration: 0.6 })
    .addLabel("step2")
    .to("[data-grid]", {
      scaleX: ratio,
      transformOrigin: "center center",
      duration: 0.8,
    })
    .to("[data-source]", { opacity: 0, duration: 0.2 }, 0.8)
    .to("[data-archive]", { opacity: 1, duration: 0.25 }, 1.2)
    .addLabel("step3", 2)
    .to("[data-archive]", { opacity: 0, duration: 0.18 }, "step3")
    .to("[data-grid]", { scaleX: 1, duration: 0.65 })
    .to("[data-source]", { opacity: 1, duration: 0.24 }, 2.56);
}

export default function Bytes({
  sample,
  values,
  illustrations,
}: {
  sample: string;
  values: string[];
  illustrations: Projects["illustrations"];
}) {
  const ref = useDiagram(pack);
  const [original, compressed] = values.map(Number);
  if (!(original > 0 && compressed > 0)) return null;
  return (
    <svg
      ref={ref}
      viewBox="0 0 500 410"
      data-bytes={compressed / original}
      fill="currentColor"
    >
      <defs>
        <pattern id="bits" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" rx="2" />
        </pattern>
      </defs>
      <rect
        x="32"
        y="46"
        width="432"
        height="224"
        fill="url(#bits)"
        opacity=".15"
      />
      <rect
        data-grid
        data-animate
        x="32"
        y="46"
        width="432"
        height="224"
        fill="url(#bits)"
      />
      <g textAnchor="middle" fontFamily="monospace" fontSize="22">
        <g data-source data-animate>
          <text x="250" y="320">
            {sample}
          </text>
          <text x="250" y="370" fill="hsl(var(--foreground))" fontSize="40">
            {original.toLocaleString("en-US")} {illustrations.byteUnit}
          </text>
        </g>
        <g data-archive data-animate opacity="0">
          <text x="250" y="320">
            {sample.replace(/\.[^.]+$/, "")}{illustrations.archiveExtension}
          </text>
          <text x="250" y="370" fill="hsl(var(--foreground))" fontSize="40">
            {compressed.toLocaleString("en-US")} {illustrations.byteUnit}
          </text>
        </g>
      </g>
    </svg>
  );
}
