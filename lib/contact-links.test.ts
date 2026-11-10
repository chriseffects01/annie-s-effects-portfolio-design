import { describe, expect, it } from "vitest";
import { ANNIE_EMAIL, ANNIE_WHATSAPP_NUMBER } from "./contact-config";
import {
  createEmailContactHref,
  createWhatsAppContactHref,
  WHATSAPP_CONTACT_MESSAGE,
} from "./contact-links";

describe("contact links", () => {
  it("creates a mailto URL for Annie with an encoded project subject", () => {
    expect(ANNIE_EMAIL).toBe("Onyinyeannie1@gmail.com");
    expect(createEmailContactHref(ANNIE_EMAIL)).toBe(
      "mailto:Onyinyeannie1@gmail.com?subject=Project%20inquiry%20for%20Annie",
    );
  });

  it("creates the specified WhatsApp URL and encodes the prefilled message", () => {
    expect(ANNIE_WHATSAPP_NUMBER).toBe("+2348139690039");
    const href = createWhatsAppContactHref(ANNIE_WHATSAPP_NUMBER);

    expect(href).toBe(
      `https://wa.me/2348139690039?text=${encodeURIComponent(WHATSAPP_CONTACT_MESSAGE)}`,
    );
    expect(createWhatsAppContactHref("+234 813 969 0039")).toBe(href);
    const url = new URL(href ?? "");
    expect(url.searchParams.get("text")).toBe(WHATSAPP_CONTACT_MESSAGE);
    expect(createWhatsAppContactHref("")).toBeNull();
    expect(createWhatsAppContactHref("YOUR_WHATSAPP_NUMBER")).toBeNull();
  });
});
