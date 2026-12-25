import type { MetadataRoute } from "next";
import { getPortfolio } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const {
    content: { site, seo },
  } = await getPortfolio();
  const { manifest } = seo;
  return {
    name: site.title,
    short_name: site.brand,
    description: site.description,
    start_url: manifest.startUrl,
    display: manifest.display as "fullscreen" | "standalone" | "minimal-ui" | "browser",
    background_color: site.themeColorDark,
    theme_color: site.themeColorDark,
    lang: seo.language,
    categories: manifest.categories,
    icons: [
      ...(manifest.icon192 ? [{ src: manifest.icon192, sizes: "192x192" as const, type: manifest.icon192.endsWith(".png") ? "image/png" : undefined }] : []),
      ...(manifest.icon512 ? [{ src: manifest.icon512, sizes: "512x512" as const, type: manifest.icon512.endsWith(".png") ? "image/png" : undefined }] : []),
      {
        src: seo.icon || "/icon.svg",
        sizes: "any",
        type: seo.icon ? undefined : "image/svg+xml",
      },
    ],
  };
}
