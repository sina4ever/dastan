import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { renderInstallPageHtml } from "../../../../scripts/grok-pwa-shared.mjs";

export function GET(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const from = url.searchParams.get("from") || `/${url.search}`;
  const template = readFileSync(join(process.cwd(), "scripts/install-page.html"), "utf8");
  const html = renderInstallPageHtml(template, { host, url: from });
  return new NextResponse(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}
