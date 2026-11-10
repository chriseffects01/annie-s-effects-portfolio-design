import type { Metadata } from "next";
import { ContactPage } from "@/components/contact-page";

export const metadata: Metadata = {
  title: "Contact — Annie Soo",
  description:
    "Get in touch with Annie Soo about content creation, social media, video editing, and creative partnerships.",
};

export default function ContactRoute() {
  return <ContactPage />;
}
