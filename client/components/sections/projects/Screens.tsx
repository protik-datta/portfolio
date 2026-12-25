import Image from "next/image";
import type { ProjectItem } from "@/types/portfolio";
import s from "./Projects.module.css";

export function Capture({
  src,
  alt,
  phone = false,
}: {
  src: string;
  alt: string;
  phone?: boolean;
}) {
  return (
    <Image
      fill
      src={src}
      alt={alt}
      unoptimized={src.startsWith("https:")}
      sizes={
        phone
          ? "(max-width: 640px) 38vw, 280px"
          : "(max-width: 960px) 95vw, (max-width: 1440px) 75vw, 1280px"
      }
    />
  );
}

export function Screens({
  project,
  variant,
}: {
  project: ProjectItem;
  variant: string;
}) {
  if (!project.image && !project.mobileImage) return null;
  return (
    <div className={s.screens} data-reveal={variant}>
      {project.image && (
        <div className={s.desktop} data-screen>
          <Capture src={project.image} alt={project.imageAlt} />
        </div>
      )}
      {project.mobileImage && (
        <div className={s.phone} data-screen>
          <Capture
            phone
            src={project.mobileImage}
            alt={project.image ? "" : project.imageAlt}
          />
        </div>
      )}
    </div>
  );
}
