import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (request.method !== "GET") return NextResponse.next();

  const { pathname, searchParams } = request.nextUrl;
  const install = searchParams.get("install");
  const platform = (searchParams.get("platform") ?? "").toLowerCase();
  const isDocument =
    !pathname.startsWith("/__grok/") &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/_next/") &&
    !/\.[a-z0-9]+$/i.test(pathname);
  const accept = request.headers.get("accept") ?? "";
  const wantsHtml = accept === "" || accept.includes("text/html") || accept.includes("*/*");

  if (
    isDocument &&
    wantsHtml &&
    (install === "1" || install === "true") &&
    platform === "ios"
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/grok-install";
    url.searchParams.set("from", `${pathname}${request.nextUrl.search}`);
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
