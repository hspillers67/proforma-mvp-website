/**
 * Seasonal promo strip shown across the top of every page.
 *
 * To plan a new season, add an entry below. Each one turns on and off by
 * itself based on its dates (the visitor's local date, inclusive).
 * If two entries overlap, the first one in the list wins.
 * If no entry is active, the strip doesn't show at all.
 *
 *   start / end  — "YYYY-MM-DD"
 *   message      — full text shown on computers and tablets
 *   shortMessage — shorter text for phones (keep it under ~40 characters)
 *   linkText     — the clickable call to action at the end
 *   href         — where it goes (ESP collection, a page on the site, /#contact)
 *   background   — strip color (hex); accent — icon/link color (hex)
 */
export interface SeasonalBanner {
  start: string;
  end: string;
  message: string;
  shortMessage: string;
  linkText: string;
  href: string;
  background: string;
  accent: string;
}

export const seasonalBanners: SeasonalBanner[] = [
  {
    start: "2026-12-01",
    end: "2026-12-31",
    message: "Holiday gifting made easy",
    shortMessage: "View our 2026 Holiday Gift Catalog",
    linkText: "View our 2026 Holiday Gift Catalog",
    // Maple Ridge Farms 2026 holiday lookbook (unbranded supplier catalog)
    href: "https://viewer.zoomcats.com/mrf-holiday-lookbook-2026-unbranded/page/1",
    background: "#0F4D32", // evergreen
    accent: "#F2C75C", // warm gold
  },
];

function todayLocal(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function getActiveBanner(today: string = todayLocal()): SeasonalBanner | null {
  return seasonalBanners.find((b) => b.start <= today && today <= b.end) ?? null;
}
