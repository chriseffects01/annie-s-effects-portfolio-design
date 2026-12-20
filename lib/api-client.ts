export type ApiError = Error & { status?: number; code?: string };
export type ApiRequestOptions = {
  timeoutMs?: number;
  dispatchUnauthorized?: boolean;
};

type ApiEnvelope<T> = { success: true; data: T };

const API_PREFIX = "/api/backend";

function apiBaseUrl() {
  if (typeof window !== "undefined") return API_PREFIX;
  const url = process.env.ANNIE_API_URL;
  if (!url) throw new Error("ANNIE_API_URL is not configured.");
  return url.replace(/\/$/, "");
}

async function performApiRequest<T>(
  path: string,
  init: RequestInit = {},
  dispatchUnauthorized = true,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/api/${path.replace(/^\//, "")}`, {
      ...init,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw Object.assign(new Error("The service is temporarily unavailable. Please try again."), {
      code: "NETWORK_ERROR",
    }) as ApiError;
  }

  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (
      response.status === 401 &&
      dispatchUnauthorized &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new Event("annie:unauthorized"));
    }
    const envelope = result as { error?: { code?: string; message?: string } } | null;
    throw Object.assign(
      new Error(envelope?.error?.message ?? "The request could not be completed."),
      { status: response.status, code: envelope?.error?.code },
    ) as ApiError;
  }

  if (
    typeof result !== "object" || result === null ||
    !("success" in result) || result.success !== true || !("data" in result)
  ) {
    throw Object.assign(new Error("The service returned an unexpected response."), {
      code: "INVALID_RESPONSE",
    }) as ApiError;
  }

  return (result as ApiEnvelope<T>).data;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  options: ApiRequestOptions = {},
): Promise<T> {
  if (options.timeoutMs === undefined) {
    return performApiRequest(path, init, options.dispatchUnauthorized);
  }

  const timeoutController = new AbortController();
  const signal = init.signal
    ? AbortSignal.any([init.signal, timeoutController.signal])
    : timeoutController.signal;
  let timedOut = false;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let rejectTimeout: (reason: ApiError) => void = () => undefined;
  const timeoutError = Object.assign(
    new Error("Session verification timed out. Please try again."),
    { code: "REQUEST_TIMEOUT" },
  ) as ApiError;
  const timeout = new Promise<never>((_, reject) => {
    rejectTimeout = reject;
    timeoutId = setTimeout(() => {
      timedOut = true;
      timeoutController.abort();
      rejectTimeout(timeoutError);
    }, options.timeoutMs);
  });

  try {
    return await Promise.race<T>([
      performApiRequest(
        path,
        { ...init, signal },
        options.dispatchUnauthorized,
      ),
      timeout,
    ]);
  } catch (error) {
    if (timedOut) throw timeoutError;
    throw error;
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  }
}
