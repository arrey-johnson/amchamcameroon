import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { getResources } from "@/lib/queries";
import type { AppLocale } from "@/lib/payload";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "resources" });
  return { title: t("title") };
}

export default async function ResourcesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "resources" });
  const resources = await getResources(locale as AppLocale);

  return (
    <>
      <PageHero title={t("title")} intro={t("intro")} />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((resource, i) => (
            <Reveal key={resource.id} delay={(i % 3) * 80}>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-xl border border-surface-alt bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <h2 className="text-lg font-bold text-navy">{resource.title}</h2>
                {resource.category && (
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-red">{resource.category}</p>
                )}
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{resource.description}</p>
                <span className="mt-4 text-sm font-bold text-red">{t("visit")} →</span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </>
  );
}
