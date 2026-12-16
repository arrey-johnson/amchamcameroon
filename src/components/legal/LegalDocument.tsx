import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { RichText } from "@/components/RichText";
import { LEGAL } from "@/content/legal";
import { getPage } from "@/lib/queries";
import type { AppLocale } from "@/lib/payload";

type Kind = "privacy" | "terms";

export function legalMetadata(kind: Kind) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> {
    const { locale } = await params;
    const page = await getPage(locale as AppLocale, kind);
    const fallback = LEGAL[kind][locale === "fr" ? "fr" : "en"];
    return { title: page?.title || fallback.title, description: page?.intro || fallback.intro };
  };
}

export async function LegalDocument({
  locale,
  kind,
}: {
  locale: string;
  kind: Kind;
}) {
  setRequestLocale(locale);
  const page = await getPage(locale as AppLocale, kind);
  const fallback = LEGAL[kind][locale === "fr" ? "fr" : "en"];

  return (
    <>
      <PageHero title={page?.title || fallback.title} intro={page?.intro || fallback.intro} />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        {page?.body ? (
          <RichText data={page.body} />
        ) : (
          <div className="space-y-8">
            {fallback.sections.map((section) => (
              <section key={section.h}>
                <h2 className="text-xl font-bold text-navy">{section.h}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{section.p}</p>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
