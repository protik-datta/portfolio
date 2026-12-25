import type {
  GitHubCommit,
  GitHubLanguageStat,
  GitHubRepo,
} from "@/types/portfolio";
import { LanguageBreakdown } from "@/components/sections/github/LanguageBreakdown";
import { formatIsoDate } from "@/components/sections/github/formatDate";

interface RecentActivityProps {
  commits: GitHubCommit[];
  recent: GitHubRepo[];
  languages: GitHubLanguageStat[];
}

export function RecentActivity({
  commits,
  recent,
  languages,
}: RecentActivityProps) {
  if (!commits.length && !recent.length) return null;

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
      {commits.length > 0 && (
        <div className="surface-card p-6 text-left">
          <h4 className="mb-4 text-base font-semibold text-foreground">
            Recent commits
          </h4>
          <ul className="space-y-3 text-sm">
            {commits.map((c) => (
              <li key={c.url}>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-words text-secondary-foreground transition-colors hover:text-primary"
                >
                  {c.message}
                </a>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {c.repo} &middot;{" "}
                  <time dateTime={c.date}>{formatIsoDate(c.date)}</time>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="surface-card p-6 text-left">
        <h4 className="mb-4 text-base font-semibold text-foreground">
          Recently updated
        </h4>
        <ul className="space-y-2.5 text-sm">
          {recent.map((r) => (
            <li
              key={r.name}
              className="flex items-center justify-between gap-3"
            >
              <a
                href={r.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-secondary-foreground transition-colors hover:text-primary"
              >
                {r.name}
              </a>
              <time
                dateTime={r.pushed_at}
                className="shrink-0 text-xs text-muted-foreground"
              >
                {formatIsoDate(r.pushed_at)}
              </time>
            </li>
          ))}
        </ul>

        <LanguageBreakdown languages={languages} />
      </div>
    </div>
  );
}
