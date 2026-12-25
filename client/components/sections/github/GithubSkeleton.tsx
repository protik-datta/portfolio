import type { Portfolio } from "@/lib/portfolio";
import styles from "./Thread.module.css";

export function GithubSkeleton({ github }: { github: Portfolio["github"] }) {
  return (
    <div id="github" className={styles.skeleton} aria-busy="true">
      <span className="sr-only">{github.loading}</span>
    </div>
  );
}
