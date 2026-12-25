import type { NavItem } from "@/types/portfolio";
import styles from "./Navbar.module.css";

interface NavLinksProps {
  items: NavItem[];
  activeHref: string;
  onNavigate?: (href: string) => void;
}

export function NavLinks({ items, activeHref, onNavigate }: NavLinksProps) {
  return (
    <ul className={styles.links}>
      {items.map(({ href, name }, index) => (
        <li key={href} style={{ animationDelay: index * 45 + "ms" }}>
          <a
            data-link
            href={href}
            onClick={onNavigate && (() => onNavigate(href))}
            aria-current={activeHref === href ? "location" : undefined}
          >
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
}
