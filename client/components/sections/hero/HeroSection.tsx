import type { Portfolio } from "@/lib/portfolio";
import { HeroBadge } from "@/components/sections/hero/HeroBadge";
import { HeroActions } from "@/components/sections/hero/HeroActions";
import { ScrollIndicator } from "@/components/sections/hero/ScrollIndicator";
import styles from "./Hero.module.css";

export function HeroSection({
  heroContent,
}: {
  heroContent: Portfolio["hero"];
}) {
  return (
    <section id="hero" aria-labelledby="hero-heading" className={styles.hero}>
      <h1 id="hero-heading" className={styles.heading}>
        <span className={styles.greeting}>{heroContent.greeting}</span>{" "}
        {heroContent.firstName} {heroContent.lastName}
      </h1>

      <div className={styles.signature} aria-hidden="true">
        <svg viewBox="0 0 1440 104" preserveAspectRatio="none" fill="none">
          <defs>
            <clipPath id="hero-reveal">
              <rect width="1440" height="104" />
            </clipPath>
            <linearGradient id="hero-ink">
              <stop stopColor="currentColor" stopOpacity="0" />
              <stop offset=".33" stopColor="currentColor" />
              <stop offset=".5" stopColor="var(--ink-highlight)" />
              <stop offset=".67" stopColor="currentColor" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
            <path
              id="hero-stroke"
              d="M0 70 C300 70 457 80 640 52 C760 34 816 -5 761 12 C702 30 631 108 697 91 C752 77 795 46 884 48 S1180 76 1440 58"
            />
          </defs>
          <g stroke="url(#hero-ink)" clipPath="url(#hero-reveal)">
            <use href="#hero-stroke" strokeWidth="10" opacity=".06" />
            <use href="#hero-stroke" strokeWidth="4" opacity=".2" />
            <use href="#hero-stroke" strokeWidth="1.8" />
          </g>
        </svg>
      </div>

      <div className={styles.details}>
        <HeroBadge heroContent={heroContent} />
        <p className={styles.summary}>{heroContent.summary}</p>
        <HeroActions heroContent={heroContent} />
      </div>

      <ScrollIndicator scroll={heroContent.scroll} />
    </section>
  );
}
