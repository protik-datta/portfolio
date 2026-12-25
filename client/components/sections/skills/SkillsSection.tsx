import type { Portfolio } from "@/lib/portfolio";
import { SkillCategoryCard } from "./SkillCategoryCard";
import styles from "./Skills.module.css";

export function SkillsSection({ skills }: { skills: Portfolio["skills"] }) {
  const { categories, title } = skills;
  // Use the flowing layout if edited data no longer fits the two-row circuit.
  const circuit =
    categories.length === 8 &&
    categories.every((category) => category.skills.length <= 12);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className={styles.skills}
      data-circuit={circuit}
    >
      <div className={styles.stage}>
        <header className={styles.intro}>
          <h2 id="skills-heading">
            {title.prefix} <span>{title.highlight}</span>
          </h2>
          <p>{title.subtitle}</p>
        </header>
        <ol className={styles.system}>
          {categories.map((category, index) => (
            <SkillCategoryCard
              key={category.id}
              category={category}
              index={index}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
