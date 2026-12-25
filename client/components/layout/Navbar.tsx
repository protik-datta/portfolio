"use client";

import type { Portfolio } from "@/lib/portfolio";
import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { NavLinks } from "./NavLinks";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Navbar.module.css";

export function Navbar({
  site,
  navItems,
  layout,
}: Pick<Portfolio, "site" | "navItems" | "layout">) {
  const { logoHref } = layout;
  const bar = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(logoHref);
  const contact = navItems.find((item) => item.href === "#contact");

  useEffect(() => {
    const header = bar.current!;
    const menu = dialog.current!;
    const links = Array.from(
      header.querySelectorAll<HTMLAnchorElement>("a[data-link]"),
    );
    const sections = navItems.flatMap(({ href }) => {
      const section =
        href.startsWith("#") && document.getElementById(href.slice(1));
      return section ? [section] : [];
    });
    let current = "";
    let hovered: HTMLAnchorElement | undefined;

    function position() {
      const focused = links.find((link) => link.matches(":focus-visible"));
      const link =
        hovered ?? focused ?? links.find((link) => link.hash === current);
      const box = link?.getBoundingClientRect();
      header.style.setProperty("--x", (box?.left ?? 0) + "px");
      header.style.setProperty("--span", String(box?.width ?? 0));
    }

    function update() {
      const range = document.documentElement.scrollHeight - innerHeight;
      const progress = Math.min(1, Math.max(0, scrollY / (range || 1)));
      const section =
        progress === 1
          ? sections.at(-1)
          : sections.findLast(
              (el) => el.getBoundingClientRect().top <= innerHeight * 0.35,
            );
      const next = section ? "#" + section.id : logoHref;
      header.toggleAttribute("data-compact", scrollY > 12);
      header.style.setProperty("--progress", String(progress));
      if (next !== current) {
        current = next;
        setActive(current);
        position();
      }
    }

    const controller = new AbortController();
    const { signal } = controller;
    for (const link of links) {
      link.addEventListener(
        "pointerenter",
        () => {
          hovered = link;
          position();
        },
        { signal },
      );
      link.addEventListener(
        "pointerleave",
        () => {
          hovered = undefined;
          position();
        },
        { signal },
      );
      link.addEventListener("focus", position, { signal });
      link.addEventListener("blur", position, { signal });
    }
    const resize = new ResizeObserver(() => {
      if (menu.open && matchMedia("(min-width: 60rem)").matches) menu.close();
      update();
      position();
    });
    resize.observe(document.body);
    resize.observe(header);
    links.forEach((link) => resize.observe(link));
    window.addEventListener("scroll", update, { passive: true, signal });
    update();
    return () => {
      controller.abort();
      resize.disconnect();
    };
  }, [navItems, logoHref]);

  return (
    <>
      <header className={styles.bar} ref={bar}>
        <nav className={styles.row} aria-label={layout.primaryNavigationLabel}>
          <BrandLogo site={site} layout={layout} />
          <NavLinks
            items={navItems.filter((item) => item !== contact)}
            activeHref={active}
          />
          <div className={styles.controls}>
            <ThemeToggle layout={layout} />
            {contact && (
              <a
                data-link
                href={contact.href}
                aria-current={active === contact.href ? "location" : undefined}
              >
                {contact.name}
              </a>
            )}
            <button
              type="button"
              className={styles.trigger}
              aria-label={layout.openMenuLabel}
              aria-controls="mobile-menu"
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
            >
              <Menu size={21} aria-hidden="true" />
            </button>
          </div>
        </nav>
        <div className={styles.rail} aria-hidden="true">
          <svg viewBox="0 0 100 10" preserveAspectRatio="none">
            <path
              d="M0 2 C24 2 27 8 50 8 S76 2 100 2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </header>
      <MobileMenu ref={dialog} items={navItems} activeHref={active} layout={layout} />
    </>
  );
}
