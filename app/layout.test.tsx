import { describe, expect, it } from "vitest";
import RootLayout from "./layout";

describe("RootLayout", () => {
  it("declares the existing smooth scroll behavior to Next.js", () => {
    expect(RootLayout({ children: null })).toMatchObject({
      type: "html",
      props: {
        lang: "en",
        suppressHydrationWarning: true,
        "data-scroll-behavior": "smooth",
      },
    });
  });
});
