import { cn } from "@/lib/utils";

interface TechBadgeProps {
  label: string;
  className?: string;
}

export function TechBadge({ label, className }: TechBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-chip-border bg-chip px-2.5 py-1 text-xs font-medium text-secondary-foreground",
        className,
      )}
    >
      {label}
    </span>
  );
}
