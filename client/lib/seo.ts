import { projectPath, visibleProjects } from "@/lib/projects";
import type { Metadata, Viewport } from "next";
import type { Portfolio } from "@/lib/portfolio";
import type { ProjectSEO } from "@/types/portfolio";

export function buildViewport({ site }: Portfolio): Viewport {
  return {
    width: "device-width",
    initialScale: 1,
    colorScheme: "dark light",
    themeColor: [
      { media: "(prefers-color-scheme: dark)", color: site.themeColorDark },
      { media: "(prefers-color-scheme: light)", color: site.themeColorLight },
    ],
  };
}

export function buildMetadata({ site, seo }: Portfolio): Metadata {
  const image = {
    url: seo.image || "/share-image",
    alt: seo.imageAlt || site.title,
  };
  return {
    metadataBase: new URL(site.url),
    title: { default: site.title, template: `%s | ${site.name}` },
    description: site.description,
    applicationName: site.brand,
    icons: { icon: seo.icon || "/icon.svg", apple: seo.appleIcon || undefined },
    keywords: site.keywords,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    category: seo.category,
    formatDetection: seo.formatDetection,
    robots: {
      index: seo.index,
      follow: seo.follow,
      googleBot: {
        index: seo.index,
        follow: seo.follow,
        "max-video-preview": seo.crawlers.maxVideoPreview,
        "max-image-preview": seo.crawlers.maxImagePreview as "none" | "standard" | "large",
        "max-snippet": seo.crawlers.maxSnippet,
      },
    },
    alternates: { canonical: seo.canonical },
    openGraph: {
      type: seo.openGraphType as "website" | "article" | "profile",
      url: seo.canonical,
      siteName: site.brand,
      title: seo.openGraphTitle || site.title,
      description: seo.openGraphDescription || site.description,
      locale: site.locale,
      images: [image],
    },
    twitter: {
      card: seo.twitterCard as "summary" | "summary_large_image",
      title: seo.twitterTitle || site.title,
      description: seo.twitterDescription || site.description,
      images: [image],
    },
    verification: seo.googleVerification
      ? { google: seo.googleVerification }
      : undefined,
  };
}

export function pageIndexing(content: Portfolio, seo: ProjectSEO) {
  return seo.indexing === "inherit" ? content.seo.index : seo.indexing === "index";
}

export function buildProjectMetadata(content: Portfolio, seo: ProjectSEO, page: {
  title: string;
  description: string;
  url: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
}): Metadata {
  const base = buildMetadata(content);
  const title = seo.title || page.title;
  const description = seo.description || page.description;
  const url = seo.canonical || page.url;
  const image = seo.image || page.image;
  const images = image || seo.imageAlt
    ? [{ url: image || content.seo.image || "/share-image", alt: seo.imageAlt || page.imageAlt || title }]
    : base.openGraph?.images;
  const index = pageIndexing(content, seo);
  const robots = typeof base.robots === "object" ? base.robots : undefined;
  const googleBot = typeof robots?.googleBot === "object" ? robots.googleBot : undefined;
  return {
    ...base,
    title,
    description,
    keywords: page.keywords ?? base.keywords,
    robots: { ...robots, index, googleBot: { ...googleBot, index } },
    alternates: { canonical: url },
    openGraph: {
      ...base.openGraph, url, images,
      title: seo.openGraphTitle || title,
      description: seo.openGraphDescription || description,
    },
    twitter: {
      ...base.twitter,
      title: seo.twitterTitle || title,
      description: seo.twitterDescription || description,
      images: image || base.twitter?.images,
    },
  };
}

export function buildJsonLdGraph(content: Portfolio) {
  const { site, seo } = content;
  const enabled = (id: string) =>
    content.sections.some((section) => section.id === id && section.visible);
  const projects = visibleProjects(content).slice(0, content.projects.homeLimit);
  const services = content.services.items;
  const skillNames = [
    ...new Set(
      content.skills.categories.flatMap(({ skills }) =>
        skills.map(({ name }) => name),
      ),
    ),
  ];
  const personId = `${site.url}/#person`;
  const websiteId = `${site.url}/#website`;
  const profilePageId = `${site.url}/#profilepage`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: site.name,
        alternateName: site.brand,
        url: site.url,
        image: new URL(
          content.github.avatar ||
            `https://github.com/${site.githubUser}.png?size=512`,
          site.url,
        ).href,
        jobTitle: site.jobTitle,
        description: site.description,
        email: `mailto:${site.email}`,
        telephone: site.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: site.locality,
          addressCountry: site.country,
        },
        knowsAbout: enabled("skills") ? skillNames : undefined,
        sameAs: [site.github],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: site.url,
        name: site.brand,
        description: site.description,
        inLanguage: seo.language,
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": profilePageId,
        url: site.url,
        name: site.title,
        description: site.description,
        isPartOf: { "@id": websiteId },
        about: { "@id": personId },
        mainEntity: { "@id": personId },
        inLanguage: seo.language,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: seo.breadcrumb,
            item: site.url,
          },
        ],
      },
      ...(enabled("projects")
        ? [
            {
              "@type": "ItemList",
              name: seo.projectListName,
              itemListElement: projects.map((project, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "CreativeWork",
                  name: project.title,
                  description: project.description,
                  url: new URL(projectPath(project), site.url).href,
                  image: project.image
                    ? new URL(project.image, site.url).href
                    : undefined,
                  keywords: project.tags.join(", "),
                  creator: { "@id": personId },
                },
              })),
            },
          ]
        : []),
      ...(enabled("services")
        ? [
            {
              "@type": "OfferCatalog",
              name: seo.serviceCatalogName,
              itemListElement: services.map((service) => ({
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: service.title,
                  description: service.offer,
                  provider: { "@id": personId },
                  areaServed: seo.serviceArea,
                },
              })),
            },
          ]
        : []),
    ],
  };
}
