import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { StartupTransition } from "@/components/startup-transition";
import { ThemeProvider } from "@/components/theme-provider";
import { portfolioBrandName } from "@/features/work/branding";
import { themeInitScript } from "@/lib/theme-init-script";
import "./globals.css";
import "@/styles/site-navigation.css";
import "@/styles/portfolio-content.css";
import "@/styles/portfolio-responsive.css";
import "@/styles/circular-link.css";
import "@/styles/animated-links.css";
import "@/styles/admin.css";
import "@/styles/admin-projects.css";
import "@/styles/admin-media.css";

export const metadata: Metadata = {
  title: `${portfolioBrandName} — Creative Studio`,
  description:
    "Annie is a social media manager, content creator, video editor and videographer drawn to thoughtful visual storytelling.",
  generator: "v0.app",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f0e9" },
    { media: "(prefers-color-scheme: dark)", color: "#24231f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/* This tiny parser-blocking script prevents a default-canvas frame before hydration. */}
        <script
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
          id="theme-init"
        />
      </head>
      <body className="antialiased" style={{ backgroundColor: "inherit" }}>
        <ThemeProvider>
          <StartupTransition>{children}</StartupTransition>
        </ThemeProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
