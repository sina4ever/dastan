export const CATEGORIES = [
  { id: "torshi", label: "ترشی و شور" },
  { id: "sweet", label: "شیرینی و مربا" },
  { id: "herbal", label: "عطاری و دم‌نوش" },
  { id: "jewel", label: "زیورآلات دست‌ساز" },
  { id: "textile", label: "پارچه و بافت" },
  { id: "home", label: "خانه و سرامیک" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const CITIES = [
  "تهران",
  "کرج",
  "اصفهان",
  "شیراز",
  "تبریز",
  "رشت",
  "یزد",
  "مشهد",
  "همدان",
  "اهواز",
] as const;

export type HomeSort = "new" | "low" | "high";

export type HomeSearch = {
  q: string;
  cat: "all" | CategoryId;
  city: string;
  sort: HomeSort;
};

export const homeSearchDefaults: HomeSearch = {
  q: "",
  cat: "all",
  city: "all",
  sort: "new",
};

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORIES.some((item) => item.id === value);
}

export function categoryLabel(id: CategoryId) {
  return CATEGORIES.find((item) => item.id === id)?.label ?? id;
}

export const ATELIER = [
  { src: "/products/torshi.jpg", label: "ترشی" },
  { src: "/products/lavashak.jpg", label: "لواشک" },
  { src: "/products/shirini.jpg", label: "شیرینی" },
  { src: "/products/jam.jpg", label: "مربا" },
  { src: "/products/herbs.jpg", label: "عطاری" },
  { src: "/products/saffron.jpg", label: "زعفران" },
  { src: "/products/bracelet.jpg", label: "دستبند" },
  { src: "/products/necklace.jpg", label: "گردنبند" },
  { src: "/products/kilim.jpg", label: "گلیم" },
  { src: "/products/knit.jpg", label: "بافت" },
  { src: "/products/ceramic.jpg", label: "سرامیک" },
  { src: "/products/soap.jpg", label: "صابون" },
] as const;

export const fieldClass =
  "min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base text-ink placeholder:text-muted";

export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-clay px-5 font-medium text-surface transition-colors hover:bg-clay-deep disabled:cursor-not-allowed disabled:opacity-50";

export const btnGhost =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50";
