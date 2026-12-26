import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/market/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "دستان | بازار محصولات خانگی",
    template: "%s | دستان",
  },
  description:
    "ویترین محصولات دست‌ساز و خانگی. آگهی بگذار، شماره بگذار، خریدار مستقیم با خودت حرف می‌زند.",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  openGraph: {
    title: "دستان",
    description: "ویترین محصولات دست‌ساز و خانگی. خریدار مستقیم با سازنده حرف می‌زند.",
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
    locale: "fa_IR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f3eee6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Lalezar&family=Vazirmatn:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
