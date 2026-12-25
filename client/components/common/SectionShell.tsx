import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionShellProps {
  id: string;
  labelledBy?: string;
  alternate?: boolean;
  defer?: boolean;
  className?: string;
  children: ReactNode;
}

export function SectionShell({
  id,
  labelledBy,
  alternate = false,
  defer = false,
  className,
  children,
}: SectionShellProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "relative scroll-mt-20 py-20 sm:py-24",
        alternate && "bg-section-alt",
        defer && "section-deferred",
        className,
      )}
    >
      <div className="container">{children}</div>
    </section>
  );
}
