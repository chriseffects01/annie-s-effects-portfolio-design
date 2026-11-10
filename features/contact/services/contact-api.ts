import type { ContactRequestPayload } from "@/features/contact/types";

function getErrorMessage(result: unknown) {
  if (typeof result === "object" && result !== null && "error" in result) {
    const error = result.error;
    if (
      typeof error === "object" &&
      error !== null &&
      "message" in error &&
      typeof error.message === "string"
    ) {
      return error.message;
    }
  }

  return "Your message could not be sent. Please try again or use one of the direct contact options below.";
}

export async function submitContact(
  payload: ContactRequestPayload,
): Promise<void> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getErrorMessage(result));
  }
}
