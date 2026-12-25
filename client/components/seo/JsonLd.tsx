import type { Portfolio } from "@/lib/portfolio";
import { buildJsonLdGraph } from "@/lib/seo";

export function JsonLd({ content }: { content: Portfolio }) {
  const data = buildJsonLdGraph(content);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
