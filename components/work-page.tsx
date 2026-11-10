import Image from "next/image";
import { Play } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { workProjects } from "@/features/work/projects";

export function WorkPage() {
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
            {workProjects.map((project, index) => (
              <article
                className={`group ${project.size}`}
                key={project.title}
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
                  {project.format === "video" && (
                    <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-white/70 bg-black/15 px-3 py-2 text-[10px] text-white backdrop-blur-sm">
                      <Play size={11} fill="currentColor" aria-hidden="true" />
                      <span>VIDEO PREVIEW</span>
                      <span className="sr-only">Not playable</span>
                    </span>
                  )}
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
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter contactHref="/contact#contact-form" />
    </main>
  );
}
