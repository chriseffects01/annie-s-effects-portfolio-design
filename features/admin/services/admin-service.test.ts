import { describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/lib/api-client";
import { adminService } from "@/features/admin/services/admin-service";

vi.mock("@/lib/api-client", () => ({ apiRequest: vi.fn() }));

describe("adminService", () => {
  it("uses the login and session contracts without exposing a token", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({ admin: { id: "a1", email: "admin@example.com" } });
    await expect(adminService.login("admin@example.com", "secret")).resolves.toEqual({
      admin: { id: "a1", email: "admin@example.com" },
    });
    expect(apiRequest).toHaveBeenCalledWith("admin/auth/login", {
      method: "POST", body: JSON.stringify({ email: "admin@example.com", password: "secret" }),
    });
    vi.mocked(apiRequest).mockResolvedValueOnce({ admin: { id: "a1", email: "admin@example.com" } });
    await adminService.getSession();
    expect(apiRequest).toHaveBeenLastCalledWith(
      "admin/auth/session",
      {},
      { timeoutMs: 15_000, dispatchUnauthorized: false },
    );
  });

  it("uses the centralized password recovery API contracts", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ message: "If an account exists." });
    await adminService.requestPasswordReset("admin@example.com");
    expect(apiRequest).toHaveBeenLastCalledWith(
      "admin/auth/password-reset/request",
      {
        method: "POST",
        body: JSON.stringify({ email: "admin@example.com" }),
      },
    );
    await adminService.resetPassword("opaque-token", "long-enough-password");
    expect(apiRequest).toHaveBeenLastCalledWith(
      "admin/auth/password-reset/confirm",
      {
        method: "POST",
        body: JSON.stringify({
          token: "opaque-token",
          password: "long-enough-password",
        }),
      },
    );
  });

  it("uses the Admin listing filters and backend pagination contract", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({ items: [], pagination: { page: 2, limit: 40, total: 45 } });
    await adminService.listProjects({ page: 2, limit: 40, status: "draft", category: "editorial" });
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects?page=2&limit=40&status=draft&category=editorial");
  });

  it("loads projects across the existing 100-item endpoint limit", async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce({ items: [{ id: "one" }], pagination: { page: 1, limit: 100, total: 101 } })
      .mockResolvedValueOnce({ items: [{ id: "two" }], pagination: { page: 2, limit: 100, total: 101 } });
    await expect(adminService.listAllProjects()).resolves.toEqual([{ id: "one" }, { id: "two" }]);
    expect(apiRequest).toHaveBeenNthCalledWith(1, "admin/projects?page=1&limit=100");
    expect(apiRequest).toHaveBeenNthCalledWith(2, "admin/projects?page=2&limit=100");
  });

  it("uses dedicated publishing routes and partial updates for other editable fields", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ project: { id: "p1" } });
    await adminService.updateProject("p1", { featured: true, displayOrder: 4 });
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects/p1", {
      method: "PATCH", body: JSON.stringify({ featured: true, displayOrder: 4 }),
    });
    await adminService.publishProject("p1");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects/p1/publish", { method: "POST" });
    await adminService.unpublishProject("p1");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects/p1/unpublish", { method: "POST" });
    await adminService.deleteProject("p1");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects/p1", { method: "DELETE" });
  });

  it("uses the signed upload and verified project media lifecycle contracts", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({ cloudName: "cloud", signature: "signed" });
    await adminService.requestUploadSignature("video");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/media/upload-signature", {
      method: "POST", body: JSON.stringify({ mediaType: "video" }),
    });

    vi.mocked(apiRequest).mockResolvedValue({ project: { id: "p1", media: [] } });
    await adminService.attachVerifiedMedia("p1", "folder/id", "Alt");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects/p1/media", {
      method: "POST", body: JSON.stringify({ publicId: "folder/id", altText: "Alt" }),
    });
    await adminService.replaceVerifiedMedia("p1", "m1", "folder/new", "New alt");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects/p1/media/m1", {
      method: "PATCH", body: JSON.stringify({ publicId: "folder/new", altText: "New alt" }),
    });
    await adminService.deleteMedia("p1", "m1");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/projects/p1/media/m1", { method: "DELETE" });
  });

  it("uses dedicated Admin endpoints for the featured video singleton", async () => {
    const video = {
      id: "featured-1",
      publicId: "annie-creates/project-media/video-id",
      secureUrl: "https://res.cloudinary.com/example/video/upload/featured.mp4",
      resourceType: "video",
      format: "mp4",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-02T00:00:00.000Z",
    };
    vi.mocked(apiRequest).mockResolvedValueOnce({ video: null });
    await expect(adminService.getFeaturedBehindScenesVideo()).resolves.toBeNull();
    expect(apiRequest).toHaveBeenLastCalledWith("admin/behind-scenes-video");

    vi.mocked(apiRequest).mockResolvedValueOnce({ video });
    await expect(
      adminService.replaceFeaturedBehindScenesVideo(video.publicId),
    ).resolves.toEqual(video);
    expect(apiRequest).toHaveBeenLastCalledWith(
      "admin/behind-scenes-video",
      {
        method: "PUT",
        body: JSON.stringify({ publicId: video.publicId }),
      },
    );
  });

  it("builds Admin Media Library query parameters for pagination, filters and date direction", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ items: [], pagination: { page: 2, limit: 18, total: 20 } });
    await adminService.listMediaLibrary({ page: 2, limit: 18, projectId: "p1", type: "video", sort: "oldest" });
    expect(apiRequest).toHaveBeenLastCalledWith("admin/media?page=2&limit=18&sort=oldest&projectId=p1&type=video");
    await adminService.listMediaLibrary();
    expect(apiRequest).toHaveBeenLastCalledWith("admin/media?page=1&limit=18&sort=newest");
  });

  it("uses the existing Messages list, detail, and status API contracts", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({
      items: [],
      pagination: { page: 2, limit: 20, total: 24 },
    });
    await adminService.listMessages(2, 20, "unread");
    expect(apiRequest).toHaveBeenLastCalledWith(
      "admin/contact-messages?page=2&limit=20&status=unread",
    );

    vi.mocked(apiRequest).mockResolvedValueOnce({
      contactMessage: { id: "message-1" },
    });
    await adminService.getMessage("message-1");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/contact-messages/message-1");

    vi.mocked(apiRequest).mockResolvedValueOnce({
      contactMessage: { id: "message-1", status: "archived" },
    });
    await adminService.updateMessageStatus("message-1", "archived");
    expect(apiRequest).toHaveBeenLastCalledWith("admin/contact-messages/message-1", {
      method: "PATCH",
      body: JSON.stringify({ status: "archived" }),
    });
  });

  it("propagates transport errors without changing the response contract", async () => {
    vi.mocked(apiRequest).mockRejectedValueOnce(Object.assign(new Error("Unavailable"), { status: 503 }));
    await expect(adminService.listProjects()).rejects.toMatchObject({ status: 503, message: "Unavailable" });
  });
});
