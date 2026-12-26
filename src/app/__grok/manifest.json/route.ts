import { NextResponse } from "next/server";
import { renderWebManifest } from "../../../../scripts/grok-pwa-shared.mjs";

export function GET(request: Request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  return new NextResponse(renderWebManifest(host), {
    headers: {
      "content-type": "application/manifest+json; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}
