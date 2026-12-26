import { CITIES, homeSearchDefaults, isCategoryId, type HomeSearch, type HomeSort } from "@/lib/market/catalog";

export function homeHref(search: Partial<HomeSearch> = {}): string {
  const merged: HomeSearch = { ...homeSearchDefaults, ...search };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.cat !== "all") params.set("cat", merged.cat);
  if (merged.city !== "all") params.set("city", merged.city);
  if (merged.sort !== "new") params.set("sort", merged.sort);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export function postHref(id = "") {
  return id ? `/post?id=${encodeURIComponent(id)}` : "/post";
}

export function listingHref(id: string, fresh = false) {
  return fresh ? `/l/${encodeURIComponent(id)}?fresh=1` : `/l/${encodeURIComponent(id)}`;
}

export function parseHomeSearch(search: { get(name: string): string | null }): HomeSearch {
  const q = search.get("q") ?? "";
  const catRaw = search.get("cat") ?? "all";
  const cityRaw = search.get("city") ?? "all";
  const sortRaw = search.get("sort");
  const sort: HomeSort = sortRaw === "low" || sortRaw === "high" ? sortRaw : "new";
  return {
    q,
    cat: catRaw !== "all" && isCategoryId(catRaw) ? catRaw : "all",
    city: cityRaw === "all" || CITIES.includes(cityRaw as (typeof CITIES)[number]) ? cityRaw : "all",
    sort,
  };
}
