"use client";

import { useDiagram } from "./useDiagram";
import type { Projects } from "@/lib/projects";

function filterGrid(t: gsap.core.Timeline, svg: SVGSVGElement) {
  const positions = Array.from(svg.querySelectorAll<SVGGElement>("[data-match]"),
    (garment) => Number(garment.dataset.match),
  );
  t.from("[data-piece]", { y: 18, opacity: 0, stagger: 0.04, duration: 0.46 })
    .to("[data-accessory]", {
      opacity: 0,
      scale: 0.74,
      transformOrigin: "center",
      duration: 0.45,
    })
    .to("[data-size]", { opacity: 1, duration: 0.36 }, 0.9)
    .to("[data-initial]", { opacity: 0, duration: 0.22 }, 0.9)
    .to(
      "[data-exclude]",
      { opacity: 0, scale: 0.76, transformOrigin: "center", duration: 0.5 },
      1.84,
    )
    .to("[data-color]", { opacity: 1, duration: 0.3 }, 2.04)
    .to(
      "[data-match]",
      {
        x: (i: number) => ((i % 4) - (positions[i] % 4)) * 114,
        y: (i: number) => (Math.floor(i / 4) - Math.floor(positions[i] / 4)) * 104,
        duration: 0.63,
      },
      2.29,
    );
}

function Garment({ type }: { type: string }) {
  if (type === "beanie")
    return <path d="M23 66V45a25 25 0 0 1 50 0v21ZM19 58H77V72H19Z" />;
  if (type === "hat")
    return (
      <path d="M16 65 27 30Q48 20 69 30L80 65Q48 80 16 65ZM20 52Q48 64 76 52" />
    );
  if (type === "dress")
    return (
      <path d="M36 10Q48 25 60 10L68 30 59 39 76 78Q48 89 20 78L37 39 28 30Z" />
    );
  return (
    <>
      <path d="M34 16Q48 33 62 16L85 29 76 49 68 45V79H28V45L20 49 11 29Z" />
      {type === "polo" && <path d="M34 16 39 32 48 24 57 32 62 16M48 24V43" />}
      {type === "jacket" && (
        <path d="M48 24V79M32 50H42V62H32ZM54 50H64V62H54Z" />
      )}
    </>
  );
}

export default function Wardrobe({
  values,
  illustrations,
}: {
  sample: string;
  values: string[];
  illustrations: Projects["illustrations"];
}) {
  const ref = useDiagram(filterGrid);
  return (
    <svg ref={ref} viewBox="0 0 500 410" fill="none">
      <g textAnchor="middle" fontSize="22" fill="hsl(var(--foreground))">
        <text data-initial data-animate x="250" y="44">
          {values[0]}
        </text>
        <text data-size data-animate opacity="0" x="168" y="44">
          {values[1]}
        </text>
        <text
          data-color
          data-animate
          opacity="0"
          x="321"
          y="44"
          fill="currentColor"
        >
          + {values[2]}
        </text>
      </g>
      {illustrations.wardrobe.map(({ shape, accessory, selected }, i) => (
        <g
          key={i}
          transform={`translate(${30 + (i % 4) * 114} ${76 + Math.floor(i / 4) * 104})`}
        >
          <g
            data-piece
            data-animate
            data-accessory={accessory ? "" : undefined}
            data-exclude={!accessory && !selected ? "" : undefined}
            data-match={!accessory && selected ? i : undefined}
          >
            <rect
              width="96"
              height="94"
              rx="12"
              fill="var(--portfolio-wardrobe-tile)"
              stroke="var(--portfolio-wardrobe-tile-border)"
            />
            <g
              stroke="var(--portfolio-wardrobe-outline)"
              strokeWidth="2"
              strokeLinejoin="round"
              fill={selected ? "var(--portfolio-wardrobe-selected)" : "var(--portfolio-wardrobe-garment)"}
            >
              <Garment type={shape} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
