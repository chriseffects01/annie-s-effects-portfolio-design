import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioHome } from "@/components/portfolio-home";
import { WorkPage } from "@/components/work-page";
import { WorkProjectPage } from "@/components/work-project-page";
import { ThemeProvider } from "@/components/theme-provider";
import { workProjects } from "@/features/work/projects";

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
    expect(
      Array.from(projectGrid?.querySelectorAll("a") ?? []).map((link) =>
        link.getAttribute("href"),
      ),
    ).toEqual(workProjects.map((project) => `/work/${project.slug}`));
    expect(projectGrid?.nextElementSibling).toBe(cta);
    expect(cta).toHaveAttribute("href", "/work");
    expect(cta.querySelector(".circle-link")).toBeInTheDocument();
  });

  it("routes homepage service links to About or Work with circular arrows", () => {
    renderWithTheme(<PortfolioHome />);

    for (const [title, href] of [
      ["Content direction", "/about"],
      ["Social media", "/about"],
      ["Video & editing", "/work"],
      ["Creative partnerships", "/about"],
    ]) {
      const link = screen.getByRole("link", { name: new RegExp(title) });
      expect(link).toHaveAttribute("href", href);
      expect(link.querySelector(".circle-link")).toBeInTheDocument();
    }
  });

  it("links every project and uses local previews in the gallery", () => {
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

    expect(screen.getByText("Video preview")).toBeInTheDocument();
    expect(
      screen.getAllByRole("img").every((image) =>
        image.getAttribute("src")?.startsWith("/work/"),
      ),
    ).toBe(true);

    const projectLinks = screen.getAllByRole("link", {
      name: /^View .+ project$/,
    });
    const slugs = projectLinks.map((link) =>
      link.getAttribute("href")?.replace("/work/", ""),
    );
    expect(slugs).toEqual([
      "kindred-objects",
      "paloma-house",
      "studio-no-8",
      "sonder-journal",
    ]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("shows a still-image placeholder instead of a fake video player", () => {
    const project = workProjects.find(
      (item) => item.format === "video",
    );
    if (!project || project.format !== "video") {
      throw new Error("Expected a video project");
    }

    const { container } = renderWithTheme(
      <WorkProjectPage project={project} />,
    );

    expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    expect(screen.getByText("Static film preview")).toBeInTheDocument();
    expect(screen.getByText("Video file not available yet.")).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
  });

  it("renders a responsive image for image project viewing pages", () => {
    const project = workProjects.find(
      (item) => item.format === "image",
    );
    if (!project || project.format !== "image") {
      throw new Error("Expected an image project");
    }

    renderWithTheme(<WorkProjectPage project={project} />);

    expect(
      screen.getByRole("img", { name: project.imageAlt }),
    ).toHaveAttribute("src", project.image);
    expect(screen.getByText(project.description)).toBeInTheDocument();
  });

  it("uses native video controls without a download control when a video source exists", () => {
    const project = workProjects.find(
      (item) => item.format === "video",
    );
    if (!project || project.format !== "video") {
      throw new Error("Expected a video project");
    }

    renderWithTheme(
      <WorkProjectPage project={{ ...project, videoSrc: "/work/studio-no-8.mp4" }} />,
    );

    expect(
      screen.getByLabelText(`${project.title} campaign film`),
    ).toHaveAttribute("controlsList", "nodownload");
  });
});
