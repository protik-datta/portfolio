import type { GitHubDay } from "@/types/portfolio";
import type { PublicRepo } from "@/lib/github";

export type Week = {
  from: string;
  to: string;
  count: number;
  repos: ActivityRepo[];
};

export type ActivityRepo = PublicRepo & { url: string };

const day = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", month: "short", day: "numeric",
});
const full = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
});

export function date(value: string) {
  return full.format(new Date(value));
}

export function range({ from, to }: Week) {
  const start = day.format(new Date(from));
  if (from === to) return start;
  const end = from.slice(0, 7) === to.slice(0, 7)
    ? Number(to.slice(-2)) : day.format(new Date(to));
  return `${start} – ${end}`;
}

export function contributions(count: number, copy: { contributionSingular: string; contributionPlural: string }) {
  return `${count.toLocaleString("en-US")} ${count === 1 ? copy.contributionSingular : copy.contributionPlural}`;
}

export function activity(days: GitHubDay[], featured: ActivityRepo[]) {
  const weeks: Week[] = [];
  const cells = Array<string>(5).fill("");
  const months: { name: string; index: number }[] = [];
  let lastSunday: number | undefined;
  for (const { date, count, level } of days) {
    const timestamp = Date.parse(date);
    const weekday = new Date(timestamp).getUTCDay();
    const sunday = timestamp - weekday * 86_400_000;
    if (sunday !== lastSunday) {
      weeks.push({ from: date, to: date, count: 0, repos: [] });
      lastSunday = sunday;
    }
    const index = weeks.length - 1;
    const week = weeks[index];
    week.to = date;
    week.count += count;
    if (date.endsWith("-01")) months.push({ name: day.format(new Date(date)).split(" ")[0], index });
    // Five compound paths, independent of the number of days.
    cells[level] += `M${index * 22 + 6} ${weekday * 22 + 3}h10q3 0 3 3v10q0 3-3 3h-10q-3 0-3-3v-10q0-3 3-3z`;
  }
  for (const repo of featured) {
    // A repo older than this year can still have an update in the visible window.
    for (const value of [repo.createdAt, repo.updatedAt]) {
      const stamp = value?.slice(0, 10);
      if (!stamp) continue;
      const week = weeks.find(w => w.from <= stamp && stamp <= w.to);
      if (week) {
        week.repos.push(repo);
        break;
      }
    }
  }
  return { weeks, cells, months };
}
