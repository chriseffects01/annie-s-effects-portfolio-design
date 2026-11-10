"use client";

import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { ContactConfirmationDialog } from "@/features/contact/components/contact-confirmation-dialog";
import { ContactToast } from "@/features/contact/components/contact-toast";
import { useContactForm } from "@/features/contact/hooks/use-contact-form";

const fieldClassName =
  "w-full border-0 border-b border-[var(--line)] bg-transparent px-0 py-3 text-sm text-[var(--ink)] outline-none transition-[border-color,box-shadow] placeholder:text-[var(--muted)] placeholder:opacity-80 focus:border-[var(--ink)] focus:shadow-[0_1px_0_var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]";
const labelClassName =
  "font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--muted)]";

export function ContactForm() {
  const {
    confirmAndSend,
    formRef,
    handleConfirmationChange,
    handleSubmit,
    isConfirmationOpen,
    isSubmitting,
    pendingSubmission,
    setToast,
    toast,
  } = useContactForm();

  return (
    <>
      <form
        className="mt-[34px] grid gap-6 min-[701px]:mt-[42px]"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        ref={formRef}
      >
        <div className="grid grid-cols-1 gap-x-[22px] gap-y-[23px] min-[701px]:grid-cols-2 min-[701px]:gap-y-[26px]">
          <div className="grid content-start gap-[9px]">
            <label className={labelClassName} htmlFor="contact-name">
              Full name{" "}
              <span className="text-[#b3634e]" aria-hidden="true">
                *
              </span>
            </label>
            <input
              className={fieldClassName}
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={120}
              required
              placeholder="Your name"
            />
          </div>
          <div className="grid content-start gap-[9px]">
            <label className={labelClassName} htmlFor="contact-email">
              Email address{" "}
              <span className="text-[#b3634e]" aria-hidden="true">
                *
              </span>
            </label>
            <input
              className={fieldClassName}
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              placeholder="you@example.com"
            />
          </div>
          <div className="col-span-full grid content-start gap-[9px]">
            <label className={labelClassName} htmlFor="contact-subject">
              Subject{" "}
              <span className="text-[#b3634e]" aria-hidden="true">
                *
              </span>
            </label>
            <input
              className={fieldClassName}
              id="contact-subject"
              name="subject"
              type="text"
              maxLength={200}
              required
              placeholder="What would you like to work on?"
            />
          </div>
          <div className="col-span-full grid content-start gap-[9px]">
            <label className={labelClassName} htmlFor="contact-message">
              Message{" "}
              <span className="text-[#b3634e]" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              className={`${fieldClassName} min-h-36 resize-y`}
              id="contact-message"
              name="message"
              rows={6}
              maxLength={5000}
              required
              placeholder="A little about your project, timeline, or ideas..."
            />
          </div>
        </div>
        <div
          className="absolute -left-[10000px] size-px overflow-hidden"
          aria-hidden="true"
        >
          <label htmlFor="contact-website">Leave this field empty</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3.5 min-[701px]:gap-[22px]">
          <button
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-3 border border-[var(--ink)] bg-[var(--ink)] px-5 text-xs text-[var(--paper)] transition-[background-color,color,opacity] hover:bg-transparent hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--ink)] disabled:cursor-wait disabled:opacity-65 min-[701px]:min-h-12 min-[701px]:w-auto"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                Sending{" "}
                <LoaderCircle
                  size={16}
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              </>
            ) : (
              <>
                Send Message <ArrowUpRight size={16} aria-hidden="true" />
              </>
            )}
          </button>
          <span className="text-[11px] text-[var(--muted)]">
            * Required fields
          </span>
        </div>
      </form>
      <ContactConfirmationDialog
        open={isConfirmationOpen}
        pendingSubmission={pendingSubmission}
        onOpenChange={handleConfirmationChange}
        onConfirm={confirmAndSend}
      />
      {toast && <ContactToast {...toast} onDismiss={() => setToast(null)} />}
    </>
  );
}
