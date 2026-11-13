import type { Metadata } from "next";
import { AboutPage } from "@/components/about-page";
import { portfolioBrandName } from "@/features/work/branding";

export const metadata: Metadata = {
  title: `About — ${portfolioBrandName}`,
  description:
    "Meet Annie, a social media manager, content creator, video editor and videographer drawn to visual storytelling.",
};

export default function AboutRoute() {
  return <AboutPage />;
}
