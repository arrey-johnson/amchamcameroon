const PRODUCTION_SITE = "https://amchamcam.org";

/** Public origin for sitemap, robots, emails, and preview links. */
export function publicSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const missingOrLocal = !raw || /localhost|127\.0\.0\.1/i.test(raw);
  if (process.env.NODE_ENV === "production" && missingOrLocal) return PRODUCTION_SITE;
  return raw || "http://localhost:3000";
}

/** Absolute URL for an admin Preview button. English has no prefix. */
export function previewUrl(path: string, locale?: string | null): string {
  const prefix = locale === "fr" ? "/fr" : "";
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${publicSiteUrl()}${prefix}${clean}`;
}
