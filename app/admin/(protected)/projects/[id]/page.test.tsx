import { describe, expect, it } from "vitest";
import EditProjectPage from "./page";

describe("EditProjectPage", () => {
  it("passes the create-to-ID media view through the route query", async () => {
    const page = await EditProjectPage({
      params: Promise.resolve({ id: "project-id" }),
      searchParams: Promise.resolve({ view: "media" }),
    });

    expect(page.props).toEqual({ id: "project-id", initialView: "media" });
  });

  it("defaults direct project visits to the details view", async () => {
    const page = await EditProjectPage({
      params: Promise.resolve({ id: "project-id" }),
      searchParams: Promise.resolve({}),
    });

    expect(page.props).toEqual({ id: "project-id", initialView: "details" });
  });
});
