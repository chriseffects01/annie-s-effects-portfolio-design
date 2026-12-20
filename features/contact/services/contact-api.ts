import type { ContactRequestPayload } from "@/features/contact/types";
import { contactService } from "@/features/contact/services/contact-service";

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
  try {
    await contactService.submit(payload);
  } catch (error) {
    if (error instanceof Error && "status" in error) throw error;
    throw new Error(getErrorMessage(error));
  }
}
