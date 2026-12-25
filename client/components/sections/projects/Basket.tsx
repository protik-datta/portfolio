"use client";

import { useDiagram } from "./useDiagram";

function gather(t: gsap.core.Timeline) {
  t.from("[data-product]", { y: -32, opacity: 0, stagger: 0.2, duration: 0.45 })
    .to("[data-product]", {
      y: 118,
      scale: 0.78,
      transformOrigin: "center center",
      stagger: 0.54,
      duration: 0.65,
    })
    .to("[data-first]", { opacity: 0, duration: 0.15 }, 1.57)
    .to("[data-pair]", { opacity: 1, duration: 0.2 }, 1.68)
    .to("[data-pair]", { opacity: 0, duration: 0.18 }, 2.38)
    .to("[data-total]", { opacity: 1, duration: 0.27 })
    .from("[data-receipt]", { y: 19, opacity: 0, duration: 0.38 });
}

export default function Basket({
  values,
}: {
  sample: string;
  values: string[];
}) {
  const ref = useDiagram(gather);
  const [one, price, two, other, delivery, currency] = values;
  const subtotal = Number(price) + Number(other);
  if (!Number.isFinite(subtotal + Number(delivery))) return null;
  return (
    <svg ref={ref} viewBox="0 0 500 410" fill="none">
      <path
        d="M123 208L183 112M377 208L317 112"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {[one, two].map((name, i) => (
        <g key={i} transform={`translate(${i ? 259 : 91} 22)`}>
          <g data-product data-animate>
            <rect width="150" height="111" rx="14" fill="var(--portfolio-basket-ticket)" />
            <path
              d="M10 17H140M10 95H140"
              stroke="var(--portfolio-basket-ticket-line)"
              strokeWidth="3"
              strokeDasharray="4 4"
            />
            <text
              x="75"
              y="50"
              textAnchor="middle"
              fill="var(--portfolio-basket-ticket-title)"
              fontSize="23"
            >
              {name}
            </text>
            <text
              x="75"
              y="79"
              textAnchor="middle"
              fill="var(--portfolio-basket-ticket-price)"
              fontSize="21"
            >
              {currency}
              {i ? other : price}
            </text>
          </g>
        </g>
      ))}
      <path
        d="M53 205H447L411 307Q409 318 395 318H105Q91 318 89 307Z"
        fill="var(--portfolio-basket-body)"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d="M49 205H451"
        stroke="currentColor"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <g textAnchor="middle" fontSize="32" fontFamily="monospace" fill="var(--portfolio-basket-contents)">
        <text data-first data-animate x="250" y="273">
          1 × {currency}
          {price}
        </text>
        <text data-pair data-animate x="250" y="273" opacity="0">
          2 · {currency}
          {subtotal}
        </text>
        <text data-total data-animate x="250" y="273" opacity="0">
          {currency}
          {subtotal + Number(delivery)}
        </text>
      </g>
      <text
        data-receipt
        data-animate
        x="250"
        y="373"
        fontSize="24"
        textAnchor="middle"
        fill="currentColor"
      >
        {currency}
        {subtotal} + {currency}
        {delivery}
      </text>
    </svg>
  );
}
