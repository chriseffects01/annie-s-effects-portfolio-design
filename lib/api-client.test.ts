import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/lib/api-client";

describe("apiRequest", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("uses the same-origin proxy, includes credentials and unwraps the backend envelope", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { value: 7 } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiRequest<{ value: number }>("projects")).resolves.toEqual({ value: 7 });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/backend/api/projects",
      expect.objectContaining({ credentials: "include", cache: "no-store" }),
    );
  });

  it("standardizes backend errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: false, error: { code: "UNAUTHENTICATED", message: "Authentication is required." } }), { status: 401 }),
    ));
    await expect(apiRequest("admin/auth/session")).rejects.toMatchObject({
      message: "Authentication is required.", status: 401, code: "UNAUTHENTICATED",
    });
  });

  it("sends JSON request headers for a body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { message: "received" } }), { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await apiRequest("contact", { method: "POST", body: JSON.stringify({ name: "A" }) });
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      headers: expect.any(Headers),
      credentials: "include",
    });
    const headers = (fetchMock.mock.calls[0]?.[1] as RequestInit).headers as Headers;
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("aborts and rejects a session request that never resolves", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener(
          "abort",
          () => reject(new DOMException("Aborted", "AbortError")),
          { once: true },
        );
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const request = apiRequest(
      "admin/auth/session",
      {},
      { timeoutMs: 1_000, dispatchUnauthorized: false },
    );
    const requestAssertion = expect(request).rejects.toMatchObject({
      message: "Session verification timed out. Please try again.",
      code: "REQUEST_TIMEOUT",
    });

    await vi.advanceTimersByTimeAsync(1_000);
    await requestAssertion;
    expect((fetchMock.mock.calls[0]?.[1] as RequestInit).signal).toHaveProperty("aborted", true);
  });

  it("can suppress unauthorized events for session checks handled by the provider", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: false, error: { message: "Required" } }), { status: 401 }),
    );
    const unauthorized = vi.fn();
    window.addEventListener("annie:unauthorized", unauthorized);
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      apiRequest("admin/auth/session", {}, { dispatchUnauthorized: false }),
    ).rejects.toMatchObject({ status: 401 });
    expect(unauthorized).not.toHaveBeenCalled();
    window.removeEventListener("annie:unauthorized", unauthorized);
  });
});
