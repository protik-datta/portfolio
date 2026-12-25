import type { GitHubPullRequest } from "@/types/portfolio";

export function PullRequestsList({
  pullRequests,
}: {
  pullRequests: GitHubPullRequest[];
}) {
  if (!pullRequests.length) return null;

  return (
    <div className="surface-card mt-5 p-6 text-left">
      <h4 className="mb-3 text-base font-semibold text-foreground">
        Merged pull requests to other projects
      </h4>
      <ul className="space-y-2 text-sm">
        {pullRequests.map((pr) => (
          <li key={pr.html_url}>
            <a
              href={pr.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary-foreground transition-colors hover:text-primary"
            >
              {pr.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
