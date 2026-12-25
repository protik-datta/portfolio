import type { Portfolio } from "@/lib/portfolio";
import { ArrowUp } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SocialLinks } from "../sections/contact/SocialLinks";
import s from "../sections/Closing.module.css";

export function Footer({
  site,
  layout,
  navItems,
  contact,
}: Pick<Portfolio, "site" | "layout" | "navItems" | "contact">) {
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.brand}>
          <BrandLogo site={site} layout={layout} />
          <span>{site.name}</span>
        </div>
        <div className={s.links}>
          {!!navItems.length && (
            <nav aria-label={layout.quickLinksLabel}>
              <h2>{layout.quickLinksLabel}</h2>
              <ul>
                {navItems.map(({ name, href }) => (
                  <li key={href}>
                    <a href={href}>{name}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <SocialLinks socials={contact.socials} label={contact.socialsLabel} />
        </div>
        <div className={s.end}>
          <p>
            © {new Date().getFullYear()} {site.name}. {layout.copyright}
          </p>
          <a href={layout.backToTopHref}>
            {layout.backToTopLabel} <ArrowUp size={17} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
