import { PortfolioTheme } from "@/components/layout/PortfolioTheme";
import { getPortfolio } from "@/lib/portfolio";
import { ArrowLeft, FolderOpen } from "lucide-react";
import { AmbientBackdrop } from "@/components/layout/AmbientBackdrop";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default async function NotFound() {
  const {
    content: { notFound, seo, theme, layout },
  } = await getPortfolio();
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <PortfolioTheme theme={theme} />
      <title>{seo.notFoundTitle}</title>
      <meta name="description" content={seo.notFoundDescription} />
      <AmbientBackdrop />
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle layout={layout} />
      </div>

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <p
          aria-hidden="true"
          className="text-gradient text-8xl font-bold tracking-tight sm:text-9xl animate-float"
        >
          {notFound.code}
        </p>

        <div aria-hidden="true" className="accent-bar mt-4 w-20" />

        <h1 className="mt-6 text-3xl font-bold text-foreground sm:text-4xl">
          {notFound.prefix}{" "}
          <span className="text-gradient">{notFound.highlight}</span>
        </h1>

        <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
          {notFound.message}
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <a href={notFound.home.href} className="primary-button">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {notFound.home.label}
          </a>
          <a href={notFound.projects.href} className="secondary-button">
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
            {notFound.projects.label}
          </a>
        </div>
      </main>
    </div>
  );
}
