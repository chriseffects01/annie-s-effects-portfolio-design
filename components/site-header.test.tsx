import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "./theme-provider";
import { SiteHeader } from "./site-header";
import { usePathname } from "next/navigation";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

const mockUsePathname = vi.mocked(usePathname);

function renderHeader() {
  return render(
    <ThemeProvider>
      <SiteHeader contactHref="/contact#contact-form" />
    </ThemeProvider>,
  );
}

describe("SiteHeader navigation", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
  });

  it("links to the dedicated Work page from the homepage", () => {
    renderHeader();

    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "/contact#contact-form",
    );
  });

  it("marks Contact active and uses the short form anchor on the contact page", () => {
    mockUsePathname.mockReturnValue("/contact");
    renderHeader();

    const contactLink = screen.getByRole("link", { name: "Contact" });
    expect(contactLink).toHaveAttribute("href", "#contact-form");
    expect(contactLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
  });

  it("marks Work active on the Work page", () => {
    mockUsePathname.mockReturnValue("/work");
    renderHeader();

    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/work",
    );
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("marks About active and links to the About page", () => {
    mockUsePathname.mockReturnValue("/about");
    renderHeader();

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
