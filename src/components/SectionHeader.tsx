type SectionHeaderProps = {
  label?: string;
  title: string;
  description?: string;
  className?: string;
  /** "grass" sits directly on the field; "light" sits inside a dark card. */
  tone?: "grass" | "light";
};

export function SectionHeader({ label, title, description, className, tone = "grass" }: SectionHeaderProps) {
  const onGrass = tone === "grass";
  return (
    <div data-section-anchor className={`${onGrass ? "tone-grass" : "tone-light"} ${className ?? ""}`}>
      {label ? (
        <p data-section-label className={`section-label ${onGrass ? "text-cream!" : ""}`}>
          {label}
        </p>
      ) : null}
      <h2 className="h-section text-cream">
        {title}
      </h2>
      {description ? (
        <p className="lede mt-4 max-w-xl font-medium text-frost">{description}</p>
      ) : null}
    </div>
  );
}
