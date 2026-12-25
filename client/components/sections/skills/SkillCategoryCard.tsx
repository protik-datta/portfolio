import type { CSSProperties } from "react";
import type { Portfolio } from "@/lib/portfolio";
import { SkillChip } from "./SkillChip";
import styles from "./Skills.module.css";

type Category = Portfolio["skills"]["categories"][number];

export function SkillCategoryCard({
  category,
  index,
}: {
  category: Category;
  index: number;
}) {
  const turn = index === 3 || index === 7;
  const segment = turn
    ? "M0 0H100Q110 0 110 10V90Q110 100 100 100"
    : "M0 0H100";

  return (
    <li className={styles.layer} style={{ "--step": index } as CSSProperties}>
      <svg
        className={styles.wire}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={segment} />
        <path d={segment} pathLength="1" />
      </svg>
      <span className={styles.junction} aria-hidden="true" />
      <div className={styles.copy}>
        <h3>{category.title}</h3>
        <p>{category.role}</p>
      </div>
      <ul className={styles.grid} aria-label={category.title}>
        {category.skills.map((skill, i) => {
          const column = i % 6;
          const last = Math.min(5, category.skills.length - i + column - 1);
          return (
            <SkillChip
              key={skill.name}
              skill={skill}
              index={i}
              distance={index < 4 ? column : last - column}
            />
          );
        })}
      </ul>
    </li>
  );
}
