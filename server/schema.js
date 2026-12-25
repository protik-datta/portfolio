import { z } from "zod";
import { defaults } from "./config.js";
import projectOptions from "../client/data/project-options.json" with { type: "json" };
import flowOptions from "../client/data/flow-options.json" with { type: "json" };
import signatures from "../client/data/project-signatures.json" with { type: "json" };

const text = z.string().trim().max(2500);
const label = z.string().trim().min(1).max(180);
const list = (item) => z.array(item).max(80);
const visible = z.boolean().default(true);
const object = z.strictObject;
const hex = z.string().regex(/^#[a-f\d]{6}$/i);
const hexWithAlpha = z.string().regex(/^#[a-f\d]{6}(?:[a-f\d]{2})?$/i);
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/);
const githubUser = z.string().regex(/^[a-z\d](?:[a-z\d-]{0,38})$/i);
const repoName = z.string().regex(/^[a-z\d_.-]{1,100}$/i);

function isWebUrl(value) {
  if (/[\s\\\x00-\x1f\x7f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return (
      /^https?:\/\//i.test(value) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

const webUrl = label.refine(isWebUrl, "Use an HTTP(S) URL.");
const baseUrl = webUrl.refine((value) => {
  if (!isWebUrl(value)) return false;
  const url = new URL(value);
  return url.pathname === "/" && !url.search && !url.hash;
}, "Use a site origin without a path.");
const localPath = (value) => /^\/(?!\/)[^\s\\\x00-\x1f\x7f]*$/.test(value);
const link = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) =>
      isWebUrl(value) ||
      localPath(value) ||
      /^#[a-z\d_-]*$/i.test(value) ||
      /^mailto:[^\s?@]+@[^\s?@]+\.[^\s?@]+$/i.test(value) ||
      /^tel:\+?[\d().-]+$/i.test(value),
    "Use a page URL, section anchor, email link, or phone link.",
  );
const image = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) =>
      localPath(value) || (isWebUrl(value) && /^https:\/\//i.test(value)),
    "Use a local image path or an HTTPS URL.",
  );
const canonical = link.refine(
  (value) => isWebUrl(value) || localPath(value),
  "Use a page URL.",
);
const optionalImage = z.union([z.literal(""), image]);
const optionalLink = z.union([z.literal(""), link]);
const crawlPath = z.string().max(2048).refine(localPath);
const heading = object({ prefix: text, highlight: text, subtitle: text });
const button = object({ label, href: link });
const keys = Object.keys(defaults.theme.light);
const color = z.string().refine((value) => {
  const parts =
    /^(\d{1,3}(?:\.\d{1,3})?) (\d{1,3}(?:\.\d{1,3})?)% (\d{1,3}(?:\.\d{1,3})?)%$/.exec(
      value,
    );
  return (
    parts &&
    Number(parts[1]) <= 360 &&
    Number(parts[2]) <= 100 &&
    Number(parts[3]) <= 100
  );
}, "Use HSL channels such as 224 23% 13%.");
const palette = object(Object.fromEntries(keys.map((key) => [key, color])));
const ids = defaults.sections.map(({ id }) => id);
const skillIcons = [
  ...new Set(
    defaults.skills.categories.flatMap((category) => [
      category.icon,
      ...category.skills.map(({ icon }) => icon),
    ]),
  ),
];
const custom = object({
  title: heading,
  paragraphs: list(text),
  image: optionalImage,
  imageAlt: text,
});
const section = object({
  id: slug,
  visible: z.boolean(),
  custom: custom.optional(),
});
const contactForm = object(
  Object.fromEntries(
    Object.entries(defaults.contact.form).map(([key, value]) => [
      key,
      text.default(value),
    ]),
  ),
);
const projectStyle = object(
  Object.fromEntries(
    Object.entries(projectOptions).map(([name, choices]) => [
      name,
      z.enum(["", ...choices]).default(""),
    ]),
  ),
);
const step = object({ title: label, description: text, visible });
const sceneIds = defaults.projects.items[0].scenes.map(({ id }) => id);
const projectSeo = object({
  title: text.default(""),
  description: text.default(""),
  canonical: z.union([z.literal(""), canonical]).default(""),
  openGraphTitle: text.default(""),
  openGraphDescription: text.default(""),
  twitterTitle: text.default(""),
  twitterDescription: text.default(""),
  image: optionalImage.default(""),
  imageAlt: text.default(""),
  indexing: z.enum(["inherit", "index", "noindex"]).default("inherit"),
}).prefault({});
const project = object({
  id: z.number().int().positive(),
  title: label,
  description: text,
  slug: z.union([slug, z.literal("")]).default(""),
  image: optionalImage,
  mobileImage: optionalImage.default(""),
  imageAlt: text,
  tags: list(label),
  demoUrl: optionalLink.default(""),
  demoStatus: text.max(120).default(""),
  githubUrl: optionalLink,
  problem: text.default(""),
  context: text.default(""),
  features: list(step.extend({ image: optionalImage, imageAlt: text })).default(
    [],
  ),
  category: text.max(80).default(""),
  flowType: z.enum(["", "auto", ...Object.keys(flowOptions.types)]).default(""),
  flow: list(
    step.extend({
      icon: z.enum(flowOptions.icons).optional(),
      sampleLabel: text.max(48).optional(),
    }),
  ).default([]),
  signature: z.enum(["", ...signatures]).default(""),
  sampleValues: list(label).default([]),
  sample: text.max(48).default(""),
  style: projectStyle.prefault({}),
  visible: z.boolean().default(true),
  scenes: z.array(object({ id: z.enum(sceneIds), visible: z.boolean() }))
    .length(sceneIds.length)
    .refine((scenes) => new Set(scenes.map(({ id }) => id)).size === sceneIds.length, "Keep every scene and use visibility to hide it.")
    .default(defaults.projects.items[0].scenes),
  seo: projectSeo,
})
  .refine(
    (item) =>
      !item.flowType || (item.flow.length >= 3 && item.flow.length <= 5),
    { path: ["flow"], message: "Add 3 to 5 steps for this animation." },
  )
  .transform((item) => ({
    ...item,
    slug:
      item.slug ||
      item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 63)
        .replace(/^-|-$/g, "") ||
      `project-${item.id}`,
  }));

export const projectsSchema = object({
  title: heading,
  githubLabel: label,
  demoLabel: label,
  sourceLabel: label,
  homeLimit: z.number().int().min(1).max(80).default(defaults.projects.homeLimit),
  indexHref: link.default(defaults.projects.indexHref),
  backHref: link.default(defaults.projects.backHref),
  indexSeo: projectSeo,
  illustrations: object({
    wardrobe: z.array(object({
      shape: z.enum(["polo", "dress", "jacket", "tee", "beanie", "hat"]),
      accessory: z.boolean(),
      selected: z.boolean(),
    })).max(12).default(defaults.projects.illustrations.wardrobe),
    byteUnit: label.max(12).default(defaults.projects.illustrations.byteUnit),
    archiveExtension: z.string().regex(/^\.[a-z\d]{1,12}$/i).default(defaults.projects.illustrations.archiveExtension),
  }).prefault({}),
  labels: object(
    Object.fromEntries(
      Object.entries(defaults.projects.labels).map(([key, value]) => [
        key,
        label.default(value),
      ]),
    ),
  ).default(defaults.projects.labels),
  items: list(project)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      "Use unique project IDs.",
    )
    .refine(
      (items) => new Set(items.map((item) => item.slug)).size === items.length,
      "Use unique project slugs.",
    ),
});

