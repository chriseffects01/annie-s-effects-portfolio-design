import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProjectMediaManager } from "@/features/admin/media/components/project-media-manager";
import { mediaService } from "@/features/admin/media/services/media-service";
import type { AdminProject } from "@/features/admin/services/admin-service";

vi.mock("@/features/admin/media/services/media-service", () => ({ mediaService: {
  upload: vi.fn(), attachUploaded: vi.fn(), replaceUploaded: vi.fn(), remove: vi.fn(),
} }));

const project: AdminProject = {
  id: "p1", title: "A project", slug: "a-project", description: "Story", category: "editorial",
  status: "draft", featured: false, displayOrder: 0, media: [],
};

describe("ProjectMediaManager", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requires image alt text and only reports success after verified attachment", async () => {
    const user = userEvent.setup();
    vi.mocked(mediaService.upload).mockResolvedValue("annie-creates/project-media/asset-id");
    vi.mocked(mediaService.attachUploaded).mockResolvedValue({ ...project, media: [{
      id: "m1", type: "image", secureUrl: "https://res.cloudinary.com/example/image/upload/a.jpg",
      publicId: "asset", displayOrder: 0, resourceType: "image", format: "jpg", altText: "Still life",
    }] });
    render(<ProjectMediaManager initialProject={project} />);
    const file = new File(["sample"], "still.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Choose a local file"), file);
    expect(await screen.findByRole("alert")).toHaveTextContent("alternative text");
    expect(mediaService.upload).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText("Alternative text"), "Still life");
    await user.upload(screen.getByLabelText("Choose a local file"), file);
    await waitFor(() => expect(mediaService.attachUploaded).toHaveBeenCalledWith("p1", "annie-creates/project-media/asset-id", "Still life"));
    expect(await screen.findByText("Media attached and verified.")).toBeInTheDocument();
    expect(await screen.findByText("Still life")).toBeInTheDocument();
  });

  it("keeps a failed verification retryable without uploading the file twice", async () => {
    const user = userEvent.setup();
    vi.mocked(mediaService.upload).mockResolvedValue("folder/signed-asset");
    vi.mocked(mediaService.attachUploaded)
      .mockRejectedValueOnce(new Error("Verification temporarily failed"))
      .mockResolvedValueOnce({ ...project, media: [] });
    render(<ProjectMediaManager initialProject={project} />);
    await user.type(screen.getByLabelText("Alternative text"), "Image detail");
    await user.upload(screen.getByLabelText("Choose a local file"), new File(["x"], "x.png", { type: "image/png" }));
    expect(await screen.findByRole("button", { name: "Retry verification" })).toBeInTheDocument();
    expect(screen.getByText("Please don't refresh or close this page while your upload is in progress.")).toBeInTheDocument();
    expect(dispatchBeforeUnload()).toBe(true);
    await user.click(screen.getByRole("button", { name: "Retry verification" }));
    await waitFor(() => expect(mediaService.attachUploaded).toHaveBeenCalledTimes(2));
    expect(mediaService.upload).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(dispatchBeforeUnload()).toBe(false));
  });

  it("requires deletion confirmation, preserves media after failure and refreshes on success", async () => {
    const user = userEvent.setup();
    const withMedia = { ...project, media: [{ id: "m1", type: "image" as const, secureUrl: "https://example.com/p.jpg", publicId: "asset", displayOrder: 0, resourceType: "image" as const, format: "jpg", altText: "Portrait" }] };
    vi.mocked(mediaService.remove).mockRejectedValueOnce(new Error("Cleanup is unavailable"))
      .mockResolvedValueOnce({ project, cleanupJob: { status: "completed" } });
    render(<ProjectMediaManager initialProject={withMedia} />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByText("This removes the item from this project and schedules provider cleanup. Shared assets remain protected by the backend. A published project cannot lose its final media item.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove media" }));
    expect(await screen.findByText("Cleanup is unavailable")).toBeInTheDocument();
    expect(screen.getByText("Portrait")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove media" }));
    await waitFor(() => expect(screen.queryByText("Portrait")).not.toBeInTheDocument());
    expect(await screen.findByText("Media removed and cleanup completed.")).toBeInTheDocument();
  });

  it("uploads a local video and reports success only after verified attachment", async () => {
    const user = userEvent.setup();
    const video = { id: "v1", type: "video" as const, secureUrl: "https://res.cloudinary.com/example/video/upload/clip.mp4", publicId: "asset", displayOrder: 0, resourceType: "video" as const, format: "mp4" };
    vi.mocked(mediaService.upload).mockResolvedValue("annie-creates/project-media/clip");
    vi.mocked(mediaService.attachUploaded).mockResolvedValue({ ...project, media: [video] });
    render(<ProjectMediaManager initialProject={project} />);

    await user.selectOptions(screen.getByLabelText("Media type"), "video");
    await user.upload(screen.getByLabelText("Choose a local file"), new File(["clip"], "clip.mp4", { type: "video/mp4" }));
    await waitFor(() => expect(mediaService.upload).toHaveBeenCalledWith(
      expect.objectContaining({ name: "clip.mp4" }),
      "video",
      expect.any(Function),
    ));
    expect(mediaService.attachUploaded).toHaveBeenCalledWith("p1", "annie-creates/project-media/clip", "");
    expect(await screen.findByText("Media attached and verified.")).toBeInTheDocument();
    expect(screen.getByText("MP4")).toBeInTheDocument();
  });

  it("disables replacement and conflicting media controls during the full operation", async () => {
    const user = userEvent.setup();
    const existing = {
      id: "m1",
      type: "image" as const,
      secureUrl: "https://example.com/image.jpg",
      publicId: "asset",
      displayOrder: 0,
      resourceType: "image" as const,
      format: "jpg",
      altText: "Portrait",
    };
    let finishUpload!: (publicId: string) => void;
    let finishReplace!: (response: Awaited<ReturnType<typeof mediaService.replaceUploaded>>) => void;
    vi.mocked(mediaService.upload).mockImplementation(
      () => new Promise((resolve) => { finishUpload = resolve; }),
    );
    vi.mocked(mediaService.replaceUploaded).mockReturnValue(
      new Promise((resolve) => { finishReplace = resolve; }),
    );
    render(<ProjectMediaManager initialProject={{ ...project, media: [existing] }} />);
    const replaceInput = screen.getByLabelText("Replace");
    await user.upload(replaceInput, new File(["new"], "replacement.jpg", { type: "image/jpeg" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Preparing secure upload");
    expect(replaceInput).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove" })).toBeDisabled();
    for (const input of screen.getAllByLabelText("Alternative text")) {
      expect(input).toBeDisabled();
    }
    expect(replaceInput.closest("label")).toHaveAttribute("aria-disabled", "true");

    await act(async () => { finishUpload("folder/replacement"); });
    expect(await screen.findByRole("status")).toHaveTextContent("Verifying and attaching media");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    await act(async () => {
      finishReplace({
        project: { ...project, media: [existing] },
        oldAssetCleanup: { status: "completed" },
      });
    });
    expect(await screen.findByText("Media replaced and verified.")).toBeInTheDocument();
  });

  it("separates transfer progress from verification and warns until attachment completes", async () => {
    const user = userEvent.setup();
    let updateProgress!: (value: number) => void;
    let resolveUpload!: (publicId: string) => void;
    let resolveAttachment!: (result: AdminProject) => void;
    vi.mocked(mediaService.upload).mockImplementation(async (_file, type, onProgress) => {
      expect(type).toBe("video");
      return new Promise((resolve) => {
        updateProgress = onProgress;
        resolveUpload = resolve;
      });
    });
    vi.mocked(mediaService.attachUploaded).mockReturnValue(
      new Promise((resolve) => { resolveAttachment = resolve; }),
    );
    render(<ProjectMediaManager initialProject={project} />);
    await user.selectOptions(screen.getByLabelText("Media type"), "video");
    await user.upload(screen.getByLabelText("Choose a local file"), new File(["clip"], "clip.webm", { type: "video/webm" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Preparing secure upload");
    act(() => updateProgress(42));
    expect(await screen.findByRole("status")).toHaveTextContent("Uploading file… 42%");
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "42");
    expect(dispatchBeforeUnload()).toBe(true);
    expect(screen.getByLabelText("Media type")).toBeDisabled();
    expect(screen.getByLabelText("Choose a local file")).toBeDisabled();
    await act(async () => { resolveUpload("folder/video"); });
    expect(await screen.findByRole("status")).toHaveTextContent("Verifying and attaching media");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(dispatchBeforeUnload()).toBe(true);
    await act(async () => { resolveAttachment(project); });
    expect(await screen.findByText("Media attached and verified.")).toBeInTheDocument();
    await waitFor(() => expect(dispatchBeforeUnload()).toBe(false));
  });

  it("surfaces upload failures without attempting media attachment", async () => {
    const user = userEvent.setup();
    vi.mocked(mediaService.upload).mockRejectedValue(new Error("The upload connection failed. Try again."));
    render(<ProjectMediaManager initialProject={project} />);
    await user.selectOptions(screen.getByLabelText("Media type"), "video");
    await user.upload(screen.getByLabelText("Choose a local file"), new File(["clip"], "clip.mov", { type: "video/quicktime" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("upload connection failed");
    expect(mediaService.attachUploaded).not.toHaveBeenCalled();
    expect(dispatchBeforeUnload()).toBe(false);
  });
});

function dispatchBeforeUnload() {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}
