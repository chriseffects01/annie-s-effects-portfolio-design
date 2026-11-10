import { Dialog } from "@base-ui/react/dialog";
import type { PendingContactSubmission } from "@/features/contact/types";

type ContactConfirmationDialogProps = {
  open: boolean;
  pendingSubmission: PendingContactSubmission | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function ContactConfirmationDialog({
  open,
  pendingSubmission,
  onOpenChange,
  onConfirm,
}: ContactConfirmationDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-[3px]" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[101] w-[min(460px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[4px] border border-[var(--line)] bg-[var(--paper)] p-6 text-[var(--ink)] shadow-[0_24px_70px_rgba(0,0,0,0.24)] outline-none sm:p-7">
          <div className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--muted)]">
            ( Confirm message )
          </div>
          <Dialog.Title className="mt-[18px] mb-2 font-serif text-[31px] font-normal tracking-[-0.04em] sm:text-4xl">
            Ready to send?
          </Dialog.Title>
          <Dialog.Description className="m-0 text-[13px] leading-[1.65] text-[var(--muted)]">
            You&apos;re about to send this message to Annie. Please confirm
            before it&apos;s submitted.
          </Dialog.Description>
          {pendingSubmission && (
            <div className="mt-6 grid gap-3 border-y border-[var(--line)] py-4 text-xs leading-relaxed">
              <p className="m-0 grid gap-1 break-words">
                <span className="font-mono text-[9px] uppercase tracking-[0.04em] text-[var(--muted)]">
                  From
                </span>
                {pendingSubmission.name} · {pendingSubmission.email}
              </p>
              <p className="m-0 grid gap-1 break-words">
                <span className="font-mono text-[9px] uppercase tracking-[0.04em] text-[var(--muted)]">
                  Subject
                </span>
                {pendingSubmission.subject}
              </p>
            </div>
          )}
          <div className="mt-6 flex flex-col-reverse justify-end gap-2.5 sm:flex-row">
            <Dialog.Close className="min-h-11 border border-[var(--ink)] bg-transparent px-4 text-xs text-[var(--ink)] transition-colors hover:bg-[var(--warm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]">
              Cancel
            </Dialog.Close>
            <button
              className="min-h-11 border border-[var(--ink)] bg-[var(--ink)] px-4 text-xs text-[var(--paper)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] disabled:cursor-wait disabled:opacity-60"
              type="button"
              onClick={onConfirm}
              disabled={!pendingSubmission}
            >
              Confirm and Send
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
