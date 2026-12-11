import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { projects } from "@/lib/projects";

type DemoShellProps = {
  title: string;
  subtitle: string;
  note?: string;
  children: React.ReactNode;
};

export function DemoShell({ title, subtitle, note, children }: DemoShellProps) {
  const index = projects.findIndex((p) => p.name.startsWith(title) || title.startsWith(p.name));
  const project = index >= 0 ? projects[index] : undefined;
  const prev = index >= 0 ? projects[(index - 1 + projects.length) % projects.length] : undefined;
  const next = index >= 0 ? projects[(index + 1) % projects.length] : undefined;

  return (
    <div className="min-h-screen px-6 pb-24 pt-28 md:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/#projects"
          className="text-lift mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#0b2530] transition hover:text-black"
        >
          <ArrowLeft size={16} />
          Back to work
        </Link>

        <header className="text-lift mb-8 max-w-2xl">
          <p className="section-label">
            Live preview{project ? ` · ${project.category}` : ""}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-instrument-serif)] text-3xl text-[#0b2530] md:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-[15px] font-medium leading-relaxed text-[#0f2f38]">{subtitle}</p>
        </header>

        {note ? (
          <p className="mb-5 max-w-2xl rounded-xl border border-white/15 bg-[#08262a]/75 px-4 py-3 text-sm leading-relaxed text-[#dfe8d2] backdrop-blur-md">
            {note}
          </p>
        ) : null}

        {/* App window */}
        <div
          data-demo-frame
          className="overflow-hidden rounded-2xl border border-white/20 bg-[#08262a]/80 shadow-[0_30px_60px_-30px_rgba(4,24,28,0.7)] backdrop-blur-md"
        >
          <div className="flex items-center gap-2 border-b border-white/10 bg-black/20 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b5e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffc94a]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#5bd66b]" />
            <span className="mx-auto truncate pr-12 text-xs text-[#a9bb98]">{title}</span>
          </div>
          <div className="p-4 md:p-6">{children}</div>
        </div>

        {project ? (
          <section className="mt-8 grid gap-5 md:grid-cols-[1.4fr_1fr]">
            <div className="card-surface p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-[#a9bb98]">About this project</p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#c8d6b8]">{project.story}</p>
              <ul className="mt-4 space-y-1.5">
                {project.details.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-[#a9bb98]">
                    <span className="text-[#d9f27a]">·</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-surface flex flex-col p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-[#a9bb98]">Built with</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span key={tech} className="rounded-md bg-white/[0.07] px-2.5 py-1 text-xs text-[#dfe8d2]">
                    {tech}
                  </span>
                ))}
              </div>
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary mt-auto self-start text-sm"
                  style={{ marginTop: "1.5rem" }}
                >
                  <GitHubIcon size={15} />
                  View source
                </a>
              ) : null}
            </div>
          </section>
        ) : null}

        {prev && next && prev.demoUrl && next.demoUrl ? (
          <nav className="mt-5 grid gap-5 sm:grid-cols-2" aria-label="Other demos">
            <Link href={prev.demoUrl} className="card-surface group flex items-center gap-4 p-5">
              <ArrowLeft size={18} className="shrink-0 text-[#a9bb98] transition group-hover:-translate-x-1 group-hover:text-[#d9f27a]" />
              <span>
                <span className="block text-xs text-[#a9bb98]">Previous</span>
                <span className="block text-sm font-medium text-white">{prev.name}</span>
              </span>
            </Link>
            <Link href={next.demoUrl} className="card-surface group flex items-center justify-end gap-4 p-5 text-right">
              <span>
                <span className="block text-xs text-[#a9bb98]">Next</span>
                <span className="block text-sm font-medium text-white">{next.name}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-[#a9bb98] transition group-hover:translate-x-1 group-hover:text-[#d9f27a]" />
            </Link>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
