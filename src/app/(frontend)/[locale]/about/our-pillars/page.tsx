import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/Reveal";
import { FocusIcon } from "@/components/icons/FocusIcon";
import { getPillars } from "@/lib/queries";
import { mediaObj, mediaUrl } from "@/lib/utils";
import type { AppLocale } from "@/lib/payload";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("pillarsTitle") };
}

export default async function OurPillarsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const pillars = await getPillars(locale as AppLocale);

  return (
    <>
      <PageHero title={t("pillarsTitle")} intro={t("pillarsIntro")} />
      <Section>
        <div className="space-y-16">
          {pillars.map((pillar, i) => {
            const imageLeft = i % 2 === 1;
            const photo = mediaUrl(pillar.image, "card");
            return (
              <Reveal key={pillar.id}>
                <div className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${imageLeft ? "lg:[&>*:first-child]:order-2" : ""}`}>
                  <div>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-red/8 text-red">
                      <FocusIcon name={pillar.icon} className="h-8 w-8" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">{pillar.title}</h2>
                    <p className="mt-3 text-base leading-relaxed text-ink-soft">{pillar.text}</p>
                    {pillar.link && (
                      <Link
                        href={pillar.link}
                        className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-red transition-colors hover:text-red-dark"
                      >
                        {t("pillarsLearnMore")}
                      </Link>
                    )}
                  </div>
                  <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl bg-navy/5 text-navy">
                    {photo ? (
                      <Image
                        src={photo}
                        alt={mediaObj(pillar.image)?.alt || pillar.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    ) : (
                      <FocusIcon name={pillar.icon} className="h-16 w-16" />
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>
    </>
  );
}
