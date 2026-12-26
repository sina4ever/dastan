import { Suspense } from "react";
import { ListingPage } from "@/components/market/listing-page";

export default function Page() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-muted">در حال باز کردن آگهی…</p>}>
      <ListingPage />
    </Suspense>
  );
}
