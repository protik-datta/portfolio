interface SectionHeadingProps {
  id: string;
  prefix: string;
  highlight: string;
  subtitle?: string;
}

export function SectionHeading({
  id,
  prefix,
  highlight,
  subtitle,
}: SectionHeadingProps) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <h2
        id={id}
        className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
      >
        {prefix} <span className="text-gradient">{highlight}</span>
      </h2>
      <div aria-hidden="true" className="accent-bar mx-auto mt-3.5 w-16" />
      {subtitle && (
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
