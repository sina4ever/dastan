import { btnPrimary } from "@/lib/market/catalog";
import { Link } from "@/lib/market/nav";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16">
      <h1 className="font-display text-4xl">این صفحه نیست</h1>
      <p className="mt-3 text-muted">نشانی را عوض کن، یا برگرد به ویترین.</p>
      <Link href="/" className={`${btnPrimary} mt-6`}>
        برگشت به ویترین
      </Link>
    </div>
  );
}
