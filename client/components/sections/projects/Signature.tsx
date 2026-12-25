"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Projects } from "@/lib/projects";
import s from "./Projects.module.css";

type Illustration = { sample: string; values: string[]; illustrations: Projects["illustrations"] };
const visuals: Record<string, React.ComponentType<Illustration>> = {
  envelope: dynamic<Illustration>(() => import("./Envelope"), { ssr: false }),
  wardrobe: dynamic<Illustration>(() => import("./Wardrobe"), { ssr: false }),
  basket: dynamic<Illustration>(() => import("./Basket"), { ssr: false }),
  report: dynamic<Illustration>(() => import("./Report"), { ssr: false }),
  bytes: dynamic<Illustration>(() => import("./Bytes"), { ssr: false }),
  tones: dynamic<Illustration>(() => import("./Tones"), { ssr: false }),
};

export function Signature({
  name,
  sample,
  values,
  illustrations,
}: Illustration & { name: string }) {
  const Visual = visuals[name];
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setReady(true);
        observer.disconnect();
      },
      { rootMargin: "480px" },
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={host} className={s.envelope} aria-hidden>
      {ready && Visual && <Visual sample={sample} values={values} illustrations={illustrations} />}
    </div>
  );
}
