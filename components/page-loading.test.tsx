import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Loading from "@/app/loading";
import ContactLoading from "@/app/contact/loading";

describe("App Router loading screens", () => {
  it("renders a portfolio loading status with reduced-motion support", () => {
    render(<Loading />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading portfolio");
    expect(screen.getByRole("status")).toHaveTextContent("ANNIE CREATES");
    expect(screen.getByRole("status")).not.toHaveTextContent("ANNIE SOO");
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(
      screen.getByRole("status").querySelector(".motion-reduce\\:animate-none"),
    ).toBeInTheDocument();
  });

  it("provides contact-specific feedback while the route loads", () => {
    render(<ContactLoading />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Preparing your message",
    );
  });
});
