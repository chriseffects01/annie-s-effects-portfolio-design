import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BehindScenesOverview } from "./behind-scenes-overview";
import { adminService } from "@/features/admin/services/admin-service";
import { mediaService } from "@/features/admin/media/services/media-service";
import type { AdminFeaturedVideo } from "@/features/admin/services/admin-service";

vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: {
    getFeaturedBehindScenesVideo: vi.fn(),
    replaceFeaturedBehindScenesVideo: vi.fn(),
  },
}));
vi.mock("@/features/admin/media/services/media-service", () => ({
  mediaService: { upload: vi.fn() },
}));

const featuredVideo: AdminFeaturedVideo = {
  id: "featured-1",
  publicId: "annie-creates/project-media/featured-clip",
  secureUrl: "https://res.cloudinary.com/example/video/upload/featured.mp4",
  resourceType: "video",
  format: "mp4",
  durationSeconds: 30,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
};

describe("BehindScenesOverview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(adminService.getFeaturedBehindScenesVideo).mockResolvedValue(null);
    vi.mocked(adminService.replaceFeaturedBehindScenesVideo).mockResolvedValue(featuredVideo);
    vi.mocked(mediaService.upload).mockResolvedValue(featuredVideo.publicId);
  });

  it("loads an empty state and uploads a video before setting it as featured", async () => {
    const user = userEvent.setup();
    render(<BehindScenesOverview />);
    expect(await screen.findByText("No video featured yet")).toBeInTheDocument();

    await user.upload(
      screen.getByLabelText(/Upload featured video/),
      new File(["video"], "clip.mp4", { type: "video/mp4" }),
    );

    await waitFor(() => {
      expect(mediaService.upload).toHaveBeenCalledWith(
        expect.objectContaining({ name: "clip.mp4" }),
        "video",
        expect.any(Function),
      );
      expect(adminService.replaceFeaturedBehindScenesVideo).toHaveBeenCalledWith(
        featuredVideo.publicId,
      );
    });
    expect(await screen.findByLabelText("Currently featured Behind-the-Scenes video")).toBeInTheDocument();
    expect(screen.getByText("The featured video has been updated.")).toBeInTheDocument();
  });

  it("retains an uploaded asset and retries persistence without uploading it again", async () => {
    const user = userEvent.setup();
    vi.mocked(adminService.replaceFeaturedBehindScenesVideo)
      .mockRejectedValueOnce(new Error("Persistence unavailable"))
      .mockResolvedValueOnce(featuredVideo);
    render(<BehindScenesOverview />);

    await screen.findByText("No video featured yet");
    await user.upload(
      screen.getByLabelText(/Upload featured video/),
      new File(["video"], "clip.webm", { type: "video/webm" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Persistence unavailable");
    expect(dispatchBeforeUnload()).toBe(true);

    await user.click(screen.getByRole("button", { name: "Retry save" }));
    await waitFor(() =>
      expect(adminService.replaceFeaturedBehindScenesVideo).toHaveBeenCalledTimes(2),
    );
    expect(mediaService.upload).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("The featured video has been updated.")).toBeInTheDocument();
    await waitFor(() => expect(dispatchBeforeUnload()).toBe(false));
  });

  it("shows loading and retries a failed current-video request", async () => {
    const user = userEvent.setup();
    vi.mocked(adminService.getFeaturedBehindScenesVideo)
      .mockRejectedValueOnce(new Error("Network unavailable"))
      .mockResolvedValueOnce(featuredVideo);
    render(<BehindScenesOverview />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading featured video");
    expect(await screen.findByRole("alert")).toHaveTextContent("Network unavailable");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByLabelText("Currently featured Behind-the-Scenes video")).toBeInTheDocument();
  });

  it("reports upload failures without calling the replacement API", async () => {
    const user = userEvent.setup();
    vi.mocked(mediaService.upload).mockRejectedValue(new Error("Upload failed"));
    render(<BehindScenesOverview />);
    await screen.findByText("No video featured yet");

    await user.upload(
      screen.getByLabelText(/Upload featured video/),
      new File(["video"], "clip.mov", { type: "video/quicktime" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Upload failed");
    expect(adminService.replaceFeaturedBehindScenesVideo).not.toHaveBeenCalled();
    expect(dispatchBeforeUnload()).toBe(false);
  });

  it("shows transfer progress, then saving state without a misleading progress bar", async () => {
    const user = userEvent.setup();
    let updateProgress!: (percent: number) => void;
    let finishUpload!: (publicId: string) => void;
    let finishSave!: (video: AdminFeaturedVideo) => void;
    vi.mocked(mediaService.upload).mockImplementation(
      async (_file, _type, onProgress) =>
        new Promise((resolve) => {
          updateProgress = onProgress;
          finishUpload = resolve;
        }),
    );
    vi.mocked(adminService.replaceFeaturedBehindScenesVideo).mockReturnValue(
      new Promise((resolve) => { finishSave = resolve; }),
    );
    render(<BehindScenesOverview />);
    await screen.findByText("No video featured yet");
    const input = screen.getByLabelText(/Upload featured video/);
    await user.upload(input, new File(["video"], "clip.mp4", { type: "video/mp4" }));

    await waitFor(() => expect(updateProgress).toBeTypeOf("function"));
    expect(screen.getByRole("status")).toHaveTextContent("Preparing secure upload");
    act(() => updateProgress(42));
    expect(await screen.findByRole("status")).toHaveTextContent("Uploading video… 42%");
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "42");
    expect(input).toBeDisabled();
    expect(dispatchBeforeUnload()).toBe(true);
    await act(async () => finishUpload(featuredVideo.publicId));
    expect(await screen.findByRole("status")).toHaveTextContent("Verifying and saving featured video");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    await act(async () => finishSave(featuredVideo));
    expect(await screen.findByText("The featured video has been updated.")).toBeInTheDocument();
    await waitFor(() => expect(dispatchBeforeUnload()).toBe(false));
  });

  it("prevents duplicate upload submissions before the disabled state rerenders", async () => {
    let finishUpload!: (publicId: string) => void;
    vi.mocked(mediaService.upload).mockImplementation(
      () => new Promise((resolve) => { finishUpload = resolve; }),
    );
    render(<BehindScenesOverview />);
    await screen.findByText("No video featured yet");
    const input = screen.getByLabelText(/Upload featured video/);
    const file = new File(["video"], "clip.mp4", { type: "video/mp4" });

    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.change(input, { target: { files: [file] } });
    expect(mediaService.upload).toHaveBeenCalledTimes(1);
    expect(input).toBeDisabled();
    await act(async () => finishUpload(featuredVideo.publicId));
    await screen.findByText("The featured video has been updated.");
  });

  it("loads and displays an existing featured video with playback controls", async () => {
    vi.mocked(adminService.getFeaturedBehindScenesVideo).mockResolvedValue(featuredVideo);
    render(<BehindScenesOverview />);

    const video = await screen.findByLabelText("Currently featured Behind-the-Scenes video");
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("preload", "metadata");
    expect(screen.getByText("Current video · MP4 · 30 sec")).toBeInTheDocument();
  });
});

function dispatchBeforeUnload() {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}
