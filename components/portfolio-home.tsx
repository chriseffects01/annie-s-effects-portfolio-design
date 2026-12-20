import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import type { WorkProject } from "@/features/work/types";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function PortfolioHome({
  projects,
  hasError = false,
}: {
  projects: WorkProject[];
  hasError?: boolean;
}) {
  return (
    <main className="portfolio">
      <SiteHeader contactHref="/contact#contact-form" />

      <section className="hero" id="top">
        <div className="hero-kicker">
          <span className="eyebrow-dot" /> Independent creative studio · Nigeria
          / Worldwide
        </div>
        <h1>
          Stories with
          <br />
          <em>feeling.</em>
        </h1>
        <div className="hero-bottom">
          <p className="hero-intro">
            I&apos;m Annie — a content creator, social media manager and video
            editor helping thoughtful brands find their voice and make a lasting
            impression.
          </p>
          <a
            className="circle-link"
            href="#work"
            aria-label="Explore selected work"
          >
            <ArrowUpRight size={22} strokeWidth={1.3} />
          </a>
        </div>
        <div className="hero-image-wrap">
          <Image
            className="hero-image"
            src="/images/Hero_Image_Main.png"
            alt="Warm creative studio with a camera, photographs and sketchbook"
            width={1680}
            height={945}
            priority
            sizes="100vw"
          />
          <div className="hero-image-caption">
            <span>Selected frame</span>
            <span>01 / 04</span>
          </div>
        </div>
      </section>

      <section className="statement" id="about">
        <div className="section-label">( 01 — About )</div>
        <div className="statement-copy">
          <p>
            Good work starts with <em>curiosity.</em> I bring strategy, instinct
            and a little bit of magic to every story I tell.
          </p>
          <Link className="text-link" href="/about">
            More about Annie <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <section className="work-section" id="work">
        <div className="section-heading">
          <div className="section-label">( 02 — Selected work )</div>
          <p>A small selection of recent things made with good people.</p>
        </div>
        <div className="project-grid">
          {projects.slice(0, 4).map((project, index) => (
            <Link
              href={`/work/${project.slug}`}
              className={`project-card ${project.size}`}
              key={project.title}
            >
              <div className="project-image-wrap">
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  className="project-image"
                  width={1000}
                  height={1120}
                  unoptimized
                />
                <span className="project-number">0{index + 1}</span>
                {project.format === "video" && (
                  <span className="play-button" aria-hidden="true">
                    <Play size={14} fill="currentColor" />
                  </span>
                )}
              </div>
              <div className="project-meta">
                <h3>{project.title}</h3>
                <span>{project.type}</span>
              </div>
            </Link>
          ))}
        </div>
        {projects.length === 0 && (
          <p
            role={hasError ? "alert" : undefined}
            className="text-sm text-[var(--muted)]"
          >
            {hasError
              ? "Selected work is temporarily unavailable."
              : "New work is on its way."}
          </p>
        )}
        <Link
          href="/work"
          className="group mt-16 flex w-full items-center justify-between gap-6 border-y border-[var(--line)] py-6 transition-colors duration-300 hover:bg-[var(--warm)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] motion-reduce:transition-none sm:mt-20 sm:py-8"
        >
          <span>
            <span className="block font-[family-name:var(--serif)] text-2xl tracking-[-0.03em] sm:text-3xl">
              Explore All Work
            </span>
            <span className="mt-2 block max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              A closer look at the stories, visuals, and ideas brought to life.
            </span>
          </span>
          <span
            className="circle-link shrink-0 group-hover:text-[var(--paper)] group-hover:before:scale-100 group-focus-visible:text-[var(--paper)] group-focus-visible:before:scale-100"
            aria-hidden="true"
          >
            <ArrowRight
              size={20}
              strokeWidth={1.2}
              className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </span>
        </Link>
      </section>

      <section className="services-section">
        <div className="section-label">( 03 — What I do )</div>
        <div className="services-list">
          {[
            { title: "Content direction", href: "/about" },
            { title: "Social media", href: "/about" },
            { title: "Video & editing", href: "/work" },
            { title: "Creative partnerships", href: "/about" },
          ].map((service, index) => (
            <Link
              className="service-row group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
              href={service.href}
              key={service.title}
            >
              <span className="service-index">0{index + 1}</span>
              <h2>{service.title}</h2>
              <span
                className="circle-link shrink-0 group-hover:text-[var(--paper)] group-hover:before:scale-100 group-focus-visible:text-[var(--paper)] group-focus-visible:before:scale-100"
                aria-hidden="true"
              >
                <ArrowUpRight
                  size={18}
                  strokeWidth={1.2}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter contactHref="/contact#contact-form" />
    </main>
  );
}
