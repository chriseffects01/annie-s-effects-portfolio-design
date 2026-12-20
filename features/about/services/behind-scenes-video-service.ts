import { apiRequest } from "@/lib/api-client";

export type PublicFeaturedVideo = {
  secureUrl: string;
  format: string;
  durationSeconds?: number;
};

export const behindScenesVideoService = {
  getFeaturedVideo: async () =>
    (
      await apiRequest<{ video: PublicFeaturedVideo | null }>(
        "behind-scenes-video",
      )
    ).video,
};
