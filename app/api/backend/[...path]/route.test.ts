import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  DELETE,
  GET,
  OPTIONS,
  PATCH,
  POST,
  PUT,
} from "@/app/api/backend/[...path]/route";

describe("backend proxy", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("forwards the backend request, origin and cookie, and scopes the HttpOnly cookie to the same-origin proxy", async () => {
    vi.stubEnv("ANNIE_API_URL", "https://api.example.test");
    vi.stubEnv("ANNIE_BACKEND_PROXY_SECRET", "shared-secret");
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ success: true, data: { admin: { id: "a1" } } }),
      { status: 200, headers: { "content-type": "application/json", "set-cookie": "annie_admin_session=token; Path=/api/admin; HttpOnly; Secure; SameSite=None" } },
    ));
    vi.stubGlobal("fetch", fetchMock);

    const request = new NextRequest("https://portfolio.example.test/api/backend/api/admin/auth/session", {
      headers: { cookie: "annie_admin_session=token", origin: "https://portfolio.example.test", "x-forwarded-for": "198.51.100.23" },
    });
    const response = await GET(request, { params: Promise.resolve({ path: ["api", "admin", "auth", "session"] }) });

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe("https://api.example.test/api/admin/auth/session");
    const sentHeaders = (fetchMock.mock.calls[0]?.[1] as RequestInit).headers as Headers;
    expect((fetchMock.mock.calls[0]?.[1] as RequestInit).cache).toBe("no-store");
    expect(sentHeaders.get("cookie")).toBe("annie_admin_session=token");
    expect(sentHeaders.get("origin")).toBe("https://portfolio.example.test");
    expect(sentHeaders.get("x-annie-proxy-secret")).toBe("shared-secret");
    expect(sentHeaders.get("x-annie-client-ip")).toBe("198.51.100.23");
    expect(response.headers.get("set-cookie")).toContain("Path=/api/backend/api/admin");
  });

  it("forwards JSON mutations to the backend API", async () => {
    vi.stubEnv("ANNIE_API_URL", "http://localhost:4000");
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ success: true, data: { message: "received" } }), { status: 201 },
    ));
    vi.stubGlobal("fetch", fetchMock);
    const request = new NextRequest("http://localhost:3000/api/backend/api/contact", {
      method: "POST", headers: { "content-type": "application/json", origin: "http://localhost:3000" },
      body: JSON.stringify({ name: "Alex" }),
    });
    const response = await POST(request, { params: Promise.resolve({ path: ["api", "contact"] }) });
    expect(response.status).toBe(201);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe("http://localhost:4000/api/contact");
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST", body: JSON.stringify({ name: "Alex" }),
    });
  });

  it("forwards PUT JSON bodies unchanged to the backend API", async () => {
    vi.stubEnv("ANNIE_API_URL", "http://localhost:4000");
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ success: true, data: { message: "replaced" } }), { status: 200 },
    ));
    vi.stubGlobal("fetch", fetchMock);
    const body = JSON.stringify({ publicId: "annie-creates/project-media/clip-id" });
    const request = new NextRequest("http://localhost:3000/api/backend/api/admin/behind-scenes-video", {
      method: "PUT",
      headers: { "content-type": "application/json", origin: "http://localhost:3000" },
      body,
    });

    const response = await PUT(request, {
      params: Promise.resolve({ path: ["api", "admin", "behind-scenes-video"] }),
    });

    expect(response.status).toBe(200);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      "http://localhost:4000/api/admin/behind-scenes-video",
    );
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "PUT", body });
  });

  it.each([
    ["PATCH", PATCH],
    ["DELETE", DELETE],
  ] as const)("continues forwarding %s requests", async (method, handler) => {
    vi.stubEnv("ANNIE_API_URL", "http://localhost:4000");
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    const request = new NextRequest("http://localhost:3000/api/backend/api/admin/projects/p1", {
      method,
      headers: { origin: "http://localhost:3000" },
      ...(method === "PATCH" ? { body: JSON.stringify({ featured: true }) } : {}),
    });

    const response = await handler(request, {
      params: Promise.resolve({ path: ["api", "admin", "projects", "p1"] }),
    });

    expect(response.status).toBe(204);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method });
  });

  it("keeps the OPTIONS preflight response available", () => {
    expect(OPTIONS().status).toBe(204);
  });
});
