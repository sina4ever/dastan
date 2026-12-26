"use client";

import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { ListingCard } from "@/components/market/card";
import { btnGhost, btnPrimary, CITIES, fieldClass } from "@/lib/market/catalog";
import { formatPhone, isPhone, normalizePhone } from "@/lib/market/format";
import { homeHref, listingHref, postHref } from "@/lib/market/hrefs";
import { Link } from "@/lib/market/nav";
import { useMarket, useSessionUser } from "@/lib/market/store";
import { cn } from "@/lib/cn";

export function MePage() {
  const session = useSessionUser();
  const listings = useMarket((state) => state.listings);
  const users = useMarket((state) => state.users);
  const savedIds = useMarket((state) => state.savedIds);
  const login = useMarket((state) => state.login);
  const register = useMarket((state) => state.register);
  const logout = useMarket((state) => state.logout);
  const removeListing = useMarket((state) => state.removeListing);
  const setSold = useMarket((state) => state.setSold);
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>(CITIES[0]);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [tab, setTab] = useState<"mine" | "saved">("mine");

  useEffect(() => {
    document.title = "حساب من | دستان";
  }, []);

  function submit() {
    const normalized = normalizePhone(phone);
    if (!isPhone(normalized)) {
      setError("شماره باید ۱۱ رقم و با ۰۹ شروع شود.");
      return;
    }
    if (mode === "login") {
      const result = login(normalized);
      if (!result.ok) {
        setError("با این شماره حسابی نیست. ثبت‌نام کن.");
        setMode("register");
        return;
      }
      setError("");
      return;
    }
    if (name.trim().length < 2) {
      setError("نام را بنویس.");
      return;
    }
    const result = register({ name: name.trim(), phone: normalized, city });
    if (!result.ok) {
      setError("این شماره قبلاً ثبت شده. برو روی ورود.");
      setMode("login");
      return;
    }
    setError("");
  }

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
        <h1 className="font-display text-4xl leading-tight">ورود به دستان</h1>
        <p className="mt-3 text-muted">
          برای گذاشتن آگهی یا دیدن شماره، یک نام و موبایل کافی است. حساب فقط روی همین دستگاه می‌ماند.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-full border border-line bg-surface p-1">
          <button
            type="button"
            className={cn("min-h-11 rounded-full", mode === "register" && "bg-ink text-surface")}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            ثبت‌نام
          </button>
          <button
            type="button"
            className={cn("min-h-11 rounded-full", mode === "login" && "bg-ink text-surface")}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            ورود
          </button>
        </div>
        <form
          className="mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          {mode === "register" ? (
            <label className="grid gap-1">
              <span className="text-sm text-muted">نام</span>
              <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} />
            </label>
          ) : null}
          <label className="grid gap-1">
            <span className="text-sm text-muted">موبایل</span>
            <input
              className={fieldClass}
              dir="ltr"
              inputMode="tel"
              placeholder="0912xxxxxxx"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>
          {mode === "register" ? (
            <label className="grid gap-1">
              <span className="text-sm text-muted">شهر</span>
              <select className={fieldClass} value={city} onChange={(event) => setCity(event.target.value)}>
                {CITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {error ? <p className="text-sm text-clay">{error}</p> : null}
          <button type="submit" className={btnPrimary}>
            {mode === "login" ? "ورود" : "ساخت حساب"}
          </button>
        </form>
      </div>
    );
  }

  const mine = listings.filter((item) => item.sellerId === session.id);
  const saved = listings.filter((item) => savedIds.includes(item.id));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-moss">حساب تو</p>
          <h1 className="mt-1 font-display text-4xl">{session.name}</h1>
          <p className="mt-2 text-muted">
            {session.city}
            <span aria-hidden> · </span>
            <span dir="ltr" className="inline-block tabular-nums">
              {formatPhone(session.phone)}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={postHref()} className={btnPrimary}>
            آگهی تازه
          </Link>
          <button type="button" onClick={logout} className={btnGhost}>
            <LogOut className="size-4" aria-hidden />
            خروج
          </button>
        </div>
      </div>

      <div className="mt-8 flex gap-2">
        <button
          type="button"
          className={cn(
            "min-h-11 rounded-full border px-4",
            tab === "mine" ? "border-ink bg-ink text-surface" : "border-line bg-surface",
          )}
          onClick={() => setTab("mine")}
        >
          آگهی‌های من
        </button>
        <button
          type="button"
          className={cn(
            "min-h-11 rounded-full border px-4",
            tab === "saved" ? "border-ink bg-ink text-surface" : "border-line bg-surface",
          )}
          onClick={() => setTab("saved")}
        >
          ذخیره‌ها
        </button>
      </div>

      {tab === "mine" ? (
        mine.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-surface px-6 py-12">
            <p className="font-display text-3xl">هنوز آگهی نداری</p>
            <p className="mt-2 text-muted">اولین کارت را بگذار تا روی ویترین بیاید.</p>
            <Link href={postHref()} className={cn(btnPrimary, "mt-6")}>
              ثبت آگهی
            </Link>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4">
            {mine.map((listing) => (
              <li
                key={listing.id}
                className="grid gap-4 rounded-2xl border border-line bg-surface p-3 sm:grid-cols-[8rem_1fr] sm:p-4"
              >
                <Link href={listingHref(listing.id)}>
                  <img src={listing.image} alt="" className="aspect-square w-full rounded-xl object-cover sm:w-32" />
                </Link>
                <div className="min-w-0">
                  <Link href={listingHref(listing.id)} className="text-lg">
                    {listing.title}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {listing.sold ? "فروخته شده" : "روی ویترین"}
                    <span aria-hidden> · </span>
                    {listing.city}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={postHref(listing.id)} className={btnGhost}>
                      ویرایش
                    </Link>
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() => setSold(listing.id, session.id, !listing.sold)}
                    >
                      {listing.sold ? "برگرداندن به ویترین" : "علامت فروخته شد"}
                    </button>
                    {confirmId === listing.id ? (
                      <>
                        <button
                          type="button"
                          className={btnPrimary}
                          onClick={() => {
                            removeListing(listing.id, session.id);
                            setConfirmId(null);
                          }}
                        >
                          حذف شود
                        </button>
                        <button type="button" className={btnGhost} onClick={() => setConfirmId(null)}>
                          انصراف
                        </button>
                      </>
                    ) : (
                      <button type="button" className={btnGhost} onClick={() => setConfirmId(listing.id)}>
                        حذف
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : saved.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-surface px-6 py-12">
          <p className="font-display text-3xl">چیزی ذخیره نکردی</p>
          <p className="mt-2 text-muted">روی قلب کارت‌ها بزن تا این‌جا بمانند.</p>
          <Link href={homeHref()} className={cn(btnGhost, "mt-6")}>
            رفتن به ویترین
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              seller={users.find((user) => user.id === listing.sellerId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
