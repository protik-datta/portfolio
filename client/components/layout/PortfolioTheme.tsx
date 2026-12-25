import type { Portfolio } from "@/lib/portfolio";

export function PortfolioTheme({ theme }: { theme: Portfolio["theme"] }) {
  const colors = (palette: Portfolio["theme"]["light"]) =>
    Object.entries(palette)
      .map(([name, value]) => `--${name}:${value}`)
      .join(";");

  const accents = Object.entries(theme.accents)
    .map(([name, value]) => `--portfolio-${name}:${value}`)
    .join(";");
  const details = Object.entries(theme.details)
    .map(([name, value]) => `--portfolio-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}:${value}`)
    .join(";");
  return (
    <style>{`html:root{${accents};${details};${colors(theme.light)}}html:root.dark{${colors(theme.dark)}}`}</style>
  );
}
