import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AboutPage } from "@/components/about-page";
import { ThemeProvider } from "@/components/theme-provider";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

const mockUsePathname = vi.mocked(usePathname);

describe("About page", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/about");
  });

  it("introduces Annie, her services, story and creative philosophy", () => {
    render(
      <ThemeProvider>
        <AboutPage />
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Hello, I'm Annie." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Onyinyechukwu Uzoamaka Ajulu"),
    ).toBeInTheDocument();
    expect(screen.getByText("Social media management")).toBeInTheDocument();
    expect(
      screen.getByText(
        /Progress over perfection\. Stay curious, keep learning and never stop growing\./,
      ),
    ).toBeInTheDocument();
    for (const partner of ["Brands", "Entrepreneurs", "Creative teams"]) {
      expect(screen.getByText(partner)).toHaveClass(
        "hover:bg-[var(--ink)]",
        "hover:text-[var(--paper)]",
      );
    }
    expect(
      screen.getAllByRole("heading", { name: /Have a story/ }),
    ).toHaveLength(1);
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("places the confirmed work experience second and continues section numbering", () => {
    render(
      <ThemeProvider>
        <AboutPage />
      </ThemeProvider>,
    );

    // The shared footer adds one final level-two heading outside the About sections.
    const aboutSectionHeadings = screen
      .getAllByRole("heading", { level: 2 })
      .slice(0, 6);
    expect(aboutSectionHeadings.map((heading) => heading.textContent)).toEqual([
      "A story can start with a simple idea.",
      "Work Experience",
      "Creative specialties",
      "Better ideas happen together.",
      "A little more of the process.",
      "Stay curious.",
    ]);
    for (const sectionLabel of [
      "( 01 — The story )",
      "( 02 — Work Experience )",
      "( 03 — What I do )",
      "( 04 — Good company )",
      "( 05 — Behind the scenes )",
      "( 06 — The point of view )",
      "( 07 — Get in touch )",
    ]) {
      expect(screen.getByText(sectionLabel)).toBeInTheDocument();
    }
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("years of experience")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bliss Bambino" })).toBeInTheDocument();
    expect(
      screen.getByText("A multi-brand kids' store located in Abuja, Nigeria."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Social Media Manager & Content Creator"),
    ).toBeInTheDocument();
    expect(screen.getByText("Current role")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Contact Annie about working together",
      }),
    ).toHaveAttribute("href", "/contact#contact-form");
  });

  it("keeps Section 03 service cards non-clickable and brightens their icons", () => {
    render(
      <ThemeProvider>
        <AboutPage />
      </ThemeProvider>,
    );

    const serviceTitles = [
      "Content creation",
      "Social media management",
      "Video editing",
      "Videography",
    ];
    const section = screen
      .getByRole("heading", { name: "Creative specialties" })
      .closest("section");

    expect(section?.querySelectorAll("li")).toHaveLength(serviceTitles.length);
    expect(section?.querySelectorAll("a")).toHaveLength(0);

    for (const title of serviceTitles) {
      const card = screen.getByRole("heading", { name: title }).closest("li");

      expect(card).toHaveClass("group");
      expect(card?.querySelector(".about-service-icon")).toHaveClass(
        "group-hover:brightness-125",
      );
      expect(card?.querySelector("a")).toBeNull();
    }
  });

  it("shows a clear behind-the-scenes placeholder and uses the footer contact link", () => {
    const { container } = render(
      <ThemeProvider>
        <AboutPage />
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("group", {
        name: "Behind-the-scenes video placeholder",
      }),
    ).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();

    const contactLink = screen.getByRole("link", { name: "Let's talk" });
    expect(contactLink).toHaveAttribute("href", "/contact#contact-form");
    expect(
      screen.getAllByRole("heading", { name: /Have a story/ }),
    ).toHaveLength(1);
  });
});
