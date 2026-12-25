import type { GitHubDay } from "@/types/portfolio";
import { formatIsoDate } from "@/components/sections/github/formatDate";

const levels = [
  "bg-chip",
  "bg-primary/25",
  "bg-primary/45",
  "bg-primary/70",
  "bg-primary",
];

export function ContributionGraph({
  days,
  total,
  label,
}: {
  days: GitHubDay[];
  total: number;
  label: string;
}) {
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();

  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">
        <strong className="font-semibold text-foreground">{total}</strong>{" "}
        {label}
      </p>
      <div
        className="flex flex-row-reverse overflow-x-auto pb-2"
        tabIndex={0}
        role="img"
        aria-label={`GitHub contribution graph: ${total} ${label}`}
      >
        <div className="m-auto grid grid-flow-col grid-rows-7 gap-[3px]">
          {Array.from({ length: offset }, (_, i) => (
            <span key={`pad-${i}`} className="h-[11px] w-[11px]" />
          ))}
          {days.map((d) => (
            <span
              key={d.date}
              title={`${d.count} contributions on ${formatIsoDate(d.date)}`}
              className={`h-[11px] w-[11px] rounded-[2px] ${levels[d.level] ?? levels[0]}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
