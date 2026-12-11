type SectionHeaderProps = {
  label?: string;
  title: string;
  description?: string;
  className?: string;
  /** "ink" sits on the sky/grass; "light" sits inside a dark card. */
  tone?: "ink" | "light";
};

export function SectionHeader({ label, title, description, className, tone = "ink" }: SectionHeaderProps) {
  const light = tone === "light";
  return (
    <div data-section-anchor className={`${light ? "tone-light" : "text-lift"} ${className ?? ""}`}>
      {label ? (
        <p data-section-label className="section-label">
          {label}
        </p>
      ) : null}
      <h2
        className={`font-[family-name:var(--font-instrument-serif)] text-3xl leading-tight md:text-[2.35rem] ${
          light ? "text-white" : "text-[#0b2530]"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-4 max-w-xl text-[15px] leading-relaxed ${
            light ? "text-[#c8d6b8]" : "font-medium text-[#12353d]"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
