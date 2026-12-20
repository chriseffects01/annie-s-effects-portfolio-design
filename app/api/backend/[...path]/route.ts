import { NextRequest, NextResponse } from "next/server";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: NextRequest, context: RouteContext) {
  const baseUrl = process.env.ANNIE_API_URL?.replace(/\/$/, "");
  if (!baseUrl) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "The service is temporarily unavailable.",
        },
      },
      { status: 503 },
    );
  }

  const { path } = await context.params;
  const apiPath = path[0] === "api" ? path.slice(1) : path;
  const upstreamUrl = new URL(
    `/api/${apiPath.map(encodeURIComponent).join("/")}`,
    baseUrl,
  );
  upstreamUrl.search = request.nextUrl.search;
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const cookie = request.headers.get("cookie");
  const origin = request.headers.get("origin");
  const proxySecret = process.env.ANNIE_BACKEND_PROXY_SECRET;
  const vercelClientIp = request.headers.get("x-forwarded-for");
  if (contentType) headers.set("content-type", contentType);
  if (cookie) headers.set("cookie", cookie);
  if (origin) headers.set("origin", origin);
  if (proxySecret && vercelClientIp) {
    headers.set("x-annie-proxy-secret", proxySecret);
    headers.set("x-annie-client-ip", vercelClientIp);
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body: request.method === "GET" ? undefined : await request.text(),
      cache: "no-store",
    });
    const responseHeaders = new Headers();
    const responseType = upstream.headers.get("content-type");
    const setCookie = upstream.headers
      .get("set-cookie")
      ?.replace(/Path=\/api\/admin/gi, "Path=/api/backend/api/admin");
    if (responseType) responseHeaders.set("content-type", responseType);
    if (setCookie) responseHeaders.set("set-cookie", setCookie);
    const body = [204, 205, 304].includes(upstream.status)
      ? null
      : await upstream.arrayBuffer();
    return new NextResponse(body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UPSTREAM_UNAVAILABLE",
          message: "The service is temporarily unavailable. Please try again.",
        },
      },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = () => new NextResponse(null, { status: 204 });
