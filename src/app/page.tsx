import { Suspense } from "react";
import { HomePage } from "@/components/market/home-page";

export default function Page() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-muted">در حال چیدن ویترین…</p>}>
      <HomePage />
    </Suspense>
  );
}
