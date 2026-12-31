import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioHome } from "@/components/portfolio-home";
import { WorkPage } from "@/components/work-page";
import { WorkProjectPage } from "@/components/work-project-page";
import { ThemeProvider } from "@/components/theme-provider";
import type { WorkProject } from "@/features/work/types";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

const mockUsePathname = vi.mocked(usePathname);

const projects: WorkProject[] = [
  { id: "1", slug: "kindred-objects", title: "Kindred Objects", type: "Brand story · 2024", description: "A considered story.", image: "/work/kindred-objects.svg", imageAlt: "Ceramic vessels", size: "md:col-span-7", format: "image", orientation: "landscape" },
  { id: "2", slug: "paloma-house", title: "Paloma House", type: "Social direction · 2024", description: "A warm direction.", image: "/work/paloma-house.svg", imageAlt: "Sunlit interior", size: "md:col-span-5", format: "image", orientation: "portrait" },
  { id: "3", slug: "studio-no-8", title: "Studio No. 8", type: "Campaign film · 2023", description: "A campaign film.", image: "/work/studio-no-8.svg", imageAlt: "Campaign still", size: "md:col-span-5", format: "video", orientation: "landscape" },
  { id: "4", slug: "sonder-journal", title: "Sonder Journal", type: "Editorial · 2023", description: "An editorial story.", image: "/work/sonder-journal.svg", imageAlt: "Open journal", size: "md:col-span-7", format: "image", orientation: "landscape" },
];

function renderWithTheme(component: React.ReactNode) {
  return render(<ThemeProvider>{component}</ThemeProvider>);
}

describe("work pages", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
  });

  it("shows three homepage cards and preserves the Explore All Work link", () => {
    const { container } = renderWithTheme(<PortfolioHome projects={projects} />);
    const projectGrid = container.querySelector(".project-grid");
    const cta = screen.getByRole("link", {
      name: /Explore All Work.*A closer look at the stories, visuals, and ideas brought to life/i,
    });

    expect(projectGrid?.children).toHaveLength(3);
    expect(
      Array.from(projectGrid?.querySelectorAll("a") ?? []).map((link) =>
        link.getAttribute("href"),
      ),
    ).toEqual(projects.slice(0, 3).map((project) => `/work/${project.slug}`));
    expect(projectGrid?.nextElementSibling).toBe(cta);
    expect(cta).toHaveAttribute("href", "/work");
    expect(cta.querySelector(".circle-link")).toBeInTheDocument();
  });

  it("shows a play indicator for video projects wherever they appear in the featured grid", () => {
    const videoFirst = [projects[2]!, projects[0]!, projects[1]!];
    const { container } = renderWithTheme(
      <PortfolioHome projects={videoFirst} />,
    );
    const cards = Array.from(container.querySelectorAll(".project-grid > a"));

    expect(cards[0]?.querySelector(".play-button")).toBeInTheDocument();
    expect(cards[1]?.querySelector(".play-button")).toBeNull();
    expect(cards[2]?.querySelector(".play-button")).toBeNull();
    expect(cards[0]).toHaveAttribute("href", "/work/studio-no-8");
  });

  it("routes homepage service links to About or Work with circular arrows", () => {
    renderWithTheme(<PortfolioHome projects={projects} />);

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

  it("uses the supplied landscape hero image with responsive image sizing", () => {
    renderWithTheme(<PortfolioHome projects={projects} />);

    const hero = screen.getByRole("img", {
      name: "Warm creative studio with a camera, photographs and sketchbook",
    });
    expect(decodeURIComponent(hero.getAttribute("src") ?? "")).toContain(
      "/images/Hero_Image_Main.png",
    );
    expect(hero).toHaveClass("hero-image");
    expect(hero).toHaveAttribute("sizes", "100vw");
  });

  it("links every project and uses local previews in the gallery", () => {
    mockUsePathname.mockReturnValue("/work");
    renderWithTheme(<WorkPage projects={projects} />);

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
    expect(projectLinks).toHaveLength(projects.length);
    const slugs = projectLinks.map((link) =>
      link.getAttribute("href")?.replace("/work/", ""),
    );
    expect(slugs).toEqual(projects.map((project) => project.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("shows a still-image placeholder instead of a fake video player", () => {
    const project = projects.find(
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
    const project = projects.find(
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
    const project = projects.find(
      (item) => item.format === "video",
    );
    if (!project || project.format !== "video") {
      throw new Error("Expected a video project");
    }

    const { container } = renderWithTheme(
      <WorkProjectPage project={{ ...project, videoSrc: "/work/studio-no-8.mp4" }} />,
    );

    const player = screen.getByLabelText(`${project.title} campaign film`);
    expect(player).toHaveAttribute("controls");
    expect(player).toHaveAttribute("playsinline");
    expect(player).toHaveAttribute("preload", "metadata");
    expect(player).toHaveAttribute("controlsList", "nodownload");
    expect(container.querySelector("video source")).toHaveAttribute(
      "src",
      "/work/studio-no-8.mp4",
    );
  });
});
