import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useProjectMedia } from "@/features/admin/media/hooks/use-project-media";
import { mediaService } from "@/features/admin/media/services/media-service";
import type { AdminProject } from "@/features/admin/services/admin-service";

vi.mock("@/features/admin/media/services/media-service", () => ({ mediaService: {
  upload: vi.fn(), attachUploaded: vi.fn(), replaceUploaded: vi.fn(), remove: vi.fn(),
} }));

const project: AdminProject = { id: "p1", title: "Project", slug: "project", description: "", category: "editorial", status: "draft", featured: false, displayOrder: 0, media: [] };

describe("useProjectMedia", () => {
  it("prevents overlapping submissions from uploading a duplicate file", async () => {
    let resolveUpload!: (id: string) => void;
    vi.mocked(mediaService.upload).mockImplementation(() => new Promise((resolve) => { resolveUpload = resolve; }));
    vi.mocked(mediaService.attachUploaded).mockResolvedValue(project);
    const { result } = renderHook(() => useProjectMedia(project));
    const file = new File(["x"], "image.png");
    let first!: Promise<boolean | undefined>;
    let duplicate!: Promise<boolean | undefined>;
    act(() => {
      first = result.current.submit(file, "image", "Image");
      duplicate = result.current.submit(file, "image", "Image");
    });
    expect(mediaService.upload).toHaveBeenCalledTimes(1);
    await expect(duplicate).resolves.toBe(false);
    await act(async () => { resolveUpload("folder/asset"); await first; });
    expect(mediaService.attachUploaded).toHaveBeenCalledTimes(1);
  });
});