export const portfolioSchema = object({
  site: object({
    url: baseUrl,
    name: label,
    monogram: label,
    brand: label,
    jobTitle: label,
    title: label,
    description: text,
    keywords: list(label),
    email: z.email().max(254),
    phone: label,
    location: label,
    locality: label,
    country: label,
    locale: label,
    github: webUrl,
    githubUser,
    themeColorDark: hex,
    themeColorLight: hex,
  }),
  sections: z
    .array(section)
    .max(24)
    .superRefine((sections, context) => {
      const seen = new Set();
      for (const { id, custom } of sections) {
        if (seen.has(id) || Boolean(custom) === ids.includes(id)) {
          context.addIssue({
            code: "custom",
            message:
              "Use unique section IDs and add custom content only to custom sections.",
          });
        }
        seen.add(id);
      }
      if (ids.some((id) => !seen.has(id)))
        context.addIssue({
          code: "custom",
          message: "Keep every built-in section and use visibility to hide it.",
        });
    }),
  navItems: list(object({ name: label, href: link, visible })),
  layout: object({
    showNavbar: z.boolean(),
    showFooter: z.boolean(),
    copyright: text,
    skipLink: label,
    logoHref: link,
    backToTopHref: link,
    backToTopLabel: label.default(defaults.layout.backToTopLabel),
    quickLinksLabel: label.default(defaults.layout.quickLinksLabel),
    logoImage: optionalImage.default(defaults.layout.logoImage),
    ...Object.fromEntries(
      Object.entries(defaults.layout)
        .filter(([key]) => /^(logo|primaryNavigation|mobileNavigation|openMenu|closeMenu|lightMode|darkMode)Label$/.test(key))
        .map(([key, value]) => [key, label.default(value)]),
    ),
  }),
  hero: object({
    greeting: text,
    firstName: label,
    lastName: text,
    role: label,
    summary: text,
    primaryCta: button,
    secondaryCta: button,
    scroll: button,
  }),
  about: object({
    heading: label,
    title: heading,
    paragraphs: list(text),
    showAllParagraphs: z.boolean().default(false),
    highlights: list(
      object({
        title: label,
        description: text,
        iconKey: z.enum(["code", "ux", "engineering"]),
        visible,
      }),
    ),
    primaryCta: button,
    secondaryCta: button,
  }),
  skills: object({
    title: heading,
    allLabel: label,
    categories: list(
      object({
        id: slug.refine((id) => id !== "all"),
        title: label,
        accentColor: hex,
        icon: z.enum(skillIcons),
        role: text.optional(),
        visible,
        skills: list(object({ name: label, icon: z.enum(skillIcons), visible })),
      }),
    ).refine(
      (items) => new Set(items.map(({ id }) => id)).size === items.length,
      "Use unique skill category IDs.",
    ),
  }),
  projects: projectsSchema,
  github: object({
    title: heading,
    loading: text,
    featuredLabel: label,
    allLabel: label,
    profileLabel: label,
    repositoriesLabel: label,
    starsLabel: label,
    contributionLabel: label,
    unavailable: text,
    fallbackLink: label,
    updatedLabel: label,
    featuredRepos: list(repoName),
    avatar: optionalImage,
    live: z.boolean(),
    noDescription: text,
    showSubtitle: z.boolean().default(false),
    showFallback: z.boolean().default(false),
    allHref: optionalLink.default(""),
    liveCopy: object(
      Object.fromEntries(Object.entries(defaults.github.liveCopy).map(([key, value]) => [key, text.default(value)])),
    ).prefault({}),
    manual: object({
      showStats: z.boolean(),
      repositoryCount: z.number().int().nonnegative(),
      starCount: z.number().int().nonnegative(),
      repositories: list(
        object({
          name: label,
          url: link,
          description: text,
          language: text,
          stars: z.number().int().nonnegative(),
          forks: z.number().int().nonnegative(),
          updatedAt: z.union([z.literal(""), z.iso.date()]),
          createdAt: z.union([z.literal(""), z.iso.date()]).default(""),
          visible,
        }),
      ).refine((items) => new Set(items.map(({ name }) => name.toLowerCase())).size === items.length, "Use unique repository names."),
      contributionTotal: z.number().int().nonnegative(),
      contributions: z
        .array(
          object({
            date: z.iso.date(),
            count: z.number().int().nonnegative(),
            level: z.number().int().min(0).max(4),
          }),
        )
        .max(400)
        .refine(
          (days) => new Set(days.map(({ date }) => date)).size === days.length,
          "Use unique contribution dates.",
        ),
    }),
  }),
  services: object({
    title: heading,
    stackLabel: label.default(defaults.services.stackLabel),
    solvesLabel: label,
    receivesLabel: label,
    cta: button,
    items: list(
      object({
        title: label,
        offer: text,
        solves: text,
        receives: text,
        tech: list(label),
        visible,
        iconKey: z.enum([
          "layers",
          "briefcase",
          "cart",
          "app",
          "plug",
          "server",
          "gauge",
        ]),
      }),
    ),
  }),
  contact: object({
    title: heading,
    infoLabel: label,
    copyLabel: label.default(defaults.contact.copyLabel),
    copiedLabel: label.default(defaults.contact.copiedLabel),
    copyError: label.default(defaults.contact.copyError),
    socialsLabel: label,
    form: contactForm,
    channels: list(
      object({
        iconKey: z.enum(["mail", "phone", "location"]),
        label,
        value: label,
        href: optionalLink,
        visible,
      }),
    ),
    socials: list(
      object({
        iconKey: z.enum(["github", "linkedin", "twitter", "instagram"]),
        label,
        href: link,
        visible,
      }),
    ),
  }),
  notFound: object({
    code: label,
    prefix: text,
    highlight: label,
    message: text,
    home: button,
    projects: button,
  }),
  theme: object({
    light: palette,
    dark: palette,
    accents: object(
      Object.fromEntries(
        Object.keys(defaults.theme.accents).map((key) => [key, hex]),
      ),
    ),
    details: object(
      Object.fromEntries(
        Object.entries(defaults.theme.details).map(([key, value]) => [
          key,
          (key === "skillBoard"
            ? z.string().regex(/^hsl\(\d{1,3} \d{1,3}% \d{1,3}%\)$/)
            : key === "storyShadow"
              ? z.string().regex(/^rgb\(\d{1,3} \d{1,3} \d{1,3} \/ (?:0(?:\.\d+)?|1)\)$/)
              : hexWithAlpha).default(value),
        ]),
      ),
    ).prefault({}),
  }),
  seo: object({
    canonical,
    category: label,
    language: label,
    index: z.boolean(),
    follow: z.boolean(),
    openGraphTitle: text,
    openGraphDescription: text,
    twitterTitle: text,
    twitterDescription: text,
    image: optionalImage,
    icon: optionalImage,
    imageAlt: text,
    googleVerification: text,
    notFoundTitle: label,
    notFoundDescription: text,
    breadcrumb: label,
    projectListName: label,
    serviceCatalogName: label,
    appleIcon: optionalImage.default(defaults.seo.appleIcon),
    manifest: object({
      startUrl: canonical.default(defaults.seo.manifest.startUrl),
      display: z.enum(["fullscreen", "standalone", "minimal-ui", "browser"])
        .default(defaults.seo.manifest.display),
      categories: list(label).default(defaults.seo.manifest.categories),
      icon192: optionalImage.default(defaults.seo.manifest.icon192),
      icon512: optionalImage.default(defaults.seo.manifest.icon512),
    }).prefault({}),
    crawlers: object({
      userAgent: z.string().regex(/^(?:\*|[a-z\d_-]{1,100})$/i)
        .default(defaults.seo.crawlers.userAgent),
      allow: list(crawlPath).default(defaults.seo.crawlers.allow),
      disallow: list(crawlPath).default(defaults.seo.crawlers.disallow),
      maxVideoPreview: z.number().int().min(-1).default(defaults.seo.crawlers.maxVideoPreview),
      maxImagePreview: z.enum(["none", "standard", "large"]).default(defaults.seo.crawlers.maxImagePreview),
      maxSnippet: z.number().int().min(-1).default(defaults.seo.crawlers.maxSnippet),
    }).prefault({}),
    sitemap: object({
      changeFrequency: z.enum(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"])
        .default(defaults.seo.sitemap.changeFrequency),
      priority: z.number().min(0).max(1).default(defaults.seo.sitemap.priority),
    }).prefault({}),
    formatDetection: object({
      email: z.boolean().default(false),
      address: z.boolean().default(false),
      telephone: z.boolean().default(false),
    }).prefault({}),
    openGraphType: z.enum(["website", "article", "profile"]).default(defaults.seo.openGraphType),
    twitterCard: z.enum(["summary", "summary_large_image"]).default(defaults.seo.twitterCard),
    serviceArea: label.default(defaults.seo.serviceArea),
  }),
});

export const updateSchema = object({
  revision: z.number().int().positive(),
  content: portfolioSchema,
});
export const credentialsSchema = object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(128),
});
export const messageSchema = object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().pipe(z.email().max(254)),
  message: z.string().trim().min(1).max(5000),
  service: z.string().trim().max(180).optional(),
  website: z.literal("").optional(),
});
export const readSchema = object({ read: z.boolean() });
