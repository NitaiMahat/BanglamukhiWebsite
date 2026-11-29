export type Language = "en" | "ne";
export const LANGUAGE_KEY = "bangalamukhi-language-v1";
export const isLanguage = (value: unknown): value is Language =>
  value === "en" || value === "ne";

/** Country is approximate hosting metadata; never request precise device location. */
export function detectLanguage({
  country,
  languages = [],
  timeZone = "",
}: {
  country?: string | null;
  languages?: readonly string[];
  timeZone?: string;
}): Language {
  if (country?.toUpperCase() === "NP") return "ne";
  if (languages.some((value) => /^ne(?:-|$)/i.test(value))) return "ne";
  if (["Asia/Kathmandu", "Asia/Katmandu"].includes(timeZone)) return "ne";
  return "en";
}

/** Support the country headers added by Vercel and Cloudflare. Other hosts use browser fallbacks. */
export function requestCountry(headers: Headers) {
  const country =
    headers.get("x-vercel-ip-country") || headers.get("cf-ipcountry");
  return country && /^[a-z]{2}$/i.test(country) ? country.toUpperCase() : null;
}

export function normalizeDigits(value: string) {
  return value.replace(/[०-९]/g, (digit) =>
    String("०१२३४५६७८९".indexOf(digit)),
  );
}
