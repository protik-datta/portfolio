"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import type { Portfolio } from "@/lib/portfolio";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeToggle({ className, layout }: {
  className?: string;
  layout: Pick<Portfolio["layout"], "lightModeLabel" | "darkModeLabel">;
}) {
  const isDarkMode = useSyncExternalStore(subscribe, isDark, () => true);

  const toggleTheme = () => {
    const next = !isDark();
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Ignore storage errors (private browsing, blocked storage)
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDarkMode ? layout.lightModeLabel : layout.darkModeLabel}
      aria-pressed={isDarkMode}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card/70 text-muted-foreground transition-colors duration-200 hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      {isDarkMode ? (
        <Sun className="h-4 w-4 text-primary" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-accent" aria-hidden="true" />
      )}
    </button>
  );
}
