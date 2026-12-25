import type { Portfolio } from "@/lib/portfolio";
import { ArrowDown } from "lucide-react";
import styles from "./Hero.module.css";

export function ScrollIndicator({
  scroll,
}: {
  scroll: Portfolio["hero"]["scroll"];
}) {
  return (
    <a href={scroll.href} aria-label={scroll.label} className={styles.scroll}>
      <span>{scroll.label}</span>
      <ArrowDown size={16} aria-hidden="true" />
    </a>
  );
}
