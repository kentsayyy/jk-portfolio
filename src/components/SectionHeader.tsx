type SectionHeaderProps = {
  label?: string;
  title: string;
  description?: string;
  className?: string;
};

export function SectionHeader({ label, title, description, className }: SectionHeaderProps) {
  return (
    <div data-section-anchor className={`text-lift ${className ?? ""}`}>
      {label ? (
        <p data-section-label className="section-label">
          {label}
        </p>
      ) : null}
      <h2 className="font-[family-name:var(--font-instrument-serif)] text-3xl leading-tight text-white md:text-[2.35rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#dfe8d2]">{description}</p>
      ) : null}
    </div>
  );
}
