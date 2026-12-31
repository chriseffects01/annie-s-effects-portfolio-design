import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./site-footer";

describe("SiteFooter on the contact page", () => {
  it("renders the current year dynamically", () => {
    render(<SiteFooter />);

    expect(
      screen.getByText(`© ${new Date().getFullYear()} Annie Creates`),
    ).toBeInTheDocument();
  });

  it("keeps its existing default section number and supports page-specific sequences", () => {
    const { rerender } = render(<SiteFooter />);

    expect(screen.getByText("( 04 — Get in touch )")).toBeInTheDocument();

    rerender(<SiteFooter sectionNumber={7} />);

    expect(screen.getByText("( 07 — Get in touch )")).toBeInTheDocument();
  });

  it("replaces the repeated contact call-to-action with useful navigation", () => {
    render(<SiteFooter contactPage />);

    expect(
      screen.getByRole("link", { name: "Back to selected work" }),
    ).toHaveAttribute("href", "/work");
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(
      screen.queryByRole("link", { name: "Let’s talk" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Email|WhatsApp/ }),
    ).not.toBeInTheDocument();
  });

  it("offers a discreet Admin link to the private login route", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "Admin login" })).toHaveAttribute(
      "href",
      "/admin/login",
    );
    expect(screen.queryByRole("link", { name: /register|sign up/i })).not.toBeInTheDocument();
  });
});
