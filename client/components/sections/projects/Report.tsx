"use client";

import { useDiagram } from "./useDiagram";

function separate(t: gsap.core.Timeline) {
  t.from("[data-document]", { y: 25, opacity: 0, duration: 0.58 })
    .from("[data-sheet]", {
      x: 100,
      y: (i: number) => 56 - 56 * i,
      stagger: 0.09,
      duration: 0.85,
    })
    .from(
      "[data-note]",
      { x: -12, opacity: 0, stagger: 0.43, duration: 0.46 },
      1.35,
    );
}

export default function Report({
  sample,
  values,
}: {
  sample: string;
  values: string[];
}) {
  const ref = useDiagram(separate);
  return (
    <svg ref={ref} viewBox="0 0 500 410" fill="none">
      <g data-document data-animate>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(24 ${26 + 125 * i})`}>
            <g data-sheet data-animate>
              <rect width="200" height="106" rx="6" fill="var(--portfolio-report-page)" />
              {i === 0 ? (
                <text x="20" y="34" fontSize="18" fill="var(--portfolio-report-initials)">
                  {sample}
                </text>
              ) : (
                <path d="M20 29H91" stroke="var(--portfolio-report-heading)" strokeWidth="10" />
              )}
              <path
                d="M20 57H176M20 73H145M20 89H164"
                stroke="var(--portfolio-report-lines)"
                strokeWidth="5"
              />
            </g>
            <g data-note data-animate>
              <path d="M188 51H243" stroke="currentColor" strokeWidth="2" />
              <circle cx="238" cy="51" r="5" fill="currentColor" />
              <text x="261" y="44" fontSize="22" fill="hsl(var(--foreground))">
                {values[i * 2]}
              </text>
              <text x="261" y="73" fontSize="18" fill="currentColor">
                {values[i * 2 + 1]}
              </text>
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
