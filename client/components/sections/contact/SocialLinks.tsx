import type { Portfolio } from "@/lib/portfolio";
import type { SocialLink } from "@/types/portfolio";
import { ArrowUpRight } from "lucide-react";

const networks = {
  github: ["github.com"],
  linkedin: ["linkedin.com"],
  twitter: ["twitter.com", "x.com"],
  instagram: ["instagram.com"],
};

function isProfile({ href, iconKey }: SocialLink) {
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "");
    const parts = url.pathname.split("/").filter(Boolean);
    const profile = iconKey === "linkedin" ? parts[1] : parts[0];
    return (
      ["http:", "https:"].includes(url.protocol) &&
      networks[iconKey].includes(host) &&
      !!profile &&
      !/^(?:your[-_]?username|username|example|placeholder|login|signup|home)$/i.test(
        profile,
      )
    );
  } catch {
    return false;
  }
}

export function SocialLinks({
  socials,
  label,
}: {
  socials: Portfolio["contact"]["socials"];
  label: string;
}) {
  const links = socials.filter(isProfile);
  if (!links.length) return null;
  return (
    <nav aria-label={label}>
      <h2>{label}</h2>
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label} <ArrowUpRight size={15} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
