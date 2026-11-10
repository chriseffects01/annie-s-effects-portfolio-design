import type { ContactMessageStore } from "@/lib/contact-message";

// Connect this server-only seam to a durable repository before accepting submissions.
export function getContactMessageStore(): ContactMessageStore | null {
  return null;
}
