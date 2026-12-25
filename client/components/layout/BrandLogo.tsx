import type { Portfolio } from "@/lib/portfolio";
import Image from "next/image";

export function BrandLogo({
  site,
  layout,
}: Pick<Portfolio, "site" | "layout">) {
  return (
    <a
      href={layout.logoHref}
      aria-label={`${site.name} — ${layout.logoLabel}`}
      className="inline-flex items-center gap-1 font-mono text-lg font-bold tracking-wide text-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md"
    >
      {layout.logoImage ? (
        <Image src={layout.logoImage} alt="" width={40} height={40} unoptimized />
      ) : <svg
        aria-hidden="true"
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        strokeWidth="3.5"
        strokeLinecap="round"
      >
        <path
          stroke="currentColor"
          d="M6 54V32M32 32L25.067 24.521A11 11 0 1 0 25.067 39.479L32 32"
        />
        <path
          stroke="hsl(var(--accent))"
          d="M58 10V32M32 32L38.933 24.521A11 11 0 1 1 38.933 39.479L32 32"
        />
      </svg>}
    </a>
  );
}
