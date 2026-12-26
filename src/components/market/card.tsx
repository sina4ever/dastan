import { Heart } from "lucide-react";
import { categoryLabel } from "@/lib/market/catalog";
import { formatPrice } from "@/lib/market/format";
import { homeHref, listingHref } from "@/lib/market/hrefs";
import { Link } from "@/lib/market/nav";
import { useMarket } from "@/lib/market/store";
import type { Listing, User } from "@/lib/market/types";
import { cn } from "@/lib/cn";

export function ListingCard({
  listing,
  seller,
  delay = 0,
}: {
  listing: Listing;
  seller?: User;
  delay?: number;
}) {
  const saved = useMarket((state) => state.savedIds.includes(listing.id));
  const toggleSaved = useMarket((state) => state.toggleSaved);

  return (
    <div className="rise-in" style={{ animationDelay: `${delay}ms` }}>
    <article className="card-lift relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? "برداشتن از ذخیره‌ها" : "ذخیره آگهی"}
        onClick={() => toggleSaved(listing.id)}
        className="absolute end-3 top-3 z-10 flex size-11 items-center justify-center rounded-full bg-surface text-ink"
      >
        <Heart className={cn("size-5", saved && "fill-clay text-clay")} aria-hidden />
      </button>
      <Link href={listingHref(listing.id)} className="flex min-w-0 flex-1 flex-col">
        <span className="relative block aspect-square overflow-hidden bg-paper">
          <img src={listing.image} alt={listing.title} className="h-full w-full object-cover" />
          {listing.sold ? (
            <span className="absolute start-3 top-3 rounded-full bg-ink px-3 py-1 text-sm text-surface">
              فروخته شد
            </span>
          ) : null}
        </span>
        <span className="flex flex-1 flex-col p-4">
          <span className="text-sm text-moss">{categoryLabel(listing.category)}</span>
          <span className="mt-1 line-clamp-2 text-lg leading-snug">{listing.title}</span>
          <span className="mt-2 text-sm text-muted">
            {seller?.name ?? "سازنده"}
            <span aria-hidden> · </span>
            {listing.city}
          </span>
          <span className="mt-3 font-medium tabular-nums">{formatPrice(listing.price)}</span>
        </span>
      </Link>
    </article>
    </div>
  );
}

export function EmptyStall({ onClear }: { onClear?: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <p className="font-display text-3xl">چیزی این‌جا نیست</p>
      <p className="mx-auto mt-2 max-w-md text-muted">
        با این ترکیب از جستجو، شهر و دسته آگهی‌ای پیدا نشد. فیلتر را بردار یا یک آگهی تازه بگذار.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {onClear ? (
          <button type="button" onClick={onClear} className="min-h-11 rounded-full border border-line bg-paper px-5">
            پاک کردن فیلتر
          </button>
        ) : (
          <Link href={homeHref()} className="min-h-11 rounded-full border border-line bg-paper px-5 leading-11">
            برگشت به ویترین
          </Link>
        )}
      </div>
    </div>
  );
}
