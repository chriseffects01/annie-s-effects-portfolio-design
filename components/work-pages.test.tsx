import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioHome } from "@/components/portfolio-home";
import { WorkPage } from "@/components/work-page";
import { ThemeProvider } from "@/components/theme-provider";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

const mockUsePathname = vi.mocked(usePathname);

function renderWithTheme(component: React.ReactNode) {
  return render(<ThemeProvider>{component}</ThemeProvider>);
}

describe("work pages", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
  });

  it("places the Explore All Work lane immediately after the four homepage cards", () => {
    const { container } = renderWithTheme(<PortfolioHome />);
    const projectGrid = container.querySelector(".project-grid");
    const cta = screen.getByRole("link", {
      name: /Explore All Work.*A closer look at the stories, visuals, and ideas brought to life/i,
    });

    expect(projectGrid?.children).toHaveLength(4);
    expect(projectGrid?.nextElementSibling).toBe(cta);
    expect(cta).toHaveAttribute("href", "/work");
  });

  it("shows the shared projects with local image and non-playable video previews", () => {
    mockUsePathname.mockReturnValue("/work");
    renderWithTheme(<WorkPage />);

    for (const title of [
      "Kindred Objects",
      "Paloma House",
      "Studio No. 8",
      "Sonder Journal",
    ]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }

    expect(screen.getByText("VIDEO PREVIEW")).toBeInTheDocument();
    expect(screen.getByText("Not playable")).toHaveClass("sr-only");
    expect(
      screen.getAllByRole("img").every((image) =>
        image.getAttribute("src")?.startsWith("/work/"),
      ),
    ).toBe(true);
  });
});
