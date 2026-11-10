import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContactOptions } from "./contact-options";

vi.mock("@/lib/contact-config", () => ({
  ANNIE_EMAIL: "Onyinyeannie1@gmail.com",
  ANNIE_WHATSAPP_NUMBER: "+2348139690039",
}));

describe("ContactOptions", () => {
  it("renders the configured mailto and WhatsApp links", () => {
    render(<ContactOptions />);

    expect(
      screen.getByRole("link", { name: /Email.*Onyinyeannie1@gmail.com/ }),
    ).toHaveAttribute(
      "href",
      "mailto:Onyinyeannie1@gmail.com?subject=Project%20inquiry%20for%20Annie",
    );
    expect(
      screen.getByRole("link", { name: /WhatsApp.*Start a conversation/ }),
    ).toHaveAttribute(
      "href",
      expect.stringMatching(/^https:\/\/wa\.me\/2348139690039\?text=/),
    );
    expect(
      screen.getByRole("link", { name: /WhatsApp.*Start a conversation/ }),
    ).toHaveAttribute("target", "_blank");
    expect(
      screen.getByRole("link", { name: /WhatsApp.*Start a conversation/ }),
    ).toHaveAttribute("rel", "noopener noreferrer");
  });
});
