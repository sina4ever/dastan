"use client";

import { Search, UserRound } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { btnPrimary } from "@/lib/market/catalog";
import { homeHref } from "@/lib/market/hrefs";
import { Link, useAppRouter } from "@/lib/market/nav";
import { useMarket, useSessionUser } from "@/lib/market/store";

export function MarketBoot() {
  useEffect(() => {
    void useMarket.persist.rehydrate();
  }, []);
  return null;
}

function HeaderSearch() {
  const router = useAppRouter();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = useState(urlQ);

  useEffect(() => {
    setQ(urlQ);
  }, [urlQ]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    router.push(homeHref({ q: q.trim() }), { scroll: false });
    window.setTimeout(() => {
      document.getElementById("vitrin")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  return (
    <form onSubmit={onSubmit} className="min-w-0 flex-1" role="search">
      <label className="relative block">
        <span className="sr-only">جستجو در آگهی‌ها</span>
        <Search
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          suppressHydrationWarning
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="ترشی، دستبند، مربا…"
          className="min-h-11 w-full rounded-full border border-line bg-surface ps-10 pe-4 text-base text-ink placeholder:text-muted"
        />
      </label>
    </form>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const user = useSessionUser();
  const label = user ? user.name : "ورود";

  return (
    <div className="min-h-screen pb-24">
      <MarketBoot />
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="logo-dot size-2.5 rounded-full bg-clay" aria-hidden />
            <span className="font-display text-3xl leading-none">دستان</span>
          </Link>
          <div className="hidden min-w-0 flex-1 md:block">
            <Suspense fallback={<div className="min-h-11" />}>
              <HeaderSearch />
            </Suspense>
          </div>
          <nav className="ms-auto flex items-center gap-2">
            <Link
              href="/me"
              aria-label={label}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 text-ink"
            >
              <UserRound className="size-5" aria-hidden />
              <span className="hidden md:inline">{label}</span>
            </Link>
            <Link href="/post" className={btnPrimary}>
              ثبت آگهی
            </Link>
          </nav>
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 pb-3 md:hidden sm:px-6">
          <Suspense fallback={<div className="min-h-11" />}>
            <HeaderSearch />
          </Suspense>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto mt-16 w-full max-w-6xl border-t border-line px-4 py-8 sm:px-6">
        <p className="font-display text-2xl">دستان</p>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          بازار چیزهایی که توی خانه درست می‌شوند. پرداخت این‌جا انجام نمی‌شود؛ خریدار شماره را می‌بیند و
          مستقیم با سازنده حرف می‌زند.
        </p>
      </footer>
    </div>
  );
}
