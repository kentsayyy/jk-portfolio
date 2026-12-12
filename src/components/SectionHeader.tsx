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
        <p data-section-label className={`section-label ${onGrass ? "text-[#f1f8d8]!" : ""}`}>
          {label}
        </p>
      ) : null}
      <h2 className="font-[family-name:var(--font-instrument-serif)] text-3xl leading-tight text-[#f8fbe9] md:text-[2.35rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 max-w-xl text-[15px] font-medium leading-relaxed text-[#e6efd8]">{description}</p>
      ) : null}
    </div>
  );
}
