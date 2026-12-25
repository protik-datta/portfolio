import type { Portfolio } from "@/lib/portfolio";
import styles from "./Hero.module.css";

export function HeroBadge({ heroContent }: { heroContent: Portfolio["hero"] }) {
  return <p className={styles.role}>{heroContent.role}</p>;
}
