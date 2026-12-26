import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { AppShell } from "@/components/market/shell";
import {
  GROK_EXTENSIONS_SCRIPT_SRC,
  readGrokExtensionsEnabled,
  readGrokProjectId,
} from "../../scripts/grok-pwa-shared.mjs";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "دستان | بازار محصولات خانگی",
    template: "%s | دستان",
  },
  description:
    "ویترین محصولات دست‌ساز و خانگی. آگهی بگذار، شماره بگذار، خریدار مستقیم با خودت حرف می‌زند.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/__grok/icon-180.png",
  },
  manifest: "/__grok/manifest.webmanifest",
  openGraph: {
    title: "دستان",
    description: "ویترین محصولات دست‌ساز و خانگی. خریدار مستقیم با سازنده حرف می‌زند.",
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
    locale: "fa_IR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f3eee6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const projectId = readGrokProjectId();
  const extensions = readGrokExtensionsEnabled();

  return (
    <html lang="fa" dir="rtl" className="antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Lalezar&family=Vazirmatn:wght@400;500;600;700&display=swap"
        />
        {projectId ? <meta name="grok-project-id" content={projectId} /> : null}
      </head>
      <body>
        {extensions ? (
          <Script src={GROK_EXTENSIONS_SCRIPT_SRC} data-project-id={projectId || undefined} strategy="afterInteractive" />
        ) : null}
        <PreviewHostBridge />
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}