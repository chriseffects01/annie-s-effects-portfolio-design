import type { Metadata } from "next";
import { AboutPage } from "@/components/about-page";
import { portfolioBrandName } from "@/features/work/branding";
import { behindScenesVideoService } from "@/features/about/services/behind-scenes-video-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `About — ${portfolioBrandName}`,
  description:
    "Meet Annie, a social media manager, content creator, video editor and videographer drawn to visual storytelling.",
};

export default async function AboutRoute() {
  let featuredVideo = null;
  let featuredVideoUnavailable = false;
  try {
    featuredVideo = await behindScenesVideoService.getFeaturedVideo();
  } catch {
    featuredVideoUnavailable = true;
  }
  return (
    <AboutPage
      featuredVideo={featuredVideo}
      featuredVideoUnavailable={featuredVideoUnavailable}
    />
  );
}
