import type { Portfolio } from "@/lib/portfolio";
import Image from "next/image";
import { Github } from "lucide-react";

interface GithubProfileHeaderProps extends Pick<Portfolio, "github" | "site"> {
  stats: { repos: number; stars: number } | null;
}

export function GithubProfileHeader({
  stats,
  site,
  github,
}: GithubProfileHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <a
        href={site.github}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3.5 transition-colors hover:text-primary"
      >
        <Image
          unoptimized
          src={
            github.avatar ||
            `https://github.com/${site.githubUser}.png?size=128`
          }
          alt={`GitHub avatar of ${site.name}`}
          width={52}
          height={52}
          className="h-13 w-13 rounded-full border border-border"
        />
        <span className="text-left">
          <span className="block text-base font-semibold text-foreground">
            @{site.githubUser}
          </span>
          <span className="block text-xs text-muted-foreground">
            github.com/{site.githubUser}
          </span>
        </span>
      </a>

      {stats && (
        <p className="text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">
            {stats.repos}
          </strong>{" "}
          {github.repositoriesLabel} &middot;{" "}
          <strong className="font-semibold text-foreground">
            {stats.stars}
          </strong>{" "}
          {github.starsLabel}
        </p>
      )}

      <a
        href={site.github}
        target="_blank"
        rel="noopener noreferrer"
        className="secondary-button"
      >
        <Github className="h-4 w-4" aria-hidden="true" />
        {github.profileLabel}
      </a>
    </div>
  );
}
