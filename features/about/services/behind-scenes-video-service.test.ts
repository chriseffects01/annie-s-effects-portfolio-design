import { describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/lib/api-client";
import { behindScenesVideoService } from "./behind-scenes-video-service";

vi.mock("@/lib/api-client", () => ({ apiRequest: vi.fn() }));

describe("behindScenesVideoService", () => {
  it("retrieves public playback metadata from the dedicated endpoint", async () => {
    const video = {
      secureUrl: "https://res.cloudinary.com/example/video/upload/featured.mp4",
      format: "mp4",
      durationSeconds: 30,
    };
    vi.mocked(apiRequest).mockResolvedValueOnce({ video });

    await expect(behindScenesVideoService.getFeaturedVideo()).resolves.toEqual(video);
    expect(apiRequest).toHaveBeenCalledWith("behind-scenes-video");
  });

  it("returns an empty result when no featured video is configured", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({ video: null });
    await expect(behindScenesVideoService.getFeaturedVideo()).resolves.toBeNull();
  });
});
