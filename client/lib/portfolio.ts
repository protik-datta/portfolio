import { cache } from "react";
import { headers } from "next/headers";
import defaults from "@/data/portfolio.json";
import { deploymentOrigin, portfolioApiOrigin } from "./deployment-env";
import type {
  ContactChannel,
  HighlightItem,
  ProjectItem,
  ServiceItem,
  SocialLink,
} from "@/types/portfolio";

type Defaults = typeof defaults;
type GitHub = Omit<Defaults["github"], "manual"> & {
  manual: Omit<
    Defaults["github"]["manual"],
    "repositories" | "contributions"
  > & {
    repositories: {
      name: string;
      url: string;
      description: string;
      language: string;
      stars: number;
      forks: number;
      updatedAt: string;
      createdAt: string;
    }[];
    contributions: { date: string; count: number; level: number }[];
  };
};

type CustomSection = {
  title: Defaults["about"]["title"];
  paragraphs: string[];
  image: string;
  imageAlt: string;
};

export type Portfolio = Omit<
  Defaults,
  "sections" | "about" | "projects" | "services" | "contact" | "github"
> & {
  github: GitHub;
  sections: { id: string; visible: boolean; custom?: CustomSection }[];
  about: Omit<Defaults["about"], "highlights"> & {
    highlights: HighlightItem[];
  };
  projects: Omit<Defaults["projects"], "items"> & { items: ProjectItem[] };
  services: Omit<Defaults["services"], "items"> & { items: ServiceItem[] };
  contact: Omit<Defaults["contact"], "channels" | "socials"> & {
    channels: ContactChannel[];
    socials: SocialLink[];
  };
};

export const fallbackPortfolio = defaults as Portfolio;
export const browserApi = "/api/portfolio";

export function apiUrl(path: string) {
  return new URL("/api" + path, portfolioApiOrigin());
}

async function loadPortfolio(): Promise<{
  content: Portfolio;
  updatedAt?: string;
  fromApi?: boolean;
}> {
  if (process.env.NODE_ENV === "production" || process.env.PORTFOLIO_API_URL?.trim()) {
    const url = apiUrl("/public/content");
    try {
      const response = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) return { ...(await response.json()), fromApi: true };
    } catch {
      // Keep the published portfolio available during a backend outage.
    }
  }

  const { seo } = fallbackPortfolio;
  return {
    content: {
      ...fallbackPortfolio,
      seo: {
        ...seo,
        googleVerification:
          process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ?? seo.googleVerification,
      },
    },
  };
}

async function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (process.env.NODE_ENV === "production" || configured) {
    return deploymentOrigin("NEXT_PUBLIC_SITE_URL", configured);
  }

  // Local previews can run on any port without a configured public origin.
  const request = await headers();
  const protocol =
    request.get("x-forwarded-proto") === "https" ? "https" : "http";
  return new URL(`${protocol}://${request.get("host")}`).origin;
}

function visibleEntries<T extends object>(items: T[]) {
  return items.filter((item) => !("visible" in item && item.visible === false));
}

export const getPortfolio = cache(async () => {
  const { content, updatedAt, fromApi } = await loadPortfolio();
  const url = fromApi ? new URL(content.site.url).origin : await siteOrigin();
  return {
    updatedAt,
    content: {
      ...content,
      navItems: visibleEntries(content.navItems),
      layout: { ...defaults.layout, ...content.layout },
      about: {
        ...defaults.about,
        ...content.about,
        highlights: visibleEntries(content.about.highlights),
      },
      skills: {
        ...content.skills,
        categories: visibleEntries(content.skills.categories).map((category) => ({
          ...category,
          skills: visibleEntries(category.skills),
        })),
      },
      services: {
        ...defaults.services,
        ...content.services,
        items: visibleEntries(content.services.items),
      },
      contact: {
        ...defaults.contact,
        ...content.contact,
        form: { ...defaults.contact.form, ...content.contact.form },
        channels: visibleEntries(content.contact.channels),
        socials: visibleEntries(content.contact.socials),
      },
      projects: {
        ...defaults.projects,
        ...content.projects,
        labels: { ...defaults.projects.labels, ...content.projects.labels },
        items: content.projects.items.map((project) => ({
          ...project,
          visible: project.visible ?? true,
          scenes: project.scenes ?? fallbackPortfolio.projects.items[0].scenes,
          seo: { ...defaults.projects.indexSeo, ...project.seo },
          features: visibleEntries(project.features),
          flow: visibleEntries(project.flow),
        })),
      },
      github: {
        ...defaults.github,
        ...content.github,
        liveCopy: { ...defaults.github.liveCopy, ...content.github.liveCopy },
        manual: {
          ...content.github.manual,
          repositories: visibleEntries(content.github.manual.repositories),
        },
      },
      site: { ...content.site, url },
      theme: { ...defaults.theme, ...content.theme },
      seo: {
        ...defaults.seo,
        ...content.seo,
      },
    },
  };
});
