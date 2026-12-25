"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { contributions, date, range, type Week } from "./activity";
import { coordinates, Drawing } from "./Drawing";
import type { Portfolio } from "@/lib/portfolio";
import styles from "./Thread.module.css";

type Props = {
  weeks: Week[];
  months: { name: string; index: number }[];
  initial: number;
  copy: Portfolio["github"]["liveCopy"];
  updated: string;
  children: ReactNode;
};

export function LivingThread({ weeks, months, initial, copy, updated, children }: Props) {
  const [active, setActive] = useState(initial);
  const [exploring, setExploring] = useState(false);
  const buttons = useRef<HTMLDivElement>(null);
  const points = useMemo(() => coordinates(weeks), [weeks]);
  const last = weeks.length - 1;
  const selected = weeks[active];
  const point = points[active];
  const period = `${date(weeks[0].from)} – ${date(weeks[last].to)}`;
  const hasKnots = weeks.some(w => w.repos.length);

  function select(index: number) {
    setExploring(true);
    setActive(index);
  }

  function navigate(event: KeyboardEvent, index: number) {
    const keys: Record<string, number> = {
      ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1,
      ArrowDown: index + 1, Home: 0, End: last,
    };
    if (event.key === "Escape") {
      setActive(-1);
      return;
    }
    if (!(event.key in keys)) return;
    event.preventDefault();
    const target = Math.min(last, Math.max(0, keys[event.key]));
    buttons.current?.querySelectorAll("button")[target]?.focus();
  }

  function scrub(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const position = window.matchMedia("(max-width: 767px)").matches
      ? (event.clientY - rect.top) / rect.height : (event.clientX - rect.left) / rect.width;
    select(Math.min(last, Math.max(0, Math.floor(position * weeks.length))));
  }

  return (
    <div className={styles.activity} data-exploring={exploring || undefined}
      data-side={point && point.x < 720 ? "left" : "right"}
      style={point ? {
        "--x": point.x / 14.4 + "cqw", "--y": point.y / 8.4 + "cqh",
        "--mx": point.mobileX + "px", "--my": point.mobileY + "px",
      } as CSSProperties : undefined}>
      <div className={styles.period}>
        {period}
        {hasKnots && <span><i />{copy.featured}</span>}
      </div>
      <p className="sr-only" id="github-help">
        {contributions(weeks.reduce((n, w) => n + w.count, 0), copy)} {copy.periodFrom} {period}.{" "}
        {copy.weekHelp}
      </p>
      <Drawing points={points} weeks={weeks} months={months} mobile={false} />
      <Drawing points={points} weeks={weeks} months={months} mobile />
      <div ref={buttons} className={styles.targets} role="group" aria-label={copy.weekly}
        aria-describedby="github-help" onPointerMove={scrub}
        onPointerDown={event => {
          // A touch tap must finish before its card can replace the label
          // under the finger. Let the button click handle mobile selection.
          if (event.button !== 0 || event.pointerType === "touch") return;
          event.currentTarget.setPointerCapture(event.pointerId);
          scrub(event);
        }}>
        {weeks.map((week, index) => (
          <button key={week.from} type="button"
            aria-label={[range(week), contributions(week.count, copy), ...week.repos.map(r => r.name)].join(", ")}
            data-knot={week.repos.length > 0 || undefined}
            aria-pressed={active === index} aria-controls="github-details"
            tabIndex={index === Math.max(0, active) ? 0 : -1}
            onFocus={() => select(index)} onClick={() => select(index)}
            onKeyDown={event => navigate(event, index)} />
        ))}
      </div>
      <div className={styles.labels} aria-hidden="true">
        {months.map(({ name, index }) => (
          <span key={index} className={styles.month} data-near={!!selected && Math.abs(active - index) < 3 || weeks[index].repos.length > 0 || undefined}
            style={{ left: points[index].x / 14.4 + "%", "--row": points[index].mobileY + "px" } as CSSProperties}>
            {name}
          </span>
        ))}
        {weeks.map((week, index) => week.repos.length && (!selected || Math.abs(active - index) > 2)
          ? <span key={week.from} className={styles.repoLabel} style={{ top: points[index].mobileY }}>
              {week.repos[0].name} <b>↗</b>
            </span> : null)}
      </div>
      <div id="github-details" className={styles.details} data-detail>
        {selected && <>
          <div className={styles.marker} />
          <article className={styles.card} onKeyDown={event => {
            if (event.key === "Escape") {
              buttons.current?.querySelectorAll("button")[active]?.focus();
              setActive(-1);
            }
          }}>
            <div className={styles.week}>
              <span>{range(selected)}</span><strong>{contributions(selected.count, copy)}</strong>
            </div>
            {selected.repos.map(repo => (
              <a key={repo.name} href={repo.url} className={styles.repo}>
                <strong>{repo.name}</strong><b aria-hidden="true">↗</b>
                {repo.description && <p title={repo.description}>{repo.description}</p>}
                <small>{repo.language && <span>{repo.language}</span>}
                  {repo.updatedAt && <time dateTime={repo.updatedAt}>{updated} {date(repo.updatedAt)}</time>}
                </small>
              </a>
            ))}
          </article>
        </>}
      </div>
      <div className={styles.mobileCaption}>{copy.contributions}<span>{period}</span></div>
      <div className={styles.grid} data-grid>
        {children}
        <div className={styles.gridMonths} aria-hidden="true">
          {months.filter((_, i) => i % 2 === 0).map(({ index, name }) => (
            <span key={index} style={{ left: (index + .5) / weeks.length * 100 + "%" }}>{name}</span>
          ))}
        </div>
        {point && <i className={styles.column} style={{ transform: `translateX(${active * 100}%)` }} />}
        {[copy.monday, copy.wednesday, copy.friday].map((name, i) =>
          <span key={i} style={{ top: (i * 2 + 1.5) / 7 * 100 + "%" }}>{name}</span>)}
      </div>
    </div>
  );
}
