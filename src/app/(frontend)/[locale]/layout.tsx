import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Inter, Libre_Franklin } from "next/font/google";
import { routing } from "@/i18n/routing";
import { getActivePopup, getSettings, getTickerItems } from "@/lib/queries";
import { mediaObj, mediaUrl } from "@/lib/utils";
import { publicSiteUrl } from "@/lib/siteUrl";
import { SitePopup } from "@/components/layout/SitePopup";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Ticker } from "@/components/layout/Ticker";
import { FloatingStack } from "@/components/layout/FloatingStack";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { RoutePrefetcher } from "@/components/layout/RoutePrefetcher";
import type { AppLocale } from "@/lib/payload";
import "@/app/globals.css";

// Cache pages briefly; CMS saves bust tags via hooks so edits still show quickly.
export const revalidate = 60;

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const libre = Libre_Franklin({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-libre",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  let title = t("defaultTitle");
  let description = t("defaultDescription");
  try {
    const settings = await getSettings(locale as AppLocale);
    if (settings.siteTitle) title = settings.siteTitle;
    if (settings.siteDescription) description = settings.siteDescription;
  } catch {
    // fall back to translated defaults before the DB is seeded
  }
  return {
    title: { default: title, template: `%s — AmCham Cameroon` },
    description,
    icons: {
      icon: [{ url: "/icon-48.png", type: "image/png", sizes: "48x48" }],
      apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
      shortcut: "/favicon-32.png",
    },
    openGraph: { title, description, type: "website", locale },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const pathname = (await headers()).get("x-pathname") || "";
  const isPortal = /(?:^|\/)(?:en|fr)\/portal(?:\/|$)/.test(pathname) || pathname.startsWith("/portal");

  const [settings, tickerItems, popup, tCommon] = await Promise.all([
    getSettings(locale as AppLocale),
    isPortal ? Promise.resolve([]) : getTickerItems(locale as AppLocale),
    isPortal ? Promise.resolve(null) : getActivePopup(locale as AppLocale),
    getTranslations({ locale, namespace: "common" }),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "American Chamber of Commerce in Cameroon",
    alternateName: "AmCham Cameroon",
    url: publicSiteUrl(),
    foundingDate: "1994",
    description: settings.siteDescription || undefined,
    email: settings.emails?.[0]?.email,
    telephone: settings.phones?.[0]?.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address?.replace(/\n/g, ", "),
      addressLocality: "Douala",
      addressCountry: "CM",
    },
    sameAs: [settings.facebook, settings.twitter, settings.linkedin, settings.youtube].filter(
      Boolean,
    ),
  };

  return (
    <html lang={locale} className={`${inter.variable} ${libre.variable}`}>
      <body className="flex min-h-screen flex-col" suppressHydrationWarning>
        {!isPortal && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
          />
        )}
        <NextIntlClientProvider>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <RoutePrefetcher />
          {isPortal ? (
            <div className="flex-1">{children}</div>
          ) : (
            <>
              <Ticker
                items={tickerItems.map((i) => ({ id: i.id, text: i.text, url: i.url }))}
                latestLabel={tCommon("latest")}
                dismissLabel={tCommon("dismiss")}
              />
              <Header settings={settings} />
              <main className="flex-1">{children}</main>
              <Footer settings={settings} />
              <SitePopup
                isHome={pathname === "/" || pathname === "/en" || pathname === "/fr"}
                popup={
                  popup
                    ? {
                        id: popup.id,
                        title: popup.title,
                        message: popup.message,
                        imageUrl: mediaUrl(popup.image, "card"),
                        imageAlt: mediaObj(popup.image)?.alt || popup.title,
                        buttonLabel: popup.buttonLabel,
                        buttonUrl: popup.buttonUrl,
                        placement: popup.placement,
                        frequency: popup.frequency,
                      }
                    : null
                }
              />
              <FloatingStack
                labels={{
                  backToTop: tCommon("backToTop"),
                }}
              />
            </>
          )}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
