"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "./StoryMotion";

// Each illustration shares the three beats with its adjacent numbered copy.
export function useDiagram(
  draw: (timeline: gsap.core.Timeline, svg: SVGSVGElement) => void,
) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const diagram = svg.closest("figure")!.parentElement!;
    const steps = diagram.querySelectorAll<HTMLElement>("[data-step]");
    let mounted = true;
    let dispose: (() => void) | undefined;
    loadMotion().then(({ gsap }) => {
      if (!mounted) return;
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference) and (scripting: enabled)",
        () => {
          const timeline = gsap.timeline({
            defaults: { ease: "power1.inOut" },
            scrollTrigger: {
              trigger: diagram,
              start: "bottom 96%",
              end: "top 4%",
              scrub: 0.14,
            },
          });
          draw(timeline, svg);
          const beat = timeline.duration() / steps.length;
          steps.forEach((step, index) => {
            if (!index) return;
            const at = timeline.labels[`step${index + 1}`] ?? beat * index;
            timeline
              .set(steps[index - 1], { "--step-active": 0 }, at)
              .set(step, { "--step-active": 1 }, at);
          });
        },
        svg,
      );
      dispose = () => media.revert();
    });
    return () => {
      mounted = false;
      dispose?.();
    };
  }, [draw]);
  return ref;
}
