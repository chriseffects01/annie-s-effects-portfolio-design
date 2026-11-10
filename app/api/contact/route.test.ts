import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const validPayload = {
  name: "Alex Morgan",
  email: "alex@example.com",
  subject: "A project inquiry",
  message: "I would love to talk about a project.",
  website: "",
};

function submit(payload: unknown) {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
}

describe("POST /api/contact", () => {
  it("rejects missing and malformed fields", async () => {
    const response = await submit({ ...validPayload, email: "not-an-email" });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      error: { code: "INVALID_SUBMISSION" },
    });
  });

  it("rejects submissions that fill the spam honeypot", async () => {
    const response = await submit({
      ...validPayload,
      website: "https://spam.example",
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      error: { code: "SPAM_DETECTED" },
    });
  });

  it("does not claim persistence when no message store is configured", async () => {
    const response = await submit(validPayload);

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      error: { code: "PERSISTENCE_NOT_CONFIGURED" },
    });
  });

  it("logs a validated JSON payload in development only", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const response = await submit({
      ...validPayload,
      name: "  Alex Morgan\u0000  ",
      email: "ALEX@EXAMPLE.COM",
      message: "A project idea.\u0000",
    });

    expect(response.status).toBe(503);
    expect(log).toHaveBeenCalledOnce();
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Alex Morgan",
        email: "alex@example.com",
        subject: "A project inquiry",
        message: "A project idea.",
        isRead: false,
      }),
    );
    const loggedMessage = log.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(new Date(String(loggedMessage.createdAt)).toISOString()).toBe(
      loggedMessage.createdAt,
    );

    vi.stubEnv("NODE_ENV", "production");
    log.mockClear();
    await submit(validPayload);
    expect(log).not.toHaveBeenCalled();
  });
});
