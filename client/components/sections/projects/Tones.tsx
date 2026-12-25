"use client";

import { useDiagram } from "./useDiagram";

function fan(t: gsap.core.Timeline) {
  t.from("[data-brief]", { opacity: 0, y: 20, duration: 0.6 })
    .from("[data-letter]", { opacity: 0, y: -40, duration: 0.55 })
    .from("[data-letter]", {
      y: (i: number) => 90 - i * 90,
      rotation: (i: number) => 5 - 5 * i,
      transformOrigin: "50% 50%",
      duration: 0.9,
    })
    .from("[data-copy]", { opacity: 0, x: -14, stagger: 0.15, duration: 0.5 })
    .from("[data-choice]", {
      opacity: 0,
      scale: 0.75,
      transformOrigin: "center",
      duration: 0.58,
    });
}

export default function Tones({
  sample,
  values,
}: {
  sample: string;
  values: string[];
}) {
  const ref = useDiagram(fan);
  return (
    <svg ref={ref} viewBox="0 0 500 410" fill="none">
      <g data-brief data-animate>
        <rect
          x="106"
          y="12"
          width="288"
          height="56"
          rx="28"
          fill="var(--portfolio-tones-brief)"
          stroke="currentColor"
        />
        <text x="250" y="47" textAnchor="middle" fill="var(--portfolio-tones-text)" fontSize="20">
          {sample}
        </text>
        <path d="M250 68V102" stroke="currentColor" />
      </g>
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={`translate(${i === 1 ? 45 : 20} ${100 + i * 90})`}
        >
          <g data-letter data-animate>
            <rect
              width="433"
              height="82"
              rx="16"
              fill="var(--portfolio-tones-letter)"
              stroke="var(--portfolio-tones-letter-border)"
            />
            <path
              d="M19 25h42v31H19z M19 25l21 17 21-17"
              stroke="currentColor"
              strokeWidth="2"
            />
            <text x="82" y="31" fill="currentColor" fontSize="17">
              {values[2 * i]}
            </text>
            <text
              data-copy
              data-animate
              x="82"
              y="58"
              fill="var(--portfolio-tones-text)"
              fontSize="19"
            >
              {values[2 * i + 1]}
            </text>
            {i === 1 && (
              <g data-choice data-animate>
                <rect
                  width="433"
                  height="82"
                  rx="16"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  d="M385 40l8 8 16-17"
                  stroke="currentColor"
                  strokeWidth="3"
                />
              </g>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}
