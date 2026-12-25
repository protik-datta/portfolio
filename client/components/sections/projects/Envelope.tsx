"use client";

import { useDiagram } from "./useDiagram";

function fold(timeline: gsap.core.Timeline) {
  timeline
    .from("[data-paper]", { y: -28, opacity: 0.25, duration: 0.34 })
    .to("[data-paper]", {
      y: 108,
      scale: 0.8,
      transformOrigin: "50% 50%",
      duration: 0.77,
    })
    .to("[data-flap]", {
      scaleY: 0,
      transformOrigin: "center bottom",
      duration: 0.24,
    })
    .fromTo(
      "[data-lid]",
      { scaleY: 0, svgOrigin: "0 0", opacity: 1 },
      { scaleY: 1, duration: 0.24 },
    )
    .to("[data-seal]", { opacity: 1, duration: 0.15 })
    .to("[data-seal]", { opacity: 0, duration: 0.15 }, 2.33)
    .to("[data-lid]", { scaleY: 0, duration: 0.22 })
    .to("[data-flap]", { scaleY: 1, duration: 0.22 })
    .to("[data-paper]", { y: 0, scale: 1, duration: 0.68 });
}

export default function Envelope({
  sample,
}: {
  sample: string;
  values: string[];
}) {
  const ref = useDiagram(fold);
  const encrypted = sample.replace(/\.[^.]+$/, "") + ".veil";

  return (
    <svg ref={ref} viewBox="0 0 500 410" fill="none">
      <defs>
        <linearGradient id="fold" x2=".8" y2="1">
          <stop stopColor="currentColor" />
          <stop offset="1" stopColor="var(--portfolio-envelope-face-edge)" />
        </linearGradient>
        <linearGradient id="face" x2=".1" y2="1">
          <stop stopColor="var(--portfolio-envelope-fold-light)" />
          <stop offset="1" stopColor="var(--portfolio-envelope-fold-dark)" />
        </linearGradient>
      </defs>
      <g stroke="currentColor" strokeWidth="1" opacity=".42">
        <ellipse
          cx="250"
          cy="243"
          rx="243"
          ry="62"
          transform="rotate(-18 250 243)"
        />
        <circle cx="250" cy="221" r="182" strokeDasharray="2 10" />
      </g>
      <path d="M106 173H394V354H106Z" fill="var(--portfolio-envelope-back)" stroke="currentColor" />
      <path
        data-flap
        d="M106 173 250 62 394 173Z"
        fill="url(#face)"
        stroke="var(--portfolio-envelope-rim)"
      />
      <g data-paper>
        <path d="M151 50H307L349 92V260H151Z" fill="var(--portfolio-envelope-paper)" />
        <path d="M307 50V92H349" fill="var(--portfolio-envelope-paper-fold)" />
        <text
          x="175"
          y="112"
          fill="var(--portfolio-envelope-filename)"
          fontFamily="monospace"
          fontSize="16"
        >
          {sample.length > 16 ? sample.slice(0, 13) + "…" : sample}
        </text>
        <path
          d="M175 139H316M175 154H289M175 169H307"
          stroke="var(--portfolio-envelope-paper-lines)"
          strokeWidth="5"
        />
      </g>
      <path
        d="M106 173 250 265 394 173V354H106Z"
        fill="url(#fold)"
        stroke="var(--portfolio-envelope-seam)"
      />
      <path d="M106 354 250 241 394 354Z" fill="url(#face)" stroke="var(--portfolio-envelope-front-rim)" />
      <g transform="translate(0 173)">
        <path
          data-lid
          d="M106 0 250 111 394 0Z"
          fill="url(#fold)"
          stroke="var(--portfolio-envelope-seam)"
          opacity="0"
        />
      </g>
      <g data-seal opacity="0">
        <rect
          x="158"
          y="240"
          width="184"
          height="54"
          rx="27"
          fill="var(--portfolio-envelope-seal)"
          stroke="var(--portfolio-envelope-seal-rim)"
        />
        <text
          x="250"
          y="272"
          fontSize="16"
          textAnchor="middle"
          fontFamily="monospace"
          fill="var(--portfolio-envelope-seal-text)"
        >
          {encrypted.length > 16
            ? encrypted.slice(0, 10) + "….veil"
            : encrypted}
        </text>
      </g>
    </svg>
  );
}
