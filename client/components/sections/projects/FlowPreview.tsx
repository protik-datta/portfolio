"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowDownWideNarrow,
  Check,
  Code,
  Database,
  Download,
  File,
  Filter,
  GitBranch,
  Image as ImageIcon,
  Search,
  Server,
  Upload,
  type LucideIcon,
} from "lucide-react";
import type { FlowStep, FlowType } from "@/types/portfolio";
import s from "./FlowPreview.module.css";

const icons: Record<string, LucideIcon> = {
  arrow: ArrowRight,
  file: File,
  upload: Upload,
  download: Download,
  server: Server,
  database: Database,
  code: Code,
  branch: GitBranch,
  filter: Filter,
  sort: ArrowDownWideNarrow,
  search: Search,
  image: ImageIcon,
  check: Check,
};

function point(type: FlowType, i: number, last: number) {
  const t = last ? i / last : 0.5;
  const x = 32 + 296 * t;
  switch (type) {
    case "branching":
      if (i && i < last) return [180, 80 + (i - last / 2) * 52];
      break;
    case "request-response":
      return [i % 2 ? 305 : 55, 24 + t * 112];
  }
  return [x, 80];
}

export function FlowPreview({
  type,
  steps,
}: {
  type: FlowType;
  steps: FlowStep[];
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.dataset.play = "";
        observer.disconnect();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (!steps.length) return null;
  const last = steps.length - 1;
  const points = steps.map((_, i) => point(type, i, last));
  const edges =
    type === "branching" && last >= 2
      ? points.slice(1, last).flatMap((_, i) => [
          [0, i + 1],
          [i + 1, last],
        ])
      : points.slice(1).map((_, i) => [i, i + 1]);

  const delay = (i: number) =>
    (type === "branching" && i ? (i === last ? 2 : 1) : i) * 650 + "ms";

  return (
    <div ref={root} className={s.preview} data-type={type}>
      <svg viewBox="0 0 360 160" fill="none" aria-hidden key={type}>
        {type === "before-after" && (
          <g className={s.wipe}>
            <rect
              x="180"
              width="180"
              height="160"
              fill="currentColor"
              opacity=".1"
            />
            <path d="M180 0V160" stroke="currentColor" />
          </g>
        )}
        {type === "filter-sort" && (
          <g fill="currentColor">
            {points.map(([x], i) => (
              <rect
                key={i}
                className={s.bar}
                x={x - 18}
                y="120"
                width={36 - (24 * i) / (last || 1)}
                height="4"
                rx="2"
                style={
                  {
                    "--offset": points[last - i][0] - x + "px",
                  } as CSSProperties
                }
              />
            ))}
            {points.slice(1).map(([x], i) => (
              <circle
                className={s.removed}
                key={i}
                cx={(x + points[i][0]) / 2}
                cy="122"
                r="3"
              />
            ))}
          </g>
        )}
        {edges.map(([from, to]) => {
          const [x, y] = points[from];
          const [endX, endY] = points[to];
          const style = {
            "--dx": endX - x + "px",
            "--dy": endY - y + "px",
            "--delay": delay(from),
          } as CSSProperties;
          return (
            <g key={from + "-" + to} style={style}>
              <path
                d={`M${x} ${y}L${endX} ${endY}`}
                stroke="currentColor"
                opacity=".45"
              />
              <circle
                className={s.packet}
                cx={x}
                cy={y}
                r="3"
                fill="currentColor"
              />
            </g>
          );
        })}
        {steps.map((step, i) => {
          const [x, y] = points[i];
          const Icon = icons[step.icon || "arrow"] ?? ArrowRight;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <g
                className={s.node}
                style={{ "--delay": delay(i) } as CSSProperties}
              >
                {type === "file-transform" ? (
                  <path d="M-17 -21H7L17 -11V21H-17ZM7 -21V-11H17" />
                ) : (
                  <rect
                    x="-20"
                    y="-20"
                    width="40"
                    height="40"
                    rx={
                      type === "pipeline" ||
                      (type === "before-after" && i === last)
                        ? 20
                        : 9
                    }
                  />
                )}
                <Icon x="-10" y="-10" size={20} strokeWidth={1.5} />
              </g>
            </g>
          );
        })}
      </svg>
      <ol>
        {steps.map((step, i) => {
          const Icon = icons[step.icon || "arrow"] ?? ArrowRight;
          return (
            <li key={i} style={{ "--delay": delay(i) } as CSSProperties}>
              <Icon aria-hidden size={20} />
              <div>
                <h3>{step.title}</h3>
                {step.description && <p>{step.description}</p>}
                {step.sampleLabel && <samp>{step.sampleLabel}</samp>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
