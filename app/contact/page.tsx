import type { Metadata } from "next";
import { ContactPage } from "@/components/contact-page";
import { portfolioBrandName } from "@/features/work/branding";

export const metadata: Metadata = {
  title: `Contact — ${portfolioBrandName}`,
  description:
    "Get in touch with Annie about content creation, social media, video editing, and creative partnerships.",
};

export default function ContactRoute() {
  return <ContactPage />;
}
