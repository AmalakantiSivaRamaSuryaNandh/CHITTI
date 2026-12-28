import { NextRequest, NextResponse } from "next/server";
export function proxy(r: NextRequest) {
  const host = r.headers.get("host") || "";
  const origin = r.headers.get("origin");
  if (
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    (origin && origin !== "http://" + host && origin !== "https://" + host) ||
    (r.headers.get("sec-fetch-site") === "cross-site" &&
      r.nextUrl.pathname.startsWith("/api"))
  )
    return new NextResponse("Local access only", { status: 403 });
  const size = Number(r.headers.get("content-length") || 0);
  const limit =
    r.nextUrl.pathname === "/api/recovery"
      ? 27000000
      : r.headers.get("content-type")?.startsWith("multipart/form-data")
        ? 10500000
        : 2000000;
  if (size > limit)
    return new NextResponse("Request too large", { status: 413 });
  if (
    r.nextUrl.pathname.startsWith("/api/") &&
    !["GET", "HEAD"].includes(r.method) &&
    !origin &&
    !r.headers.has("x-chitti") &&
    !r.headers.has("x-confirm")
  )
    return new NextResponse("Local requests only", { status: 403 });
  const res = NextResponse.next();
  res.headers.set(
    "Content-Security-Policy",
    "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
  );
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
