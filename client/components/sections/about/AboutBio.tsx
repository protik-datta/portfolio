import type { Portfolio } from "@/lib/portfolio";
import styles from "./About.module.css";

export function AboutBio({
  aboutContent,
}: {
  aboutContent: Portfolio["about"];
}) {
  const { title, heading, paragraphs, showAllParagraphs } = aboutContent;
  return (
    <header className={styles.intro}>
      <h2 id="about-heading">
        <span>
          {title.prefix} {title.highlight}
        </span>
        {heading.split(/(\S+-\S+)/).map((part, index) =>
          index % 2 ? (
            <span className={styles.compound} key={index}>
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </h2>
      <p>{paragraphs[0] || title.subtitle}</p>
      {showAllParagraphs && paragraphs.slice(1).map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </header>
  );
}
