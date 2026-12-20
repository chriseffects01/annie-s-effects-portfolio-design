import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { WorkProject } from "@/features/work/types";

type WorkPageProps = { projects: WorkProject[]; hasError?: boolean };

export function WorkPage({ projects, hasError = false }: WorkPageProps) {
  return (
    <main className="portfolio">
      <SiteHeader contactHref="/contact#contact-form" />
      <section className="px-[5vw] pb-24 pt-16 sm:pb-32 sm:pt-24 lg:pb-40">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-16 grid gap-8 border-t border-[var(--line)] pt-4 sm:mb-24 md:grid-cols-[1fr_2fr] md:gap-8">
            <p className="font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
              ( A selection of work )
            </p>
            <div className="max-w-4xl">
              <h1 className="mb-6 font-[family-name:var(--serif)] text-5xl font-normal leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-8xl">
                Stories, shaped
                <br />
                <em>with feeling.</em>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                Every project is an opportunity to tell a story, shape a
                perspective, and create something worth remembering. Here are a
                few collaborations brought to life through content, direction,
                and moving image.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-[3.2%] gap-y-14 md:grid-cols-12 md:gap-y-20">
            {projects.map((project, index) => (
              <article
                className={project.size}
                key={project.title}
              >
                <Link
                  href={`/work/${project.slug}`}
                  aria-label={`View ${project.title} project`}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--warm)] sm:aspect-[1.2/1]">
                    <Image
                      src={project.image}
                      alt={project.imageAlt}
                      fill
                      sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 55vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
                    />
                    <span className="absolute left-4 top-4 font-[family-name:var(--mono)] text-[10px] text-white">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="border-b border-[var(--line)] py-4">
                    <div className="mb-2 flex items-baseline justify-between gap-4">
                      <h2 className="font-[family-name:var(--serif)] text-xl font-normal sm:text-2xl">
                        {project.title}
                      </h2>
                      <span className="shrink-0 text-right text-[10px] text-[var(--muted)] sm:text-xs">
                        {project.type}
                      </span>
                    </div>
                    <p className="m-0 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
                      {project.description}
                    </p>
                    {project.format === "video" && (
                      <span className="mt-4 inline-flex items-center gap-2 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
                        Video preview
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                </Link>
              </article>
            ))}
          </div>
          {projects.length === 0 && (
            <p role={hasError ? "alert" : undefined} className="py-16 text-sm text-[var(--muted)]">
              {hasError ? "Selected work is temporarily unavailable. Please try again shortly." : "New work is on its way."}
            </p>
          )}
        </div>
      </section>
      <SiteFooter contactHref="/contact#contact-form" />
    </main>
  );
}
