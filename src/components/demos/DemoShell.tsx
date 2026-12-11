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
    <div className="min-h-screen px-6 pb-20 pt-28 md:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/#projects"
          className="mb-8 inline-flex items-center gap-2 text-lift text-sm font-medium text-[#0b2530] transition hover:text-black"
        >
          <ArrowLeft size={16} />
          Back to work
        </Link>

        <header className="text-lift mb-8 max-w-2xl border-b border-[#0b2530]/20 pb-8">
          <p className="section-label">Live preview</p>
          <h1 className="mt-2 font-[family-name:var(--font-instrument-serif)] text-3xl text-[#0b2530] md:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-[15px] font-medium leading-relaxed text-[#0f2f38]">{subtitle}</p>
          {note ? (
            <p className="mt-4 rounded-xl border border-white/15 bg-[#08262a]/75 px-4 py-3 text-sm text-[#dfe8d2] backdrop-blur-md">
              {note}
            </p>
          ) : null}
        </header>

        <div className="rounded-3xl border border-white/15 bg-[#08262a]/80 p-4 backdrop-blur-md md:p-6">{children}</div>
      </div>
    </div>
  );
}
