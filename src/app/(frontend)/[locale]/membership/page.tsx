import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/Reveal";
import { FocusIcon } from "@/components/icons/FocusIcon";
import { getBenefits } from "@/lib/queries";
import type { AppLocale } from "@/lib/payload";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "membership" });
  return { title: t("benefitsTitle") };
}

export default async function MembershipPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "membership" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const benefits = await getBenefits(locale as AppLocale);

  return (
    <>
      {/* Title + CTAs only — pitch is not repeated in the hero and again below. */}
      <PageHero title={t("benefitsTitle")}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/membership/apply"
            className="rounded-md bg-red px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-red-dark"
          >
            {tCommon("becomeMember")}
          </Link>
          <Link
            href="/membership/categories"
            className="rounded-md border-2 border-white/40 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-navy"
          >
            {t("categoriesTitle")}
          </Link>
        </div>
      </PageHero>

      <Section>
        <Reveal>
          <SectionHeading title={t("benefitsSectionTitle")} subtitle={t("benefitsHero")} center />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, i) => (
            <Reveal key={benefit.id} delay={(i % 3) * 80}>
              <div className="h-full rounded-xl border border-surface-alt bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red/8 text-red">
                  <FocusIcon name={benefit.icon} className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-navy">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{benefit.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
