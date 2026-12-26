"use client";

import { ArrowRight, Check, Copy, Heart, MapPin, Phone } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ListingCard } from "@/components/market/card";
import { btnGhost, btnPrimary, CITIES, categoryLabel, fieldClass } from "@/lib/market/catalog";
import { formatDay, formatPhone, formatPrice, isPhone, normalizePhone } from "@/lib/market/format";
import { homeHref, postHref } from "@/lib/market/hrefs";
import { Link } from "@/lib/market/nav";
import { useMarket, useSessionUser } from "@/lib/market/store";
import { cn } from "@/lib/cn";

export function ListingPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const freshParam = useSearchParams().get("fresh");
  const fresh = freshParam === "1" || freshParam === "true";
  const listings = useMarket((state) => state.listings);
  const users = useMarket((state) => state.users);
  const hydrated = useMarket((state) => state.hydrated);
  const register = useMarket((state) => state.register);
  const saved = useMarket((state) => state.savedIds.includes(id));
  const toggleSaved = useMarket((state) => state.toggleSaved);
  const session = useSessionUser();
  const listing = listings.find((item) => item.id === id);
  const seller = users.find((user) => user.id === listing?.sellerId);
  const [showPhone, setShowPhone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [banner, setBanner] = useState(fresh);
  const [gate, setGate] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>(CITIES[0]);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = listing ? `${listing.title} | دستان` : "آگهی پیدا نشد | دستان";
  }, [listing]);

  if (!hydrated && !listing) {
    return <p className="mx-auto w-full max-w-3xl px-4 py-16 text-muted sm:px-6">در حال باز کردن آگهی…</p>;
  }

  if (!listing || !seller) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-display text-4xl">این آگهی نیست</p>
        <p className="mt-3 text-muted">یا حذف شده، یا نشانی‌اش اشتباه است.</p>
        <Link href={homeHref()} className={cn(btnPrimary, "mt-6")}>
          برگشت به ویترین
        </Link>
      </div>
    );
  }

  const mine = session?.id === seller.id;
  const phoneVisible = mine || showPhone;
  const related = listings
    .filter((item) => item.id !== listing.id && item.category === listing.category && !item.sold)
    .slice(0, 3);

  function reveal() {
    if (mine || session) {
      setShowPhone(true);
      return;
    }
    setGate(true);
  }

  function submitGate() {
    const trimmed = name.trim();
    const normalized = normalizePhone(phone);
    if (trimmed.length < 2) {
      setError("نام را بنویس.");
      return;
    }
    if (!isPhone(normalized)) {
      setError("شماره باید مثل ۰۹۱۲۳۴۵۶۷۸۹ باشد.");
      return;
    }
    const result = register({ name: trimmed, phone: normalized, city });
    if (!result.ok) {
      setError("این شماره قبلاً ثبت شده. از صفحهٔ ورود وارد شو.");
      return;
    }
    setError("");
    setGate(false);
    setShowPhone(true);
  }

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(seller!.phone);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <Link href={homeHref()} className="inline-flex min-h-11 items-center gap-2 text-sm text-muted">
        <ArrowRight className="size-4" aria-hidden />
        ویترین
      </Link>

      {banner ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-moss bg-moss-soft px-4 py-3 text-moss">
          <p>آگهی‌ات روی ویترین نشست. خریدار از همین صفحه شماره‌ات را می‌بیند.</p>
          <button type="button" className="min-h-11 px-3 font-medium" onClick={() => setBanner(false)}>
            باشه
          </button>
        </div>
      ) : null}

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="drift-in overflow-hidden rounded-3xl border border-line bg-surface">
            <img
              src={listing.image}
              alt={listing.title}
              className="aspect-video w-full object-cover sm:aspect-square"
            />
          </div>
        </div>

        <div className="lg:col-span-5">
          <p className="text-sm text-moss">{categoryLabel(listing.category)}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{listing.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <MapPin className="size-4 shrink-0" aria-hidden />
            <span>
              {listing.city}
              {listing.area ? `، ${listing.area}` : ""}
              <span aria-hidden> · </span>
              {formatDay(listing.createdAt)}
            </span>
          </p>
          <p className="mt-5 text-3xl font-semibold tabular-nums">{formatPrice(listing.price)}</p>
          {listing.unit ? <p className="mt-1 text-muted">{listing.unit}</p> : null}

          <div className="mt-6 rounded-3xl border border-line bg-surface p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-moss-soft font-display text-xl text-moss">
                {seller.name.slice(0, 1)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{seller.name}</p>
                <p className="text-sm text-muted">
                  {seller.city}
                  <span aria-hidden> · </span>
                  از {formatDay(seller.joinedAt)}
                </p>
              </div>
              <button
                type="button"
                aria-pressed={saved}
                aria-label={saved ? "برداشتن از ذخیره‌ها" : "ذخیره آگهی"}
                onClick={() => toggleSaved(listing.id)}
                className="ms-auto flex size-11 items-center justify-center rounded-full border border-line"
              >
                <Heart className={cn("size-5", saved && "fill-clay text-clay")} aria-hidden />
              </button>
            </div>

            {listing.sold ? (
              <p className="mt-4 rounded-2xl bg-paper px-4 py-3 text-sm">
                این مورد فروخته شده. اگر کار مشابه می‌خواهی، باز هم می‌توانی شماره را ببینی و برای سفارش
                حرف بزنی.
              </p>
            ) : null}

            {phoneVisible ? (
              <div className="rise-in mt-4">
                <p className="text-sm text-muted">{mine ? "شمارهٔ خودت" : "شمارهٔ سازنده"}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums" dir="ltr">
                  {formatPhone(seller.phone)}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`tel:${seller.phone}`} className={btnPrimary}>
                    <Phone className="size-4" aria-hidden />
                    تماس
                  </a>
                  <button type="button" onClick={() => void copyPhone()} className={btnGhost}>
                    {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                    {copied ? "کپی شد" : "کپی شماره"}
                  </button>
                </div>
              </div>
            ) : gate ? (
              <form
                className="mt-4 grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  submitGate();
                }}
              >
                <p className="text-sm leading-relaxed">
                  برای دیدن شماره، نام و موبایلت را بگذار. همین یک‌بار حسابت را روی این دستگاه می‌سازد.
                </p>
                <label className="grid gap-1">
                  <span className="text-sm text-muted">نام</span>
                  <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} />
                </label>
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
                {error ? <p className="text-sm text-clay">{error}</p> : null}
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className={btnPrimary}>
                    ثبت و دیدن شماره
                  </button>
                  <button type="button" className={btnGhost} onClick={() => setGate(false)}>
                    انصراف
                  </button>
                </div>
              </form>
            ) : (
              <button type="button" onClick={reveal} className={cn(btnPrimary, "mt-4 w-full")}>
                <Phone className="size-4" aria-hidden />
                نمایش شمارهٔ {seller.name.split(" ")[0]}
              </button>
            )}

            <p className="mt-4 text-sm leading-relaxed text-muted">
              پرداخت داخل دستان انجام نمی‌شود. بعد از دیدن شماره، سفارش و ارسال را خودتان هماهنگ می‌کنید.
            </p>
            {mine ? (
              <Link href={postHref(listing.id)} className={cn(btnGhost, "mt-3")}>
                ویرایش آگهی
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="font-display text-3xl">دربارهٔ این کار</h2>
        <p className="mt-3 whitespace-pre-wrap text-lg leading-relaxed">{listing.description}</p>
      </section>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-3xl">از همین جنس</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                seller={users.find((user) => user.id === item.sellerId)}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
