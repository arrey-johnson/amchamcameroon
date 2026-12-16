import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { MembershipForm } from "@/components/forms/MembershipForm";
import { getLists, getMembershipCategories } from "@/lib/queries";
import type { AppLocale } from "@/lib/payload";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "membership" });
  return { title: t("applyTitle") };
}

export default async function ApplyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "membership" });
  const tForms = await getTranslations({ locale, namespace: "forms" });
  const [categories, lists] = await Promise.all([
    getMembershipCategories(locale as AppLocale),
    getLists(locale as AppLocale).catch(() => null),
  ]);

  return (
    <>
      <PageHero title={t("applyTitle")} intro={t("applyIntro")} />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-navy/5 lg:sticky lg:top-28">
            <Image
              src="/membership-handshake.jpg"
              alt={t("handshakeAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
          <div>
            <p className="mb-4 text-sm text-ink-soft">
              <a href={`/api/application-form?locale=${locale}`} className="font-bold text-navy underline">
                {tForms("downloadForm")}
              </a>
              . {tForms("downloadFormHint")}
            </p>
            <MembershipForm
              categories={
                categories.length
                  ? categories.map((c) => ({ value: c.slug, label: c.name }))
                  : [
                      { value: "patron", label: "Patron" },
                      { value: "sponsor", label: "Sponsor" },
                    ]
              }
              sectors={(lists?.sectors || []).map((s) => s.name).filter(Boolean)}
              bands={(lists?.employeeBands || []).map((b) => b.label).filter(Boolean)}
            />
          </div>
        </div>
      </div>
    </>
  );
}
