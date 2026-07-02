import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type DemoShellProps = {
  title: string;
  subtitle: string;
  note?: string;
  children: React.ReactNode;
};

export function DemoShell({ title, subtitle, note, children }: DemoShellProps) {
  return (
    <div className="min-h-screen px-6 py-20 md:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/#projects"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#64748b] transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to work
        </Link>

        <header className="mb-8 max-w-2xl border-b border-white/[0.06] pb-8">
          <p className="section-label">Live preview</p>
          <h1 className="mt-2 font-[family-name:var(--font-instrument-serif)] text-3xl text-white md:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#94a3b8]">{subtitle}</p>
          {note ? (
            <p className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-sm text-[#64748b]">
              {note}
            </p>
          ) : null}
        </header>

        {children}
      </div>
    </div>
  );
}
