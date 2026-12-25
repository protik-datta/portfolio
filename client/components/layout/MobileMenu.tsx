import type { RefObject } from "react";
import { X } from "lucide-react";
import type { NavItem } from "@/types/portfolio";
import type { Portfolio } from "@/lib/portfolio";
import { NavLinks } from "./NavLinks";
import styles from "./Navbar.module.css";

interface MobileMenuProps {
  ref: RefObject<HTMLDialogElement | null>;
  items: NavItem[];
  activeHref: string;
  layout: Portfolio["layout"];
}

export function MobileMenu({ ref, items, activeHref, layout }: MobileMenuProps) {
  function navigate(href: string) {
    ref.current?.close();
    if (!href.startsWith("#")) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), {
      once: true,
    });
  }

  return (
    <dialog
      id="mobile-menu"
      ref={ref}
      className={styles.menu}
      aria-label={layout.mobileNavigationLabel}
    >
      <button
        type="button"
        aria-label={layout.closeMenuLabel}
        onClick={() => ref.current?.close()}
      >
        <X size={24} aria-hidden="true" />
      </button>
      <nav aria-label={layout.mobileNavigationLabel}>
        <NavLinks items={items} activeHref={activeHref} onNavigate={navigate} />
      </nav>
    </dialog>
  );
}
