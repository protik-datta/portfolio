import { Briefcase, Code2, Sparkles } from "lucide-react";
import type { HighlightItem } from "@/types/portfolio";
import styles from "./About.module.css";

const iconMap = {
  code: Code2,
  ux: Sparkles,
  engineering: Briefcase,
} as const;

export function AboutHighlightCard({ item }: { item: HighlightItem }) {
  const Icon = iconMap[item.iconKey];

  return (
    <li>
      <span className={styles.icon} aria-hidden="true">
        <Icon size={24} strokeWidth={1.6} />
      </span>
      <div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </li>
  );
}
