import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { ANNIE_EMAIL, ANNIE_WHATSAPP_NUMBER } from "@/lib/contact-config";
import {
  createEmailContactHref,
  createWhatsAppContactHref,
} from "@/lib/contact-links";

export function ContactOptions() {
  const emailHref = createEmailContactHref(ANNIE_EMAIL);
  const whatsappHref = createWhatsAppContactHref(ANNIE_WHATSAPP_NUMBER);

  return (
    <section className="grid grid-cols-1 gap-[30px] border-t border-[var(--line)] px-[5vw] py-[65px] pb-[90px] min-[701px]:grid-cols-[1fr_2fr] min-[701px]:py-[75px] min-[701px]:pb-[125px]">
      <div className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--muted)]">
        ( 02 — Prefer a direct line? )
      </div>
      <div className="mt-[38px] min-[701px]:mt-0">
        <h2 className="mb-7 font-serif text-[34px] font-normal tracking-[-0.04em] min-[701px]:text-[clamp(30px,4vw,48px)]">
          Or reach out directly.
        </h2>
        <div className="grid grid-cols-1 gap-[10px] min-[701px]:grid-cols-2 min-[701px]:gap-[14px]">
          <a
            className="flex min-h-[82px] min-w-0 items-center gap-3.5 border border-[var(--line)] p-3.5 text-[var(--ink)] transition-colors hover:border-[var(--muted)] hover:bg-[var(--warm)] min-[701px]:min-h-[100px] min-[701px]:p-[18px]"
            href={emailHref}
          >
            <Mail size={18} strokeWidth={1.5} aria-hidden="true" />
            <span className="grid min-w-0 gap-[5px]">
              <span className="font-serif text-[19px]">Email</span>
              <span className="break-all text-[11px] text-[var(--muted)]">
                {ANNIE_EMAIL}
              </span>
            </span>
            <ArrowUpRight
              className="ml-auto shrink-0"
              size={17}
              aria-hidden="true"
            />
          </a>
          {whatsappHref ? (
            <a
              className="flex min-h-[82px] min-w-0 items-center gap-3.5 border border-[var(--line)] p-3.5 text-[var(--ink)] transition-colors hover:border-[var(--muted)] hover:bg-[var(--warm)] min-[701px]:min-h-[100px] min-[701px]:p-[18px]"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
              <span className="grid min-w-0 gap-[5px]">
                <span className="font-serif text-[19px]">WhatsApp</span>
                <span className="text-[11px] text-[var(--muted)]">
                  Start a conversation
                </span>
              </span>
              <ArrowUpRight
                className="ml-auto shrink-0"
                size={17}
                aria-hidden="true"
              />
            </a>
          ) : (
            <div className="flex min-h-[82px] min-w-0 items-center gap-3.5 border border-[var(--line)] p-3.5 text-[var(--muted)] min-[701px]:min-h-[100px] min-[701px]:p-[18px]">
              <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
              <span className="grid min-w-0 gap-[5px]">
                <span className="font-serif text-[19px]">WhatsApp</span>
                <span className="text-[11px]">Contact details coming soon</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
