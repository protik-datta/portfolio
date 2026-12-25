import type { Portfolio } from "@/lib/portfolio";
import { GitFork, Star } from "lucide-react";
import type { GitHubRepo } from "@/types/portfolio";
import { formatIsoDate } from "@/components/sections/github/formatDate";

export function RepoCard({
  repo,
  copy,
}: {
  repo: GitHubRepo;
  copy: Portfolio["github"];
}) {
  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="surface-card surface-card-hover flex h-full flex-col p-5 text-left"
    >
      <h4 className="break-words text-base font-semibold text-foreground">
        {repo.name}
      </h4>
      <p className="mt-1.5 mb-4 text-sm leading-relaxed text-muted-foreground">
        {repo.description ?? copy.noDescription}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        {repo.language && (
          <span className="font-medium text-primary">{repo.language}</span>
        )}
        <span
          className="inline-flex items-center gap-1"
          aria-label={`${repo.stargazers_count} ${copy.starsLabel}`}
        >
          <Star className="h-3.5 w-3.5" aria-hidden="true" />
          {repo.stargazers_count}
        </span>
        <span
          className="inline-flex items-center gap-1"
          aria-label={`${repo.forks_count} forks`}
        >
          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
          {repo.forks_count}
        </span>
        {repo.pushed_at && (
          <time dateTime={repo.pushed_at}>
            {copy.updatedLabel} {formatIsoDate(repo.pushed_at)}
          </time>
        )}
      </div>
    </a>
  );
}
