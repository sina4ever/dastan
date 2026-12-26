"use client";

import { btnPrimary } from "@/lib/market/catalog";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 text-center">
      <h1 className="font-display text-4xl">این صفحه درست باز نشد</h1>
      <p className="mt-3 break-words text-muted">{error.message || "خطای ناشناخته"}</p>
      <button type="button" onClick={reset} className={`${btnPrimary} mt-6`}>
        تلاش دوباره
      </button>
    </div>
  );
}
