"use client";

import { ImagePlus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ATELIER,
  btnPrimary,
  CATEGORIES,
  CITIES,
  fieldClass,
  isCategoryId,
  type CategoryId,
} from "@/lib/market/catalog";
import { digitsOnly, isPhone, normalizePhone } from "@/lib/market/format";
import { listingHref } from "@/lib/market/hrefs";
import { fileToDataUrl } from "@/lib/market/image";
import { Link, useAppRouter } from "@/lib/market/nav";
import { useMarket, useSessionUser } from "@/lib/market/store";
import { cn } from "@/lib/cn";

export function PostPage() {
  const id = useSearchParams().get("id") ?? "";
  const router = useAppRouter();
  const session = useSessionUser();
  const hydrated = useMarket((state) => state.hydrated);
  const listings = useMarket((state) => state.listings);
  const register = useMarket((state) => state.register);
  const upsertListing = useMarket((state) => state.upsertListing);
  const existing = id ? listings.find((item) => item.id === id) : undefined;

  const [name, setName] = useState("");
  const [accountPhone, setAccountPhone] = useState("");
  const [accountCity, setAccountCity] = useState<string>(CITIES[0]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategoryId | "">("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState<string>(CITIES[0]);
  const [area, setArea] = useState("");
  const [unit, setUnit] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    document.title = id ? "ویرایش آگهی | دستان" : "ثبت آگهی | دستان";
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const found = useMarket.getState().listings.find((item) => item.id === id);
    if (!found) return;
    setTitle(found.title);
    setCategory(found.category);
    setDescription(found.description);
    setPrice(String(found.price));
    setCity(found.city);
    setArea(found.area);
    setUnit(found.unit);
    setImage(found.image);
  }, [id, hydrated]);

  const priceNumber = Number(digitsOnly(price));
  const missing = Boolean(id && hydrated && !existing);
  const blocked = Boolean(id && hydrated && existing && (!session || existing.sellerId !== session.id));
  const waitingForEdit = Boolean(id && !hydrated);

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("فقط عکس می‌توانی بگذاری.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const data = await fileToDataUrl(file);
      setImage(data);
    } catch {
      setError("این عکس باز نشد. یکی دیگر را امتحان کن.");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    if (existing && (!session || existing.sellerId !== session.id)) {
      setError("این آگهی مال تو نیست.");
      return;
    }
    let sellerId = session?.id ?? "";
    if (!session) {
      const trimmed = name.trim();
      const normalized = normalizePhone(accountPhone);
      if (trimmed.length < 2) {
        setError("برای منتشر شدن آگهی، اول نامت را بنویس.");
        return;
      }
      if (!isPhone(normalized)) {
        setError("شماره موبایل درست نیست.");
        return;
      }
      const created = register({ name: trimmed, phone: normalized, city: accountCity });
      if (!created.ok) {
        setError("این شماره قبلاً حساب دارد. از صفحهٔ ورود وارد شو و دوباره آگهی را بگذار.");
        return;
      }
      sellerId = created.user.id;
    }
    if (title.trim().length < 3) {
      setError("عنوان را کمی روشن‌تر بنویس.");
      return;
    }
    if (!category || !isCategoryId(category)) {
      setError("یک دسته انتخاب کن.");
      return;
    }
    if (description.trim().length < 20) {
      setError("توضیح خیلی کوتاه است. بگو چه هست، چقدر است و چطور به دست خریدار می‌رسد.");
      return;
    }
    if (!Number.isFinite(priceNumber) || priceNumber < 1000) {
      setError("قیمت را به تومان بنویس.");
      return;
    }
    if (!image) {
      setError("یک عکس لازم است. از خودت بگذار یا از نمونه‌ها یکی را بردار.");
      return;
    }
    const listingId = upsertListing(
      {
        title: title.trim(),
        description: description.trim(),
        price: priceNumber,
        category,
        city,
        area: area.trim(),
        unit: unit.trim(),
        image,
      },
      sellerId,
      existing?.id,
    );
    router.push(listingHref(listingId, true));
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <p className="text-sm text-moss">{id ? "ویرایش" : "آگهی تازه"}</p>
      <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
        {id ? "همین آگهی را درست کن" : "کارت را بگذار روی ویترین"}
      </h1>
      <p className="mt-3 text-muted">
        همهٔ این صفحه یک فرم است. بعد از ثبت، آگهی همان لحظه برای بقیه دیده می‌شود.
      </p>

      {waitingForEdit ? (
        <p className="mt-6 text-muted">در حال باز کردن آگهی…</p>
      ) : missing ? (
        <p className="mt-6 text-clay">این آگهی پیدا نشد.</p>
      ) : blocked ? (
        <div className="mt-6">
          <p className="text-clay">این آگهی برای حساب دیگری است. با همان شماره وارد شو.</p>
          <Link href="/me" className={cn(btnPrimary, "mt-4")}>
            رفتن به ورود
          </Link>
        </div>
      ) : (
        <form
          className="mt-8 grid gap-8"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          {!hydrated ? (
            <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
              در حال خواندن حساب…
            </p>
          ) : !session ? (
            <section className="grid gap-3 rounded-3xl border border-line bg-surface p-4 sm:p-5">
              <h2 className="font-display text-2xl">تو کیستی</h2>
              <p className="text-sm text-muted">همین‌جا حسابت ساخته می‌شود. لازم نیست صفحهٔ دیگری بروی.</p>
              <label className="grid gap-1">
                <span className="text-sm text-muted">نام</span>
                <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-sm text-muted">موبایل</span>
                  <input
                    className={fieldClass}
                    dir="ltr"
                    inputMode="tel"
                    placeholder="0912xxxxxxx"
                    value={accountPhone}
                    onChange={(event) => setAccountPhone(event.target.value)}
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-sm text-muted">شهر تو</span>
                  <select
                    className={fieldClass}
                    value={accountCity}
                    onChange={(event) => setAccountCity(event.target.value)}
                  >
                    {CITIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>
          ) : (
            <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
              منتشر می‌شود به نام <span className="font-medium">{session.name}</span>
              <span className="text-muted"> · {session.city}</span>
            </p>
          )}

          <section className="grid gap-3">
            <h2 className="font-display text-2xl">کالا</h2>
            <label className="grid gap-1">
              <span className="text-sm text-muted">عنوان</span>
              <input
                className={fieldClass}
                value={title}
                maxLength={80}
                placeholder="مثلاً مربای به، شیشه نیم‌کیلویی"
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            <div>
              <p className="mb-2 text-sm text-muted">دسته</p>
              <div role="radiogroup" aria-label="دسته‌بندی" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORIES.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setCategory(item.id)}
                      className={cn(
                        "min-h-11 rounded-2xl border px-3 text-start",
                        active ? "border-ink bg-ink text-surface" : "border-line bg-surface",
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="grid gap-1">
              <span className="text-sm text-muted">توضیح</span>
              <textarea
                className={cn(fieldClass, "min-h-36 py-3")}
                value={description}
                maxLength={800}
                placeholder="چه چیزی است، چطور درستش کردی، وزن یا اندازه، و تحویل یا پست."
                onChange={(event) => setDescription(event.target.value)}
              />
              <span className="text-sm text-muted">حداقل ۲۰ حرف. خریدار با همین متن تصمیم می‌گیرد زنگ بزند.</span>
            </label>
          </section>

          <section className="grid gap-3">
            <h2 className="font-display text-2xl">قیمت و شهر</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="text-sm text-muted">قیمت به تومان</span>
                <input
                  className={fieldClass}
                  dir="ltr"
                  inputMode="numeric"
                  placeholder="150000"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />
                {priceNumber >= 1000 ? (
                  <span className="text-sm text-muted tabular-nums">
                    {new Intl.NumberFormat("fa-IR").format(priceNumber)} تومان
                  </span>
                ) : null}
              </label>
              <label className="grid gap-1">
                <span className="text-sm text-muted">واحد، اگر لازم است</span>
                <input
                  className={fieldClass}
                  placeholder="هر شیشه ۷۰۰ گرم"
                  value={unit}
                  onChange={(event) => setUnit(event.target.value)}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-sm text-muted">شهر آگهی</span>
                <select className={fieldClass} value={city} onChange={(event) => setCity(event.target.value)}>
                  {CITIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1">
                <span className="text-sm text-muted">محله، اختیاری</span>
                <input className={fieldClass} value={area} onChange={(event) => setArea(event.target.value)} />
              </label>
            </div>
          </section>

          <section className="grid gap-3">
            <h2 className="font-display text-2xl">عکس</h2>
            <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-surface px-4 py-5 text-center">
              <ImagePlus className="size-5" aria-hidden />
              <span>{uploading ? "در حال آماده‌کردن عکس…" : "عکس خودت را بگذار"}</span>
              <span className="text-sm text-muted">اگر هنوز عکس نداری، از نمونه‌های پایین یکی را بردار.</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => void onFile(event.target.files?.[0])}
              />
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {ATELIER.map((shot) => {
                const active = image === shot.src;
                return (
                  <button
                    key={shot.src}
                    type="button"
                    aria-pressed={active}
                    aria-label={shot.label}
                    onClick={() => setImage(shot.src)}
                    className={cn(
                      "overflow-hidden rounded-xl border",
                      active ? "border-clay ring-2 ring-clay" : "border-line",
                    )}
                  >
                    <img src={shot.src} alt="" className="aspect-square w-full object-cover" />
                  </button>
                );
              })}
            </div>
            {image.startsWith("data:") ? (
              <img src={image} alt="پیش‌نمایش عکس آگهی" className="aspect-square w-40 rounded-2xl object-cover" />
            ) : null}
          </section>

          {error ? (
            <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-clay" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className={btnPrimary} disabled={uploading || !hydrated}>
            {existing ? "ذخیرهٔ ویرایش" : "انتشار روی ویترین"}
          </button>
        </form>
      )}
    </div>
  );
}
