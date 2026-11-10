import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./site-footer";

describe("SiteFooter on the contact page", () => {
  it("replaces the repeated contact call-to-action with useful navigation", () => {
    render(<SiteFooter contactPage />);

    expect(
      screen.getByRole("link", { name: "Back to selected work" }),
    ).toHaveAttribute("href", "/#work");
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/#work",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/#about",
    );
    expect(
      screen.queryByRole("link", { name: "Let’s talk" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Email|WhatsApp/ }),
    ).not.toBeInTheDocument();
  });
});
