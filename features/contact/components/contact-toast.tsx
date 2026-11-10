import { AlertCircle, CheckCircle2, X } from "lucide-react";
import type { ContactToastState } from "@/features/contact/types";

type ContactToastProps = ContactToastState & {
  onDismiss: () => void;
};

export function ContactToast({ kind, message, onDismiss }: ContactToastProps) {
  const isError = kind === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      className="fixed right-4 bottom-4 z-[110] flex w-[min(440px,calc(100vw-32px))] items-start gap-[13px] rounded-[4px] border border-[var(--line)] bg-[var(--paper)] px-4 py-[17px] text-[var(--ink)] shadow-[0_14px_40px_rgba(0,0,0,0.16)] animate-in fade-in slide-in-from-bottom-2 duration-200 min-[701px]:right-[5vw] min-[701px]:bottom-6 motion-reduce:animate-none"
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      aria-atomic="true"
    >
      <Icon
        className={`mt-px shrink-0 ${isError ? "text-[var(--danger)]" : "text-[var(--muted)]"}`}
        size={19}
        strokeWidth={1.6}
        aria-hidden="true"
      />
      <p className="m-0 flex-1 text-xs leading-relaxed">{message}</p>
      <button
        type="button"
        className="-mt-1.5 -mr-1.5 grid size-8 shrink-0 place-items-center rounded-full text-inherit transition-colors hover:bg-[var(--warm)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
