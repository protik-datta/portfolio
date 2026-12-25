"use client";

import { useEffect } from "react";

export function ThreadMotion() {
  useEffect(() => {
    const section = document.getElementById("github");
    if (!section || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    async function setup(root: HTMLElement) {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"), import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add({
        desktop: "(min-width: 768px)",
        mobile: "(max-width: 767px)",
        reduced: "(prefers-reduced-motion: reduce)",
      }, ({ conditions }) => {
        if (!conditions || conditions.reduced) return;
        const mobile = conditions.mobile;
        const rect = root.querySelector(mobile ? '[data-draw="vertical"]' : '[data-draw="horizontal"]');
        const grid = root.querySelector("[data-grid]");
        const detail = root.querySelector("[data-detail]");
        if (rect && grid && detail) {
          // One moving clip reveals the stroke, its fill and every knot.
          gsap.from(rect, {
            [mobile ? "scaleY" : "scaleX"]: 0, transformOrigin: "0 0", ease: "none",
            scrollTrigger: {
              trigger: rect.closest("svg"), start: mobile ? "top 85%" : "top 72%",
              end: mobile ? "bottom 89%" : "79% 89%", scrub: true,
            },
          });
          gsap.from(detail, { opacity: 0, duration: .25, scrollTrigger: {
            trigger: detail, start: mobile ? "top 68%" : "top 42%",
          } });
          gsap.from(grid, {
            scaleX: .01, opacity: 0, transformOrigin: mobile ? "left top" : "right top",
            duration: .65, ease: "power3.out", scrollTrigger: { trigger: grid, start: "top 89%", once: true },
          });
        }
        const totals = Array.from(root.querySelectorAll<HTMLElement>("[data-total]"));
        const formatter = new Intl.NumberFormat("en-US");
        const progress = { value: 0 };
        function count() {
          for (const total of totals) {
            const value = formatter.format(Math.round(Number(total.dataset.total) * progress.value));
            if (total.textContent !== value) total.textContent = value;
          }
        }
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: root.querySelector("[data-summary]"), start: "top 94%", once: true },
        });
        timeline.to(progress, { value: 1, duration: 1, ease: "power3.out", onUpdate: count });
        const bar = root.querySelector("[data-bar]");
        if (bar) timeline.from(bar, { scaleX: 0, transformOrigin: "left", duration: .8 }, 0);
        count();
        return () => { progress.value = 1; count(); };
      });
      cleanup = () => media.revert();
    }

    void setup(section);
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return null;
}
