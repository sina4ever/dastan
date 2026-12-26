const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function formatPrice(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

export function formatDay(ts: number) {
  return new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
  }).format(new Date(ts));
}

export function toLatinDigits(raw: string) {
  return raw
    .replace(/[۰-۹]/g, (ch) => String(PERSIAN_DIGITS.indexOf(ch)))
    .replace(/[٠-٩]/g, (ch) => String("٠١٢٣٤٥٦٧٨٩".indexOf(ch)));
}

export function normalizePhone(raw: string) {
  let digits = toLatinDigits(raw).replace(/[^\d]/g, "");
  if (digits.startsWith("989")) digits = `0${digits.slice(2)}`;
  else if (digits.startsWith("98")) digits = `0${digits.slice(2)}`;
  else if (digits.startsWith("9") && digits.length === 10) digits = `0${digits}`;
  return digits;
}

export function isPhone(phone: string) {
  return /^09\d{9}$/.test(phone);
}

export function formatPhone(phone: string) {
  const digits = normalizePhone(phone);
  const grouped =
    digits.length === 11
      ? `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
      : digits;
  return grouped.replace(/\d/g, (n) => PERSIAN_DIGITS[Number(n)] ?? n);
}

export function fold(value: string) {
  return toLatinDigits(value)
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function digitsOnly(raw: string) {
  return toLatinDigits(raw).replace(/[^\d]/g, "");
}
