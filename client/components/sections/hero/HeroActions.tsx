import type { Portfolio } from "@/lib/portfolio";
import { ArrowRight } from "lucide-react";
import styles from "./Hero.module.css";

export function HeroActions({
  heroContent,
}: {
  heroContent: Portfolio["hero"];
}) {
  return (
    <div className={styles.actions}>
      <a href={heroContent.primaryCta.href} className={styles.primary}>
        {heroContent.primaryCta.label}
        <ArrowRight size={17} aria-hidden="true" />
      </a>
      <a href={heroContent.secondaryCta.href} className={styles.secondary}>
        {heroContent.secondaryCta.label}
      </a>
    </div>
  );
}
