import { getContactMessageStore } from "@/lib/contact-message-store";
import type { ContactMessage } from "@/lib/contact-message";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const singleLineControls = /[\u0000-\u001f\u007f]/g;
const messageControls = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

type ContactServiceResult =
  | { ok: true }
  | { ok: false; status: number; code: string; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, multiline = false): string | null {
  if (typeof value !== "string") return null;
  return value
    .normalize("NFC")
    .replace(multiline ? messageControls : singleLineControls, "")
    .replace(/\r\n?/g, "\n")
    .trim();
}

function invalidSubmission(): ContactServiceResult {
  return {
    ok: false,
    status: 400,
    code: "INVALID_SUBMISSION",
    message: "Please complete all fields with a valid email address.",
  };
}

export async function processContactSubmission(
  input: unknown,
): Promise<ContactServiceResult> {
  if (!isRecord(input)) return invalidSubmission();

  const honeypot = cleanText(input.website);
  if (honeypot === null && input.website !== undefined)
    return invalidSubmission();
  if (honeypot) {
    return {
      ok: false,
      status: 400,
      code: "SPAM_DETECTED",
      message: "This message could not be accepted.",
    };
  }

  const name = cleanText(input.name);
  const email = cleanText(input.email)?.toLowerCase() ?? null;
  const subject = cleanText(input.subject);
  const message = cleanText(input.message, true);

  if (
    !name ||
    name.length > 120 ||
    !email ||
    email.length > 254 ||
    !emailPattern.test(email) ||
    !subject ||
    subject.length > 200 ||
    !message ||
    message.length > 5000
  ) {
    return invalidSubmission();
  }

  const payload: ContactMessage = {
    name,
    email,
    subject,
    message,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  if (process.env.NODE_ENV === "development") {
    console.log(payload);
  }

  const store = getContactMessageStore();
  if (!store) {
    return {
      ok: false,
      status: 503,
      code: "PERSISTENCE_NOT_CONFIGURED",
      message:
        "Message storage is not configured yet. Please use one of the direct contact options below.",
    };
  }

  try {
    await store.save(payload);
    return { ok: true };
  } catch {
    console.error("Unable to save contact message.");
    return {
      ok: false,
      status: 500,
      code: "MESSAGE_SAVE_FAILED",
      message:
        "Your message could not be saved. Please try again or use one of the direct contact options below.",
    };
  }
}
