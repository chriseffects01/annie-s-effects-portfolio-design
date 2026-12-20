import type {
  AdminContactMessage,
  ContactStatus,
} from "@/features/admin/services/admin-service";
import { formatMessageDate } from "@/features/admin/messages/components/message-date";

type Props = {
  message: AdminContactMessage | null;
  loading: boolean;
  error: string | null;
  pendingStatus: ContactStatus | null;
  feedback: string | null;
  onBack: () => void;
  onRetry: () => void;
  onUpdateStatus: (status: ContactStatus) => void;
};

export function MessageDetailPanel({
  message,
  loading,
  error,
  pendingStatus,
  feedback,
  onBack,
  onRetry,
  onUpdateStatus,
}: Props) {
  return (
    <section className="messages-detail-panel" aria-label="Message details" aria-live="polite">
      <button className="messages-back" type="button" onClick={onBack}>← Back to messages</button>
      {loading ? (
        <p className="messages-detail-state" role="status">Loading message…</p>
      ) : error ? (
        <div className="messages-detail-state is-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={onRetry}>Try again</button>
        </div>
      ) : message ? (
        <article className="messages-detail">
          <div className="messages-detail-heading">
            <p className="admin-eyebrow">Incoming enquiry</p>
            <span className={`messages-status is-${message.status}`}>{message.status}</span>
          </div>
          <h2>{message.subject}</h2>
          <dl className="messages-sender-details">
            <div><dt>From</dt><dd>{message.name}</dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${message.email}`}>{message.email}</a></dd></div>
            <div><dt>Received</dt><dd><time dateTime={message.createdAt}>{formatMessageDate(message.createdAt)}</time></dd></div>
            <div><dt>Last updated</dt><dd><time dateTime={message.updatedAt}>{formatMessageDate(message.updatedAt)}</time></dd></div>
          </dl>
          <div className="messages-body">{message.message}</div>
          <div className="messages-actions" aria-label="Message actions">
            {message.status !== "read" && (
              <button type="button" disabled={Boolean(pendingStatus)} onClick={() => onUpdateStatus("read")}>
                {pendingStatus === "read" ? "Updating…" : "Mark as read"}
              </button>
            )}
            {message.status !== "unread" && (
              <button type="button" disabled={Boolean(pendingStatus)} onClick={() => onUpdateStatus("unread")}>
                {pendingStatus === "unread" ? "Updating…" : "Mark as unread"}
              </button>
            )}
            {message.status !== "archived" && (
              <button type="button" disabled={Boolean(pendingStatus)} onClick={() => onUpdateStatus("archived")}>
                {pendingStatus === "archived" ? "Archiving…" : "Archive"}
              </button>
            )}
          </div>
          {pendingStatus && <p className="messages-feedback" role="status">Updating message…</p>}
          {feedback && <p className="messages-feedback" role="status">{feedback}</p>}
        </article>
      ) : (
        <div className="messages-detail-empty">
          <p className="admin-eyebrow">Reading pane</p>
          <h2>Select a message</h2>
          <p>Choose an enquiry from your inbox to read and manage it.</p>
        </div>
      )}
    </section>
  );
}
