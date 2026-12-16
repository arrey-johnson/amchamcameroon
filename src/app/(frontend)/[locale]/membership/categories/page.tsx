import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/Reveal";
import { getMembershipCategories } from "@/lib/queries";
import { mediaUrl } from "@/lib/utils";
import type { AppLocale } from "@/lib/payload";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "membership" });
  return { title: t("categoriesTitle") };
}

export default async function CategoriesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "membership" });
  const tForms = await getTranslations({ locale, namespace: "forms" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const categories = await getMembershipCategories(locale as AppLocale);

  return (
    <>
      <PageHero title={t("categoriesTitle")} intro={t("categoriesIntro")} />

      <Section>
        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
          {categories.map((cat, i) => {
            const isPatron = cat.slug === "patron" || i === 0;
            const creed = mediaUrl(cat.creed);
            const features = (cat.features || []).filter((f) => f.included !== false && f.label);
            return (
              <Reveal key={cat.id} delay={i * 80}>
                <div
                  className={`flex h-full flex-col rounded-2xl border p-8 shadow-sm transition-shadow hover:shadow-lg ${
                    isPatron ? "border-gold/60 bg-navy text-white" : "border-navy/15 bg-white"
                  }`}
                >
                  {isPatron && (
                    <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-navy">
                      ★ Premium
                    </span>
                  )}
                  <h2 className={`text-2xl font-extrabold ${isPatron ? "text-white" : "text-navy"}`}>{cat.name}</h2>
                  {cat.blurb && (
                    <p className={`mt-2 text-sm leading-relaxed ${isPatron ? "text-white/75" : "text-ink-soft"}`}>
                      {cat.blurb}
                    </p>
                  )}
                  <p className={`mt-4 text-sm font-bold ${isPatron ? "text-gold" : "text-red"}`}>
                    {cat.dues || t("duesOnRequest")}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {features.map((f) => (
                      <li key={f.id || f.label} className="flex items-start gap-2 text-[13px]">
                        <span className={isPatron ? "text-gold" : "text-green"}>✓</span>
                        <span className={isPatron ? "text-white/85" : "text-ink-soft"}>{f.label}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-col gap-3">
                    {creed && (
                      <a
                        href={creed}
                        className={`inline-flex items-center justify-center rounded-md px-4 py-2.5 text-center text-sm font-bold ${
                          isPatron ? "border-2 border-white/40 text-white" : "border-2 border-navy/20 text-navy"
                        }`}
                      >
                        {t("downloadCreed", { category: cat.name })}
                      </a>
                    )}
                    <Link
                      href={`/membership/apply?category=${cat.slug}`}
                      className={`rounded-md px-4 py-2.5 text-center text-sm font-bold ${
                        isPatron ? "bg-red text-white hover:bg-red-dark" : "bg-navy text-white hover:bg-navy-dark"
                      }`}
                    >
                      {tCommon("becomeMember")}
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-ink-soft">
          <a href={`/api/application-form?locale=${locale}`} className="font-bold text-navy underline">
            {tForms("downloadForm")}
          </a>
          . {tForms("downloadFormHint")}
        </p>
      </Section>

      <Section alt>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-[16/11] overflow-hidden rounded-xl bg-navy/5">
            <Image
              src="/membership-handshake.jpg"
              alt={t("handshakeAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">{t("categoriesCtaTitle")}</h2>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">{t("categoriesCtaText")}</p>
            <Link
              href="/membership/apply"
              className="mt-7 inline-flex rounded-md bg-red px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-red-dark"
            >
              {tCommon("becomeMember")}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
