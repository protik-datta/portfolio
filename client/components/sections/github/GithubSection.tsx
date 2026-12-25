import type { CSSProperties } from "react";
import type { Portfolio } from "@/lib/portfolio";
import { getGitHubData, type PublicRepo } from "@/lib/github";
import { activity, date, type ActivityRepo } from "./activity";
import { LivingThread } from "./LivingThread";
import { ThreadMotion } from "./ThreadMotion";
import styles from "./Thread.module.css";

type GitHubCopy = Portfolio["github"]["liveCopy"];

function Languages({ repos, copy }: { repos: PublicRepo[]; copy: GitHubCopy }) {
  const counts = new Map<string, number>();
  for (const { language } of repos) {
    if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((n, [, value]) => n + value, 0);
  if (!total) return null;
  const groups = sorted.slice(0, 3);
  if (sorted.length > 3) groups.push([copy.languageOther, sorted.slice(3).reduce((n, [, v]) => n + v, 0)]);
  return (
    <div className={styles.languages}>
      <div>{copy.languageTitle} <span>{total} {copy.languageUnit}</span></div>
      <div className={styles.bar} data-bar aria-hidden="true">
        {groups.map(([name, amount], index) => <i key={`${name}-${index}`} style={{ flex: amount }} />)}
      </div>
      <ul>
        {groups.map(([name, amount], index) => (
          <li key={`${name}-${index}`} title={`${name} · ${amount} ${copy.languageRatio} ${total}`}>
            {name}<span className="sr-only">, {amount} {copy.languageAccessibleUnit}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function GithubSection({ github, site }: Pick<Portfolio, "github" | "site">) {
  const { manual, live, liveCopy: copy } = github;
  const snapshot = live ? await getGitHubData(site.githubUser) : null;
  const profile = site.github;
  const allHref = new URL(profile);
  allHref.searchParams.set("tab", "repositories");
  const repos: ActivityRepo[] = snapshot
    ? snapshot.repos.map(repo => ({
        ...repo, url: `https://github.com/${site.githubUser}/${encodeURIComponent(repo.name)}`,
      }))
    : manual.repositories;
  const days = snapshot?.days ?? [...manual.contributions].sort((a, b) => a.date.localeCompare(b.date));
  const featured = github.featuredRepos.flatMap(name =>
    repos.filter(r => r.name.toLowerCase() === name.toLowerCase()).map(repo => {
      if (!snapshot) return repo;
      const description = repo.description?.replace(/^.{1,24}? is (?:a|an) /i, "");
      return { ...repo, description: description ? description[0].toUpperCase() + description.slice(1) : null };
    }),
  );
  const { weeks, cells, months } = activity(days, featured);
  const manualList = snapshot ? [] : repos.filter(repo =>
    !weeks.some(week => week.repos.some(feature => feature.name === repo.name)),
  );
  const first = weeks.findIndex(week => week.repos.includes(featured[0]));
  const total = days.length ? weeks.reduce((n, w) => n + w.count, 0)
    : manual.showStats ? manual.contributionTotal : null;
  const stats = [
    { value: total, name: copy.contributions },
    { value: snapshot ? repos.length : manual.showStats ? manual.repositoryCount : null, name: copy.repositories },
    { value: snapshot ? repos.reduce((n, r) => n + r.stars, 0) : manual.showStats ? manual.starCount : null, name: copy.stars },
  ];
  const empty = !weeks.length && !repos.length && stats.every(stat => stat.value === null);
  if (empty && !github.showFallback) return null;

  const last = snapshot?.updatedAt;
  return (
    <section id="github" className={styles.section} aria-labelledby="github-heading"
      style={{ "--weeks": weeks.length } as CSSProperties}>
      <div className={styles.wrap}>
        <header className={styles.header}>
          <div className={styles.kicker}>{copy.chapterNumber} <i /> {copy.chapterTitle}</div>
          <h2 id="github-heading">{github.title.prefix} {github.title.highlight}<span>.</span></h2>
          {github.showSubtitle && <p>{github.title.subtitle}</p>}
          <a href={profile} className={styles.profile} aria-label={github.profileLabel}>@{site.githubUser} <span aria-hidden="true">↗</span></a>
        </header>
        {empty && <p>{github.unavailable} <a href={profile}>{github.fallbackLink}</a></p>}
        {!!weeks.length && (
          <LivingThread weeks={weeks} months={months} initial={first} copy={copy} updated={github.updatedLabel}>
            <svg viewBox={`0 0 ${weeks.length * 22} 154`} preserveAspectRatio="none"
              className={styles.calendar} aria-hidden="true">
              {cells.map((d, level) => <path key={level} d={d} />)}
            </svg>
          </LivingThread>
        )}
        <div className={styles.meta}>
          {last && <time dateTime={last}>{copy.lastUpdated} {date(last)} · {last.slice(11, 16)} {copy.timeZone}</time>}
          {!!weeks.length && <div aria-hidden="true" className={styles.legend}>{copy.less}<i/><i/><i/><i/><i/>{copy.more}</div>}
        </div>
        <div className={styles.summary} data-summary>
          <dl>
            {stats.map(({ name, value }, index) => value === null ? null : (
              <div key={index}>
                <dt>{name}</dt>
                <dd><span aria-hidden="true" data-total={value}>{value.toLocaleString("en-US")}</span>
                  <span className={styles.reserved}>{value.toLocaleString("en-US")}</span>
                </dd>
              </div>
            ))}
          </dl>
          <Languages repos={repos} copy={copy} />
        </div>
        {!!manualList.length && (
          <ul aria-label={github.featuredLabel}>
            {manualList.map(repo => (
              <li key={repo.name}>
                <a href={repo.url} className={styles.repo}>
                  <strong>{repo.name}</strong>
                  <p>{repo.description || github.noDescription}</p>
                  <small>{repo.language}</small>
                </a>
              </li>
            ))}
          </ul>
        )}
        <a className={styles.all} href={github.allHref || allHref.href}>{github.allLabel} <span aria-hidden="true">↗</span></a>
      </div>
      <ThreadMotion />
    </section>
  );
}
