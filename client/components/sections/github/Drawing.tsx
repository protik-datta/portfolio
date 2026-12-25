import { memo } from "react";
import type { Week } from "./activity";
import styles from "./Thread.module.css";

export function coordinates(weeks: Week[]) {
  const peak = Math.max(1, ...weeks.map(w => w.count));
  return weeks.map(({ count }, index) => {
    const level = Math.sqrt(count / peak);
    return {
      x: 150 + index * 1144 / Math.max(1, weeks.length - 1),
      y: 572 - 200 * level,
      mobileX: 34 + 78 * level,
      mobileY: 345 + index * 44,
    };
  });
}

type Points = ReturnType<typeof coordinates>;
type Months = { name: string; index: number }[];

function curve(points: Points, mobile: boolean) {
  let d = "";
  for (const [i, point] of points.entries()) {
    const { x, y, mobileX: u, mobileY: v } = point;
    if (!i) d = mobile ? `M${u} ${v}` : `M${x} ${y}`;
    else {
      const prev = points[i - 1];
      d += mobile
        ? `C${prev.mobileX} ${prev.mobileY + 21} ${u} ${v - 21} ${u} ${v}`
        : `C${prev.x + 10} ${prev.y} ${x - 10} ${y} ${x} ${y}`;
    }
  }
  return d;
}

export const Drawing = memo(function Drawing({ points, weeks, months, mobile }: {
  points: Points; weeks: Week[]; months: Months; mobile: boolean;
}) {
  const id = mobile ? "vertical" : "horizontal";
  const height = mobile ? points[points.length - 1].mobileY + 160 : 840;
  const line = curve(points, mobile);
  const enter = mobile
    ? "M9 0 C9 100 0 236 21 295 C40 351 64 283 39 299 C24 308 34 328 "
    : "M43 0 C43 229 16 366 53 507 C82 618 116 504 72 536 C49 554 95 572 ";
  const exit = mobile
    ? ` C${points[points.length - 1].mobileX} ${height - 75} 23 ${height - 45} 23 ${height}`
    : " C1330 516 1373 556 1363 607 C1354 654 1319 646 1298 678";
  return (
    <svg className={mobile ? styles.vertical : styles.horizontal} aria-hidden="true"
      viewBox={`0 0 ${mobile ? 128 : 1440} ${height}`} preserveAspectRatio="none">
      <defs>
        <clipPath id={`draw-${id}`}>
          <rect width="100%" height="100%" data-draw={id} />
        </clipPath>
        {!mobile && <linearGradient id="thread-depth" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".2" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
        </linearGradient>}
      </defs>
      {!mobile && months.map(({ index }) => (
        <path key={index} d={`M${points[index].x} 340V598`} stroke="var(--portfolio-thread-guide)" opacity=".06" />
      ))}
      <g clipPath={`url(#draw-${id})`}>
        {!mobile && <path d={line + " V572H150Z"} fill="url(#thread-depth)" />}
        <path className={styles.wire} d={enter + line.slice(1) + exit} vectorEffect="non-scaling-stroke" />
        {points.map(({ x, y, mobileX, mobileY }, i) => (
          <g key={i} transform={`translate(${mobile ? mobileX : x} ${mobile ? mobileY : y})`}>
            {mobile && <path stroke="var(--portfolio-thread-tick)" d={`M${18 - mobileX} 0h4`} />}
            {!!weeks[i].repos.length && <circle r="6.5" fill="var(--paper)" stroke="currentColor" strokeWidth="2" />}
            <circle r="2.35" fill="currentColor" />
          </g>
        ))}
      </g>
    </svg>
  );
});
