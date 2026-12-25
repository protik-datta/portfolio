import { Fragment, Suspense } from "react";
import Image from "next/image";
import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { JsonLd } from "@/components/seo/JsonLd";
import { SkipToContent } from "@/components/common/SkipToContent";
import { SectionHeading } from "@/components/common/SectionHeading";
import { SectionShell } from "@/components/common/SectionShell";
import { AmbientBackdrop } from "@/components/layout/AmbientBackdrop";
import { PortfolioTheme } from "@/components/layout/PortfolioTheme";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/hero/HeroSection";
import { AboutSection } from "@/components/sections/about/AboutSection";
import { SkillsSection } from "@/components/sections/skills/SkillsSection";
import { ProjectsSection } from "@/components/sections/projects/ProjectsSection";
import { GithubSection } from "@/components/sections/github/GithubSection";
import { GithubSkeleton } from "@/components/sections/github/GithubSkeleton";
import { ServicesSection } from "@/components/sections/services/ServicesSection";
import { ContactSection } from "@/components/sections/contact/ContactSection";
import { getPortfolio } from "@/lib/portfolio";
import { buildMetadata, buildViewport } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata((await getPortfolio()).content);
}

export async function generateViewport(): Promise<Viewport> {
  return buildViewport((await getPortfolio()).content);
}

export default async function Home() {
  await connection();
  const { content } = await getPortfolio();
  const { site, layout, sections } = content;
  const visible = sections.filter((section) => section.visible);
  const hiddenAnchors = new Set(
    sections
      .filter((section) => !section.visible)
      .map((section) => `#${section.id}`),
  );
  const navItems = content.navItems.filter(
    ({ href }) => !hiddenAnchors.has(href),
  );
  const renderers: Record<string, React.ReactNode> = {
    hero: <HeroSection heroContent={content.hero} />,
    about: <AboutSection aboutContent={content.about} />,
    skills: <SkillsSection skills={content.skills} />,
    projects: <ProjectsSection projects={content.projects} site={site} />,
    github: (
      <Suspense fallback={<GithubSkeleton github={content.github} />}>
        <GithubSection github={content.github} site={site} />
      </Suspense>
    ),
    services: (
      <ServicesSection
        services={content.services}
        contactVisible={!hiddenAnchors.has("#contact")}
      />
    ),
    contact: (
      <ContactSection
        contact={content.contact}
        services={
          hiddenAnchors.has("#services")
            ? []
            : content.services.items.map(({ title }) => title)
        }
      />
    ),
  };

  return (
    <>
      <PortfolioTheme theme={content.theme} />
      <SkipToContent label={layout.skipLink} />
      <JsonLd content={content} />
      <div className="relative min-h-screen overflow-x-clip bg-background text-foreground">
        <AmbientBackdrop />
        {layout.showNavbar && (
          <Navbar site={site} navItems={navItems} layout={layout} />
        )}
        <main id="main-content" className="relative z-10">
          {hiddenAnchors.has("#hero") && <h1 className="sr-only">{site.title}</h1>}
          {visible.map(({ id, custom }) =>
            custom ? (
              <SectionShell key={id} id={id} labelledBy={`${id}-heading`} defer>
                <SectionHeading id={`${id}-heading`} {...custom.title} />
                {custom.image && (
                  <Image
                    unoptimized
                    src={custom.image}
                    alt={custom.imageAlt}
                    width={1000}
                    height={600}
                    className="mx-auto mb-8 max-h-[32rem] w-auto rounded-2xl object-contain"
                  />
                )}
                <div className="mx-auto max-w-2xl space-y-4 text-muted-foreground">
                  {custom.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </SectionShell>
            ) : (
              <Fragment key={id}>{renderers[id]}</Fragment>
            ),
          )}
        </main>
        {layout.showFooter && (
          <Footer
            site={site}
            layout={layout}
            navItems={navItems}
            contact={content.contact}
          />
        )}
      </div>
    </>
  );
}
