import { describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/lib/api-client";
import { projectService, toWorkProject, type PublishedProject } from "@/features/work/services/project-service";

vi.mock("@/lib/api-client", () => ({ apiRequest: vi.fn() }));

const project: PublishedProject = {
  id: "p1", title: "A project", slug: "a-project", description: "A story",
  category: "brand_story", year: 2025, featured: true, displayOrder: 0,
  media: [
    { id: "m2", type: "video", secureUrl: "https://cdn.example/video.mp4", displayOrder: 1 },
    { id: "m1", type: "image", secureUrl: "https://cdn.example/image.jpg", altText: "A still", displayOrder: 0 },
  ],
};

describe("projectService", () => {
  it("maps verified backend media into the portfolio presentation model", () => {
    expect(toWorkProject(project, 0)).toMatchObject({
      slug: "a-project", image: "https://cdn.example/image.jpg", imageAlt: "A still",
      format: "video", videoSrc: "https://cdn.example/video.mp4", type: "Brand story · 2025",
    });
  });

  it("retrieves published projects and omits invalid projects without media", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({
      items: [project, { ...project, id: "empty", media: [] }],
      pagination: { page: 1, limit: 100, total: 2 },
    });
    const result = await projectService.getPublishedProjects();
    expect(apiRequest).toHaveBeenCalledWith("projects?page=1&limit=100");
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.slug).toBe("a-project");
  });

  it("requests only featured projects for the homepage while preserving the general work listing", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({
      items: [project],
      pagination: { page: 1, limit: 100, total: 1 },
    });
    await projectService.getPublishedProjects({ featured: true });

    expect(apiRequest).toHaveBeenLastCalledWith(
      "projects?page=1&limit=100&featured=true",
    );
  });
});
