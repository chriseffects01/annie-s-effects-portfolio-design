import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { aboutContent } from "@/features/about/content";

/**
 * Presents the confirmed employment details as an editorial profile, not a
 * résumé timeline; the separate experience stat keeps the role easy to scan.
 */
export function AboutWorkExperience() {
  const experience = aboutContent.workExperience;

  return (
    <section
      className="px-[5vw] py-20 sm:py-28"
      aria-labelledby="about-work-experience-heading"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 grid gap-4 border-t border-[var(--line)] pt-4 sm:mb-14 md:grid-cols-[1fr_2fr] md:gap-8">
          <p className="m-0 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
            ( {experience.eyebrow} )
          </p>
          <h2
            className="m-0 font-[family-name:var(--serif)] text-4xl font-normal tracking-[-0.04em] sm:text-5xl"
            id="about-work-experience-heading"
          >
            Work Experience
          </h2>
        </div>

        <article className="grid overflow-hidden border border-[var(--line)] bg-[var(--warm)] md:grid-cols-[0.8fr_1.2fr]">
          {/* A dedicated column makes the supplied experience duration prominent without implying dates. */}
          <div className="flex flex-col justify-between gap-10 border-b border-[var(--line)] p-6 sm:p-8 md:border-r md:border-b-0 md:p-10">
            <p className="m-0 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
              Professional experience
            </p>
            <p className="m-0 flex items-baseline gap-3">
              <span className="font-[family-name:var(--serif)] text-7xl leading-none tracking-[-0.07em] sm:text-8xl">
                {experience.years}
              </span>
              <span className="max-w-24 font-[family-name:var(--mono)] text-[10px] uppercase leading-relaxed tracking-[0.08em] text-[var(--muted)]">
                years of experience
              </span>
            </p>
            <span className="w-fit border border-[var(--line)] px-3 py-1 font-[family-name:var(--mono)] text-[9px] uppercase tracking-[0.1em]">
              {experience.status}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-10 p-6 sm:p-8 md:p-10">
            <div>
              <p className="mb-4 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
                Current employer
              </p>
              <h3 className="mb-3 font-[family-name:var(--serif)] text-4xl font-normal leading-tight tracking-[-0.045em] sm:text-5xl">
                {experience.employer}
              </h3>
              <p className="m-0 max-w-lg text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                {experience.employerDescription}
              </p>
            </div>

            <div className="flex flex-col gap-6 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
                  Position
                </p>
                <p className="m-0 max-w-sm font-[family-name:var(--serif)] text-xl leading-snug sm:text-2xl">
                  {experience.position}
                </p>
              </div>
              {/* Reuse the established circular CTA; no employer website was supplied. */}
              <Link
                aria-label="Contact Annie about working together"
                className="circle-link shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
                href="/contact#contact-form"
              >
                <ArrowUpRight size={20} strokeWidth={1.2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
