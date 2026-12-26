import { Suspense } from "react";
import { PostPage } from "@/components/market/post-page";

export default function Page() {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-muted">در حال باز کردن فرم…</p>}>
      <PostPage />
    </Suspense>
  );
}
