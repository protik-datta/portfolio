"use client";

import { useEffect } from "react";

export async function loadMotion() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}

export function StoryMotion() {
  useEffect(() => {
    const root = document.getElementById("story")!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let dispose: (() => void) | undefined;
    let mounted = true;

    async function setup() {
      dispose?.();
      if (!motion.matches) return;
      const { gsap } = await loadMotion();
      if (!mounted || !motion.matches) return;
      const context = gsap.context(() => {
        const reveal = root.querySelector("[data-reveal]");
        if (reveal) {
          gsap.from("[data-screen]", {
            y: root.dataset.motion === "rise" ? 110 : 48,
            scale:
              reveal.getAttribute("data-reveal") === "immersive" ? 0.78 : 0.93,
            stagger: 0.16,
            ease: "none",
            scrollTrigger: {
              trigger: reveal,
              start: "top bottom",
              end: "center center",
              scrub: 0.4,
            },
          });
        }
        root
          .querySelectorAll<HTMLElement>("[data-feature]")
          .forEach((feature) => {
            const target = feature.querySelector("[data-zoom]");
            if (!target) return;
            const variant =
              feature.closest<HTMLElement>("[data-features]")?.dataset.features;
            gsap.fromTo(
              target,
              { scale: variant === "closeups" ? 1.46 : 1 },
              {
                scale: variant === "zoom" ? 1.34 : 1,
                yPercent: variant === "layers" ? -5 : 0,
                ease: "none",
                scrollTrigger: {
                  trigger: feature,
                  start: "top 75%",
                  end: "bottom 48%",
                  scrub: 0.35,
                },
              },
            );
          });
        if (
          root.querySelector("[data-step]") &&
          !root.querySelector("#flow figure")
        )
          gsap.from("[data-step]", {
            x: root.dataset.motion === "glide" ? -22 : 0,
            y: 16,
            opacity: 0.25,
            stagger: 0.22,
            scrollTrigger: {
              trigger: "#flow",
              start: "top 75%",
              end: "center 52%",
              scrub: 0.28,
            },
          });
      }, root);
      dispose = () => context.revert();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        motion.addEventListener("change", setup);
        void setup();
      },
      { rootMargin: "400px" },
    );
    observer.observe(root.querySelector("section") ?? root);
    return () => {
      mounted = false;
      observer.disconnect();
      motion.removeEventListener("change", setup);
      dispose?.();
    };
  }, []);
  return null;
}
