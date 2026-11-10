import { ArrowDown } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { ContactOptions } from "@/components/contact-options";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function ContactPage() {
  return (
    <main className="portfolio min-h-screen overflow-hidden bg-[var(--paper)] text-[var(--ink)] transition-colors duration-500">
      <SiteHeader />
      <section className="px-[5vw] pt-12 pb-20 min-[701px]:pt-[70px] min-[701px]:pb-[110px]">
        <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--muted)]">
          <span className="size-1.5 rounded-full bg-[#c47e68]" />
          For thoughtful brands and good people
        </div>
        <h1 className="mt-[72px] mb-[35px] font-serif text-[17vw] leading-[0.9] font-normal tracking-[-0.07em] min-[701px]:mt-[88px] min-[701px]:mb-[42px] min-[701px]:text-[clamp(58px,10.5vw,148px)]">
          Let&apos;s make
          <br />
          <em>something matter.</em>
        </h1>
        <div className="flex items-end justify-between">
          <p className="m-0 max-w-[78%] text-xs leading-[1.7] text-[var(--muted)] min-[701px]:max-w-[370px] min-[701px]:text-sm">
            Have a project in mind, or just want to say hello? I&apos;d love to
            hear what you&apos;re working on.
          </p>
          <a
            className="grid size-[52px] shrink-0 place-items-center rounded-full border border-[var(--line)] transition-[background,color] duration-300 hover:bg-[var(--ink)] hover:text-[var(--paper)]"
            href="#contact-form"
            aria-label="Go to the contact form"
          >
            <ArrowDown size={20} strokeWidth={1.3} />
          </a>
        </div>
      </section>
      <section
        className="grid grid-cols-1 gap-[30px] border-t border-[var(--line)] px-[5vw] py-[70px] min-[701px]:grid-cols-[1fr_2fr] min-[701px]:py-[90px] min-[701px]:pb-[150px]"
        id="contact-form"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--muted)]">
          ( 01 — Start a conversation )
        </div>
        <div className="mt-10 max-w-[760px] min-[701px]:mt-0">
          <h2 className="m-0 font-serif text-[40px] leading-[1.05] font-normal tracking-[-0.05em] min-[701px]:text-[clamp(36px,5vw,64px)]">
            Tell me a little about what you&apos;re dreaming up.
          </h2>
          <p className="mt-[22px] mb-0 text-xs leading-[1.65] text-[var(--muted)] min-[701px]:text-[13px]">
            Share a few details and I&apos;ll be in touch.
          </p>
          <ContactForm />
        </div>
      </section>
      <ContactOptions />
      <SiteFooter contactPage />
    </main>
  );
}
