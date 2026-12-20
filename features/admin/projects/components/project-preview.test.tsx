import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProjectPreview } from "./project-preview";
import { adminService } from "@/features/admin/services/admin-service";
import { ThemeProvider } from "@/components/theme-provider";

vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: { getProjectPreview: vi.fn() },
}));

describe("ProjectPreview", () => {
  it("renders a draft with the public project presentation and edit return link", async () => {
    vi.mocked(adminService.getProjectPreview).mockResolvedValue({
      id: "project-1",
      title: "Draft story",
      slug: "draft-story",
      description: "A preview description.",
      category: "editorial",
      status: "draft",
      featured: false,
      manualPosition: null,
      displayOrder: 0,
      media: [{
        id: "media-1",
        type: "image",
        secureUrl: "https://cdn.example.com/draft.jpg",
        publicId: "draft",
        altText: "Draft alt text",
        displayOrder: 0,
        resourceType: "image",
        format: "jpg",
      }],
    });

    render(
      <ThemeProvider>
        <ProjectPreview id="project-1" />
      </ThemeProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Draft story" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Draft alt text" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Projects" })).toHaveAttribute(
      "href",
      "/admin/projects",
    );
  });
});
