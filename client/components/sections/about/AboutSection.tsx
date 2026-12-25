import type { Portfolio } from "@/lib/portfolio";
import { AboutBio } from "@/components/sections/about/AboutBio";
import { AboutHighlightCard } from "@/components/sections/about/AboutHighlightCard";
import { ArrowRight } from "lucide-react";
import styles from "./About.module.css";

export function AboutSection({
  aboutContent,
}: {
  aboutContent: Portfolio["about"];
}) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className={styles.about}
    >
      <svg
        className={styles.signature}
        viewBox="0 0 96 104"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M48 0 C48 40 70 60 72 41 S19 57 27 66 S48 51 48 94"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="48" cy="95" r="3" fill="currentColor" />
      </svg>
      <div className={styles.content}>
        <AboutBio aboutContent={aboutContent} />
        <ul className={styles.highlights}>
          {aboutContent.highlights.slice(0, 4).map((item, index) => (
            <AboutHighlightCard key={index} item={item} />
          ))}
        </ul>
        <div className={styles.actions}>
          <a href={aboutContent.secondaryCta.href}>
            {aboutContent.secondaryCta.label}
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a href={aboutContent.primaryCta.href}>
            {aboutContent.primaryCta.label}
          </a>
        </div>
      </div>
    </section>
  );
}
