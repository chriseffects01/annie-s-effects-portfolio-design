import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  Clapperboard,
  Film,
  Smartphone,
  Video,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { AboutWorkExperience } from "@/components/about-work-experience";
import { aboutContent } from "@/features/about/content";
import type { PublicFeaturedVideo } from "@/features/about/services/behind-scenes-video-service";

const serviceIcons = {
  camera: Camera,
  social: Smartphone,
  film: Film,
  video: Clapperboard,
} as const;

export function AboutPage({
  featuredVideo = null,
  featuredVideoUnavailable = false,
}: {
  featuredVideo?: PublicFeaturedVideo | null;
  featuredVideoUnavailable?: boolean;
}) {
  return (
    <main className="portfolio">
      <SiteHeader contactHref="/contact#contact-form" />

      {/* The unnumbered hero introduces Annie before the numbered biography sections. */}
      <section className="px-[5vw] pb-20 pt-14 sm:pb-28 sm:pt-20">
        <div className="mx-auto grid max-w-360 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="mb-7 font-[--mono] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
              ( {aboutContent.hero.eyebrow} )
            </p>
            <h1
              aria-label="Hello, I'm Annie."
              className="mb-5 font-[family-name:var(--serif)] text-6xl font-normal leading-[0.92] tracking-[-0.06em] sm:text-8xl lg:text-[clamp(5rem,9vw,9rem)]"
            >
              Hello, I&apos;m
              <br />
              <em>Annie.</em>
            </h1>
            <p className="mb-3 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.06em] text-[var(--muted)]">
              {aboutContent.hero.fullName}
            </p>
            <p className="mb-4 max-w-xl font-[family-name:var(--serif)] text-xl leading-snug sm:text-2xl">
              {aboutContent.hero.introduction}
            </p>
            <p className="max-w-lg text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {aboutContent.hero.detail}
            </p>
            <Link
              href="/work"
              className="text-link mt-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
            >
              Explore selected work
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <figure className="relative ml-auto w-full max-w-[510px]">
            <div className="relative aspect-[4/5] overflow-hidden bg-[var(--warm)]">
              <Image
                src="/images/Hero_image.jpg"
                alt="Annie in a blue outfit with braided hair"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-white">
                Annie · Creative practice
              </span>
            </div>
            <figcaption className="mt-3 flex justify-between gap-4 text-[10px] text-[var(--muted)]">
              <span>Content, considered</span>
              <span>Creative practice</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Keep the story as section 01, then give confirmed employment its own section 02. */}
      <section className="bg-[var(--warm)] px-[5vw] py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-[1fr_1.2fr] md:gap-16">
          <div>
            <p className="mb-5 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
              ( {aboutContent.story.eyebrow} )
            </p>
            <h2 className="max-w-xl font-[family-name:var(--serif)] text-4xl font-normal leading-[1.05] tracking-[-0.045em] sm:text-5xl">
              {aboutContent.story.heading}
            </h2>
          </div>
          <div className="space-y-5">
            {aboutContent.story.paragraphs.map((paragraph) => (
              <p
                className="m-0 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base"
                key={paragraph}
              >
                {paragraph}
              </p>
            ))}
            <figure className="m-0 max-w-[360px] pt-5">
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--paper)]">
                <Image
                  src="/images/About_image.jpg"
                  alt="Annie smiling in a light-blue patterned outfit"
                  fill
                  sizes="(max-width: 640px) 85vw, 360px"
                  className="object-cover"
                />
              </div>
            </figure>
          </div>
        </div>
      </section>

      <AboutWorkExperience />

      {/* The remaining numbered sections continue after Work Experience. */}
      <section className="px-[5vw] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10 flex flex-col justify-between gap-4 border-t border-[var(--line)] pt-4 sm:mb-14 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
                ( {aboutContent.servicesEyebrow} )
              </p>
              <h2 className="m-0 font-[family-name:var(--serif)] text-4xl font-normal tracking-[-0.04em] sm:text-5xl">
                Creative specialties
              </h2>
            </div>
            <p className="m-0 max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Content creation, videography and video editing are where Annie
              feels most at home—especially promotional films that bring a brand
              to life.
            </p>
          </div>
          <ul className="m-0 grid list-none gap-px bg-[var(--line)] p-0 sm:grid-cols-2">
            {aboutContent.services.map((service, index) => {
              const Icon = serviceIcons[service.icon];

              return (
                <li
                  className="group bg-[var(--paper)] p-6 sm:min-h-52 sm:p-8 cursor-pointer"
                  key={service.title}
                >
                  <div className="mb-8 flex items-center justify-between">
                    <span className="font-[family-name:var(--mono)] text-[10px] text-[var(--muted)]">
                      0{index + 1}
                    </span>
                    <Icon
                      size={20}
                      strokeWidth={1.3}
                      className="about-service-icon text-[var(--muted)] transition-[filter] duration-300 group-hover:brightness-125 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mb-2 font-[family-name:var(--serif)] text-2xl font-normal tracking-[-0.03em]">
                    {service.title}
                  </h3>
                  <p className="m-0 max-w-md text-sm leading-relaxed text-[var(--muted)]">
                    {service.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Collaboration values remain separate from the services list above. */}
      <section className="bg-[var(--warm)] px-[5vw] py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-[1fr_2fr] md:gap-12">
          <p className="m-0 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
            ( {aboutContent.collaboration.eyebrow} )
          </p>
          <div>
            <h2 className="mb-5 max-w-2xl font-[family-name:var(--serif)] text-4xl font-normal leading-tight tracking-[-0.04em] sm:text-5xl">
              {aboutContent.collaboration.heading}
            </h2>
            <p className="mb-8 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {aboutContent.collaboration.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {aboutContent.collaboration.partners.map((partner) => (
                <span
                  className="rounded-full border border-[var(--line)] px-4 py-2 text-xs transition-colors duration-200 hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]"
                  key={partner}
                >
                  {partner}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.06em] text-[var(--muted)]">
              {aboutContent.collaboration.values.map((value) => (
                <span key={value}>{value}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-[5vw] py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 md:grid-cols-[1.2fr_0.8fr] md:gap-16">
          <div
            className="relative flex aspect-video flex-col items-center justify-center overflow-hidden border border-[var(--line)] bg-[var(--warm)] px-6 text-center"
            role={featuredVideo ? undefined : "group"}
            aria-label={featuredVideo ? undefined : "Behind-the-scenes video placeholder"}
          >
            {featuredVideo ? (
              <video
                className="h-full w-full object-contain"
                controls
                controlsList="nodownload"
                playsInline
                preload="metadata"
                aria-label="Behind-the-scenes featured video"
              >
                <source src={featuredVideo.secureUrl} />
                Your browser does not support video playback.
              </video>
            ) : (
              <>
                <span className="absolute -left-12 -top-20 size-64 rounded-full border border-[var(--line)]" />
                <span className="absolute -right-20 -bottom-36 size-80 rounded-full border border-[var(--line)]" />
                <Video
                  size={32}
                  strokeWidth={1.2}
                  className="mb-5 text-[var(--muted)]"
                  aria-hidden="true"
                />
                <span className="mb-2 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.12em]">
                  {aboutContent.behindTheScenes.placeholderLabel}
                </span>
                <span
                  className="border border-[var(--line)] px-3 py-1 font-[family-name:var(--mono)] text-[9px] tracking-[0.1em] text-[var(--muted)]"
                  role={featuredVideoUnavailable ? "status" : undefined}
                >
                  {featuredVideoUnavailable
                    ? "Video temporarily unavailable."
                    : aboutContent.behindTheScenes.status}
                </span>
              </>
            )}
          </div>
          <div>
            <p className="mb-4 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
              ( {aboutContent.behindTheScenes.eyebrow} )
            </p>
            <h2 className="mb-5 font-[family-name:var(--serif)] text-4xl font-normal leading-tight tracking-[-0.04em] sm:text-5xl">
              {aboutContent.behindTheScenes.heading}
            </h2>
            <p className="m-0 max-w-lg text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {aboutContent.behindTheScenes.description}
            </p>
          </div>
        </div>
      </section>

      {/* The philosophy closes the editorial narrative before the shared footer. */}
      <section className="bg-[var(--warm)] px-[5vw] py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-[1fr_2fr] md:gap-12">
          <p className="m-0 font-[family-name:var(--mono)] text-[10px] uppercase tracking-[0.08em] text-[var(--muted)]">
            ( {aboutContent.philosophy.eyebrow} )
          </p>
          <div>
            <h2 className="mb-5 font-[family-name:var(--serif)] text-4xl font-normal tracking-[-0.04em] sm:text-5xl">
              {aboutContent.philosophy.heading}
            </h2>
            <p className="mb-10 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {aboutContent.philosophy.description}
            </p>
            <blockquote className="m-0 max-w-4xl border-l border-[var(--ink)] pl-6 font-[family-name:var(--serif)] text-3xl leading-tight tracking-[-0.04em] sm:pl-10 sm:text-5xl">
              <p className="m-0">“{aboutContent.philosophy.quote}”</p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* About has six numbered sections, so its shared contact footer continues at 07. */}
      <SiteFooter contactHref="/contact#contact-form" sectionNumber={7} />
    </main>
  );
}
