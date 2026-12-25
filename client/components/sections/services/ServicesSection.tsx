"use client";

import { Fragment, useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Portfolio } from "@/lib/portfolio";
import { ServiceDetails } from "./ServiceCard";
import s from "../Closing.module.css";

export function ServicesSection({
  services,
  contactVisible,
}: {
  services: Portfolio["services"];
  contactVisible: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(0);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 900px)");
    function restoreSelection() {
      if (desktop.matches) setSelected((current) => current ?? 0);
    }
    desktop.addEventListener("change", restoreSelection);
    return () => desktop.removeEventListener("change", restoreSelection);
  }, []);
  if (!services.items.length) return null;
  const { title, items } = services;

  function toggle(index: number) {
    const mobile = window.matchMedia("(max-width: 899px)").matches;
    setSelected(mobile && selected === index ? null : index);
    if (mobile && selected !== null && index > selected) {
      // Closing an earlier panel can move this heading above the sticky nav.
      requestAnimationFrame(() => {
        const button = document.getElementById(`service-${index}`);
        if (
          button &&
          button.getBoundingClientRect().top <
            parseFloat(getComputedStyle(button).scrollMarginTop)
        ) {
          button.scrollIntoView({ block: "start" });
        }
      });
    }
  }

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={s.chapter}
    >
      <div className={s.inner}>
        <header className={s.heading}>
          <h2 id="services-heading">
            {title.prefix} <span>{title.highlight}</span>
          </h2>
          <p>{title.subtitle}</p>
        </header>
        <div
          className={s.services}
          style={{ "--rows": items.length } as CSSProperties}
        >
          {items.map((service, i) => {
            const active = selected === i;
            return (
              <Fragment key={i}>
                <h3>
                  <button
                    type="button"
                    id={`service-${i}`}
                    aria-expanded={active}
                    aria-controls={`service-detail-${i}`}
                    onClick={() => toggle(i)}
                    onKeyDown={(event) => {
                      const keys: Record<string, number> = {
                        ArrowDown: (i + 1) % items.length,
                        ArrowUp: (i + items.length - 1) % items.length,
                        Home: 0,
                        End: items.length - 1,
                      };
                      const next = keys[event.key];
                      if (typeof next !== "number") return;
                      event.preventDefault();
                      document.getElementById(`service-${next}`)?.focus();
                    }}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {service.title}
                    <Plus size={20} className={s.plus} aria-hidden />
                    <ArrowUpRight size={22} className={s.arrow} aria-hidden />
                  </button>
                </h3>
                <div
                  id={`service-detail-${i}`}
                  role="region"
                  aria-labelledby={`service-${i}`}
                  className={s.detail}
                  aria-hidden={!active}
                  inert={!active}
                >
                  <ServiceDetails
                    service={service}
                    content={services}
                    contactVisible={contactVisible}
                  />
                </div>
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
