import type { NextRequest } from "next/server";

/**
 * Campaign short link: /24 always points at the anniversary landing page, so
 * the printed link stays short and can be repointed here without reprinting.
 * The host comes from the forwarded headers so the redirect never leaks the
 * server's internal address behind a proxy.
 */
export function GET(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  const location = host ? `${proto}://${host}/` : "/";

  return new Response(null, { status: 307, headers: { location } });
}
