import type { GitHubLanguageStat } from "@/types/portfolio";

export function LanguageBreakdown({
  languages,
}: {
  languages: GitHubLanguageStat[];
}) {
  if (!languages.length) return null;

  return (
    <div className="mt-6">
      <h4 className="mb-3 text-sm font-semibold text-foreground">
        Primary language by repository
      </h4>
      <ul className="space-y-2.5">
        {languages.map((lang) => (
          <li key={lang.name}>
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <span className="text-secondary-foreground">{lang.name}</span>
              <span className="tabular-nums">{lang.percent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-chip">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${lang.percent}%`,
                  backgroundImage:
                    "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))",
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
