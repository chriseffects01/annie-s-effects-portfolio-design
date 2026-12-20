import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { portfolioBrandName } from "@/features/work/branding";
import type { WorkProject } from "@/features/work/types";

type WorkProjectPageProps = {
  project: WorkProject;
  backHref?: string;
  backLabel?: string;
};

function ProjectMedia({ project }: WorkProjectPageProps) {
  if (project.format === "video" && project.videoSrc) {
    return (
      <video
        className="h-full w-full object-contain"
        controls
        controlsList="nodownload"
        playsInline
        preload="metadata"
        poster={project.image}
        aria-label={`${project.title} campaign film`}
      >
        <source src={project.videoSrc} />
        Your browser does not support video playback.
      </video>
    );
  }

  const aspect =
    project.format === "video"
      ? "aspect-video"
      : project.orientation === "portrait"
        ? "aspect-[4/5]"
        : "aspect-[5/4]";

  return (
    <div className={`relative ${aspect} overflow-hidden bg-[var(--warm)]`}>
      <Image
        src={project.image}
        alt={project.imageAlt}
        fill
        priority
        sizes="(max-width: 768px) 90vw, 1100px"
        className={project.format === "video" ? "object-cover" : "object-contain"}
      />
      {project.format === "video" && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-black/75 to-transparent px-5 pb-5 pt-16 text-white sm:px-8 sm:pb-8">
          <span className="font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.1em]">
            Static film preview
          </span>
          <span className="text-sm text-white/80">
            Video file not available yet.
          </span>
        </div>
      )}
    </div>
  );
}

export function WorkProjectPage({
  project,
  backHref = "/work",
  backLabel,
}: WorkProjectPageProps) {
  return (
    <main className="portfolio">
      <SiteHeader contactHref="/contact#contact-form" />
      <article className="px-[5vw] pb-24 pt-10 sm:pb-32 sm:pt-14">
        <div className="mx-auto max-w-[1440px]">
          <Link
            href={backHref}
            aria-label={backLabel ?? `Back to ${portfolioBrandName} work`}
            className="inline-flex items-center gap-2 text-xs text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
          >
            <ArrowLeft size={15} strokeWidth={1.4} aria-hidden="true" />
            {backLabel ?? "All work"}
          </Link>

          <header className="mt-10 grid gap-6 border-t border-[var(--line)] pt-5 md:mt-14 md:grid-cols-[1fr_2fr] md:gap-8">
            <div className="font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
              <p>{project.type}</p>
              <p>{project.format === "video" ? "Film" : "Image"}</p>
            </div>
            <div className="max-w-4xl">
              <h1 className="mb-5 font-[family-name:var(--serif)] text-5xl font-normal leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-8xl">
                {project.title}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                {project.description}
              </p>
            </div>
          </header>

          <div className="mx-auto mt-10 max-w-[1120px] sm:mt-16">
            <ProjectMedia project={project} />
          </div>

          <div className="mx-auto mt-8 grid max-w-[1120px] gap-3 border-t border-[var(--line)] pt-4 text-xs sm:grid-cols-2 sm:text-sm">
            <span className="text-[var(--muted)]">Project</span>
            <span className="sm:text-right">{project.type}</span>
          </div>
        </div>
      </article>
      <SiteFooter contactHref="/contact#contact-form" />
    </main>
  );
}
