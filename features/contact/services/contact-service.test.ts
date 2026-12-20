import { describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/lib/api-client";
import { contactService } from "@/features/contact/services/contact-service";

vi.mock("@/lib/api-client", () => ({ apiRequest: vi.fn() }));

describe("contactService", () => {
  it("submits the contact fields and honeypot to the backend contact contract", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({ message: "Received" });
    await contactService.submit({
      name: "Alex", email: "alex@example.com", subject: "Hello", message: "A note", website: "",
    });
    expect(apiRequest).toHaveBeenCalledWith("contact", {
      method: "POST",
      body: JSON.stringify({ name: "Alex", email: "alex@example.com", subject: "Hello", message: "A note", website: "" }),
    });
  });
});
