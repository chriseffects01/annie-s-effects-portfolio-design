import { apiRequest } from "@/lib/api-client";
import type { ContactRequestPayload } from "@/features/contact/types";

export const contactService = {
  submit: (payload: ContactRequestPayload) =>
    apiRequest<{ message: string }>("contact", {
      method: "POST",
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        website: payload.website,
      }),
    }),
};
