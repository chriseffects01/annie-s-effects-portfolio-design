import { beforeEach, describe, expect, it, vi } from "vitest";
import { adminService } from "@/features/admin/services/admin-service";
import { mediaService, uploadSignedMedia, validateMediaFile } from "@/features/admin/media/services/media-service";

vi.mock("@/features/admin/services/admin-service", () => ({ adminService: {
  requestUploadSignature: vi.fn(), attachVerifiedMedia: vi.fn(), replaceVerifiedMedia: vi.fn(),
  deleteMedia: vi.fn(), listAllProjects: vi.fn(), listMediaLibrary: vi.fn(),
} }));
const authorization = {
  cloudName: "cloud", apiKey: "public-key", resourceType: "image" as const,
  uploadUrl: "https://api.cloudinary.com/upload", signature: "signed", timestamp: 123,
  uploadParams: { asset_folder: "folder", folder: "folder", public_id: "signed-id", allowed_formats: "jpg,png" },
  clientLimits: { maxFileSizeBytes: 20 * 1024 * 1024, enforcement: "client-guidance" as const },
};
const project = { id: "project-1", media: [] } as never;

class MockXhr {
  upload: { onprogress: ((event: ProgressEvent) => void) | null } = { onprogress: null };
  status = 200;
  responseText = "";
  onerror: (() => void) | null = null;
  onabort: (() => void) | null = null;
  onload: (() => void) | null = null;
  responsePublicId: string | null = null;
  open = vi.fn();
  send = vi.fn((form: FormData) => {
    this.responseText = JSON.stringify({ public_id: this.responsePublicId ?? form.get("public_id") });
    this.onload?.();
  });
}

describe("mediaService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("validates allowed formats and client size guidance", () => {
    expect(() => validateMediaFile(new File(["x"], "image.png"), "image")).not.toThrow();
    expect(() => validateMediaFile(new File(["x"], "image.svg"), "image")).toThrow(/supported image/i);
    expect(() => validateMediaFile(new File(["x"], "clip.avi"), "video")).toThrow(/supported video/i);
    expect(() => validateMediaFile({ name: "large.mp4", size: 100_000_001 } as File, "video")).toThrow(/100 MB/);
  });

  it("accepts the signed bare public ID and attaches it for backend verification", async () => {
    vi.mocked(adminService.requestUploadSignature).mockResolvedValue(authorization);
    const xhr = new MockXhr();
    vi.stubGlobal("XMLHttpRequest", class extends MockXhr { constructor() { super(); return xhr; } });
    vi.mocked(adminService.attachVerifiedMedia).mockResolvedValue(project);
    const progress = vi.fn();
    const result = await mediaService.uploadAndAttach("project-1", new File(["image"], "one.jpg"), "image", " Alt ", progress);
    expect(adminService.requestUploadSignature).toHaveBeenCalledWith("image");
    expect(xhr.open).toHaveBeenCalledWith("POST", authorization.uploadUrl);
    expect(xhr.send.mock.calls[0]?.[0].get("signature")).toBe("signed");
    expect(xhr.send.mock.calls[0]?.[0].get("api_secret")).toBeNull();
    expect(adminService.attachVerifiedMedia).toHaveBeenCalledWith("project-1", "signed-id", "Alt");
    expect(result).toBe(project);
    expect(progress).toHaveBeenCalledWith(0);
  });

  it("accepts only the exact signed folder-prefixed public ID and forwards it for verification", async () => {
    vi.mocked(adminService.requestUploadSignature).mockResolvedValue(authorization);
    const xhr = new MockXhr();
    xhr.responsePublicId = "folder/signed-id";
    vi.stubGlobal("XMLHttpRequest", class extends MockXhr { constructor() { super(); return xhr; } });
    vi.mocked(adminService.attachVerifiedMedia).mockResolvedValue(project);

    await mediaService.uploadAndAttach(
      "project-1",
      new File(["image"], "one.jpg"),
      "image",
      "Alt",
      () => undefined,
    );

    expect(adminService.attachVerifiedMedia).toHaveBeenCalledWith(
      "project-1",
      "folder/signed-id",
      "Alt",
    );
  });

  it("replaces using the project media endpoint and propagates backend failures", async () => {
    vi.mocked(adminService.requestUploadSignature).mockResolvedValue(authorization);
    const xhr = new MockXhr();
    vi.stubGlobal("XMLHttpRequest", class extends MockXhr { constructor() { super(); return xhr; } });
    vi.mocked(adminService.replaceVerifiedMedia).mockRejectedValue(new Error("Verification failed"));
    vi.mocked(adminService.requestUploadSignature).mockResolvedValue({ ...authorization, uploadParams: { ...authorization.uploadParams, public_id: "new-id" } });
    await expect(mediaService.uploadAndReplace("p", "m", new File(["i"], "a.png"), "image", "Alt", () => undefined)).rejects.toThrow("Verification failed");
    expect(adminService.replaceVerifiedMedia).toHaveBeenCalledWith("p", "m", "new-id", "Alt");
  });

  it("uses backend pagination, filters and date sorting for the Media Library", async () => {
    const response = { items: [], pagination: { page: 2, limit: 18, total: 30 } };
    vi.mocked(adminService.listMediaLibrary).mockResolvedValue(response);
    const filters = { page: 2, limit: 18, projectId: "507f1f77bcf86cd799439011", type: "video" as const, sort: "oldest" as const };
    await expect(mediaService.listMediaLibrary(filters)).resolves.toBe(response);
    expect(adminService.listMediaLibrary).toHaveBeenCalledWith(filters);
  });

  it("preserves upload failure handling and rejects unrelated IDs or folder paths", async () => {
    class FailedXhr extends MockXhr {
      send = vi.fn(() => { this.status = 413; this.responseText = JSON.stringify({ error: { message: "Request too large" } }); this.onload?.(); });
    }
    vi.stubGlobal("XMLHttpRequest", FailedXhr);
    await expect(uploadSignedMedia(new File(["x"], "x.jpg"), authorization)).rejects.toThrow("Request too large");

    class MismatchedXhr extends MockXhr {
      send = vi.fn(() => { this.responseText = JSON.stringify({ public_id: "another-id" }); this.onload?.(); });
    }
    vi.stubGlobal("XMLHttpRequest", MismatchedXhr);
    await expect(uploadSignedMedia(new File(["x"], "x.jpg"), authorization)).rejects.toThrow("did not match the signed asset");

    class WrongFolderXhr extends MockXhr {
      send = vi.fn(() => { this.responseText = JSON.stringify({ public_id: "other-folder/signed-id" }); this.onload?.(); });
    }
    vi.stubGlobal("XMLHttpRequest", WrongFolderXhr);
    await expect(uploadSignedMedia(new File(["x"], "x.jpg"), authorization)).rejects.toThrow("did not match the signed asset");
  });
});
