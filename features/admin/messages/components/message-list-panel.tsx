import type {
  AdminContactMessage,
  ContactStatus,
} from "@/features/admin/services/admin-service";
import { formatMessageDate } from "@/features/admin/messages/components/message-date";

export type MessageFilter = "all" | ContactStatus;
type Pagination = { page: number; limit: number; total: number };
type Props = {
  filter: MessageFilter;
  items: AdminContactMessage[];
  pagination: Pagination;
  loading: boolean;
  error: string | null;
  selectedId: string | null;
  page: number;
  pageCount: number;
  onFilter: (filter: MessageFilter) => void;
  onSelect: (id: string) => void;
  onRetry: () => void;
  onPage: (page: number) => void;
};

const filters: Array<{ value: MessageFilter; label: string }> = [
  { value: "all", label: "All messages" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
  { value: "archived", label: "Archived" },
];

export function MessageListPanel({
  filter,
  items,
  pagination,
  loading,
  error,
  selectedId,
  page,
  pageCount,
  onFilter,
  onSelect,
  onRetry,
  onPage,
}: Props) {
  const emptyTitle = filter === "all" ? "No messages yet." : `No ${filter} messages.`;
  return (
    <section className="messages-list-panel" aria-label="Messages inbox">
      <div className="messages-filters" aria-label="Filter messages">
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={filter === value ? "is-active" : ""}
            aria-pressed={filter === value}
            onClick={() => onFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? (
        <div className="messages-state is-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={onRetry}>Try again</button>
        </div>
      ) : loading ? (
        <p className="messages-state" role="status">Loading messages…</p>
      ) : items.length === 0 ? (
        <div className="messages-state messages-empty">
          <h2>{emptyTitle}</h2>
          <p>{filter === "all" ? "New enquiries will appear here." : "Choose another filter to see more messages."}</p>
        </div>
      ) : (
        <div className="messages-list">
          {items.map((message) => (
            <button
              key={message.id}
              type="button"
              className={`messages-list-item${selectedId === message.id ? " is-selected" : ""}`}
              aria-label={`Open message: ${message.subject}`}
              aria-pressed={selectedId === message.id}
              onClick={() => onSelect(message.id)}
            >
              <span className="messages-item-heading">
                <span className="messages-sender">{message.name}</span>
                <span className={`messages-status is-${message.status}`}>{message.status}</span>
              </span>
              <span className="messages-item-email">{message.email}</span>
              <span className="messages-item-subject">{message.subject}</span>
              <span className="messages-item-preview">{message.message}</span>
              <time className="messages-item-date" dateTime={message.createdAt}>
                {formatMessageDate(message.createdAt)}
              </time>
            </button>
          ))}
        </div>
      )}
      {!error && pagination.total > 0 && (
        <nav className="messages-pagination" aria-label="Message pages">
          <span>{pagination.total} {pagination.total === 1 ? "message" : "messages"}</span>
          <div>
            <button type="button" disabled={loading || page <= 1} onClick={() => onPage(page - 1)}>
              Previous
            </button>
            <span>Page {page} of {pageCount}</span>
            <button type="button" disabled={loading || page >= pageCount} onClick={() => onPage(page + 1)}>
              Next
            </button>
          </div>
        </nav>
      )}
    </section>
  );
}
