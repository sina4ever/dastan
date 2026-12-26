"use client";

import { useSearchParams } from "next/navigation";
import { ListingCard } from "@/components/market/card";
import {
  btnGhost,
  btnPrimary,
  CATEGORIES,
  CITIES,
  categoryLabel,
  fieldClass,
  homeSearchDefaults,
  type HomeSearch,
  type HomeSort,
} from "@/lib/market/catalog";
import { fold } from "@/lib/market/format";
import { homeHref, parseHomeSearch, postHref } from "@/lib/market/hrefs";
import { Link, useAppRouter } from "@/lib/market/nav";
import { useMarket } from "@/lib/market/store";
import { cn } from "@/lib/cn";

export function HomePage() {
  const params = useSearchParams();
  const search = parseHomeSearch(params);
  const router = useAppRouter();
  const listings = useMarket((state) => state.listings);
  const users = useMarket((state) => state.users);

  function patch(partial: Partial<HomeSearch>) {
    router.push(homeHref({ ...search, ...partial }), { scroll: false });
  }

  const query = fold(search.q);
  const visible = listings
    .filter((listing) => {
      if (search.cat !== "all" && listing.category !== search.cat) return false;
      if (search.city !== "all" && listing.city !== search.city) return false;
      if (!query) return true;
      const seller = users.find((user) => user.id === listing.sellerId);
      const blob = fold(
        `${listing.title} ${listing.description} ${listing.city} ${listing.area} ${seller?.name ?? ""} ${categoryLabel(listing.category)}`,
      );
      return blob.includes(query);
    })
    .sort((a, b) => {
      if (search.sort === "low") return a.price - b.price;
      if (search.sort === "high") return b.price - a.price;
      return b.createdAt - a.createdAt;
    });

  const filtered = search.q || search.cat !== "all" || search.city !== "all" || search.sort !== "new";

  return (
    <div>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-4 px-4 py-4 sm:px-6 sm:py-6 lg:grid-cols-2 lg:gap-8 lg:py-6">
        <div>
          <div className="flex items-start gap-3">
            <img
              src="/products/hero.jpg"
              alt="میز خانه با ترشی، لواشک، شیرینی و پارچهٔ دست‌باف"
              className="size-24 shrink-0 rounded-2xl border border-line object-cover lg:hidden drift-in"
            />
            <div className="min-w-0">
              <p className="text-sm text-moss">بازار خانگی، نه ویترین فروشگاهی</p>
              <h1 className="mt-1 font-display text-[1.55rem] leading-[1.25] sm:mt-2 sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
                هر چیزی که توی خانه درست می‌کنی، این‌جا یک ویترین دارد.
              </h1>
            </div>
          </div>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            ترشی، شیرینی، عطاری، زیورآلات و پارچهٔ دست‌ساز. آگهی‌ات را می‌گذاری؛ خریدار شماره‌ات را می‌بیند و
            مستقیم با خودت حرف می‌زند.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={postHref()} className={btnPrimary}>
              ثبت آگهی
            </Link>
            <a href="#vitrin" className={btnGhost}>
              دیدن ویترین
            </a>
          </div>
          <ul className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3">
            {[
              ["مستقیم", "شمارهٔ سازنده، بدون واسطه"],
              ["بدون پرداخت", "سبد و درگاه این‌جا نیست"],
              ["فقط خانگی", "دست‌ساز، خوراکی، کارِ خانه"],
            ].map(([title, body]) => (
              <li key={title} className="min-w-0">
                <p className="text-sm font-medium leading-tight">{title}</p>
                <p className="mt-1 text-[11px] leading-snug text-muted sm:text-sm">{body}</p>
              </li>
            ))}
          </ul>
        </div>
        <figure className="hidden lg:block">
          <img
            src="/products/hero.jpg"
            alt="میز خانه با ترشی، لواشک، شیرینی و پارچهٔ دست‌باف"
            className="aspect-[16/10] w-full rounded-3xl border border-line object-cover drift-in"
          />
          <figcaption className="mt-2 text-sm text-muted">
            میز کارِ خانه؛ خوراکی و دست‌ساز کنار هم، نه در قفسهٔ فروشگاه.
          </figcaption>
        </figure>
      </section>

      <section id="vitrin" className="mx-auto w-full max-w-6xl scroll-mt-36 px-4 sm:px-6">
        <div className="stall-row -mx-4 flex gap-2 overflow-x-auto px-4 pb-3 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
          <FilterChip active={search.cat === "all"} onClick={() => patch({ cat: "all" })}>
            همه
          </FilterChip>
          {CATEGORIES.map((item) => (
            <FilterChip
              key={item.id}
              active={search.cat === item.id}
              onClick={() => patch({ cat: item.id })}
            >
              {item.label}
            </FilterChip>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block min-w-0 flex-1">
            <span className="mb-1 block text-sm text-muted">شهر</span>
            <select
              className={fieldClass}
              value={search.city}
              onChange={(event) => patch({ city: event.target.value })}
            >
              <option value="all">همهٔ شهرها</option>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-0 flex-1">
            <span className="mb-1 block text-sm text-muted">چینش</span>
            <select
              className={fieldClass}
              value={search.sort}
              onChange={(event) => patch({ sort: event.target.value as HomeSort })}
            >
              <option value="new">تازه‌ترین</option>
              <option value="low">ارزان‌تر</option>
              <option value="high">گران‌تر</option>
            </select>
          </label>
        </div>

        <p className="mt-3 text-sm text-muted">
          {new Intl.NumberFormat("fa-IR").format(visible.length)} آگهی
          {search.cat !== "all" ? ` در ${categoryLabel(search.cat)}` : ""}
          {search.city !== "all" ? `، ${search.city}` : ""}
        </p>

        {visible.length === 0 ? (
          <div className="mt-4">
            <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
              <p className="font-display text-3xl">چیزی با این مشخصات نیست</p>
              <p className="mx-auto mt-2 max-w-md text-muted">
                جستجو یا شهر را عوض کن، یا خودت اولین آگهی این دسته را بگذار.
              </p>
              {filtered ? (
                <button
                  type="button"
                  className={cn(btnGhost, "mt-6")}
                  onClick={() => router.push(homeHref(homeSearchDefaults))}
                >
                  پاک کردن فیلتر
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((listing, index) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                delay={Math.min(index, 6) * 70}
                seller={users.find((user) => user.id === listing.sellerId)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto mt-12 w-full max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl border border-line bg-surface px-6 py-8 md:flex md:items-center md:justify-between md:gap-8 md:px-10">
          <div>
            <h2 className="font-display text-3xl leading-tight">
              اگر توی خانه چیزی درست می‌کنی، ویترین این‌جاست.
            </h2>
            <p className="mt-2 max-w-xl text-muted">
              نام، کالا، عکس. آگهی همان لحظه بین بقیه می‌نشیند و شمارهٔ تو فقط وقتی دیده می‌شود که کسی
              دکمه‌اش را بزند.
            </p>
          </div>
          <Link href={postHref()} className={cn(btnPrimary, "mt-6 shrink-0 md:mt-0")}>
            شروع ثبت آگهی
          </Link>
        </div>
      </section>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "chip min-h-11 shrink-0 rounded-full border px-4",
        active ? "border-ink bg-ink text-surface" : "border-line bg-surface text-ink",
      )}
    >
      {children}
    </button>
  );
}
