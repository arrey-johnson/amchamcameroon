import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { RichText } from "@/components/RichText";
import { CommitteeJoinForm } from "@/components/committees/CommitteeJoinForm";
import { getCommittee } from "@/lib/queries";
import { mediaObj, mediaUrl } from "@/lib/utils";
import type { AppLocale } from "@/lib/payload";
import type { BoardMember, Member } from "@/payload-types";
import { slugParams } from "@/lib/staticParams";

function asPerson(value: number | BoardMember | null | undefined): BoardMember | null {
  if (value && typeof value === "object") return value;
  return null;
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return slugParams("committees");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const committee = await getCommittee(locale as AppLocale, slug);
  if (!committee) return {};
  return { title: committee.name, description: committee.summary || undefined };
}

export default async function CommitteePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const committee = await getCommittee(locale as AppLocale, slug);
  if (!committee) notFound();

  const t = await getTranslations({ locale, namespace: "committees" });
  const chair = asPerson(committee.chairPerson);
  const coChair = asPerson(committee.coChair);
  const chairName = chair?.name || committee.chair;
  const chairPhoto = chair ? mediaUrl(chair.photo, "thumbnail") : null;
  const areas = (committee.focusAreas || []).filter((f) => f.area);
  const companies = (committee.members || []).filter((m): m is Member => typeof m === "object" && m !== null);

  return (
    <>
      <PageHero title={committee.name} intro={committee.summary || committee.mission} />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {committee.mission && committee.mission !== committee.summary && (
            <p className="mb-6 text-lg font-medium leading-relaxed text-ink">{committee.mission}</p>
          )}
          <RichText data={committee.description} />
        </div>
        <aside className="space-y-6">
          {chairName && (
            <div className="rounded-xl bg-surface-alt p-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">{t("chair")}</h2>
              <div className="mt-3 flex items-center gap-3">
                {chairPhoto && (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-navy/10">
                    <Image
                      src={chairPhoto}
                      alt={mediaObj(chair?.photo)?.alt || chairName}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div>
                  <p className="text-lg font-bold text-navy">{chairName}</p>
                  {chair?.company && <p className="text-sm text-ink-soft">{chair.company}</p>}
                </div>
              </div>
              {coChair && (
                <p className="mt-3 text-sm text-ink-soft">
                  <span className="font-bold text-ink">{t("coChair")}:</span> {coChair.name}
                  {coChair.company ? ` · ${coChair.company}` : ""}
                </p>
              )}
            </div>
          )}
          {areas.length > 0 && (
            <div className="rounded-xl bg-surface-alt p-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">{t("focusAreas")}</h2>
              <ul className="mt-3 space-y-2.5">
                {areas.map((f) => (
                  <li key={f.id} className="flex items-start gap-2 text-sm text-ink">
                    <span className="mt-1 text-red" aria-hidden>★</span>
                    {f.area}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {companies.length > 0 && (
            <div className="rounded-xl bg-surface-alt p-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">{t("members")}</h2>
              <ul className="mt-3 space-y-1.5 text-sm text-ink">
                {companies.map((company) => (
                  <li key={company.id}>{company.name}</li>
                ))}
              </ul>
            </div>
          )}
          {committee.contactEmail && (
            <a href={`mailto:${committee.contactEmail}`} className="block text-sm font-semibold text-navy hover:text-red">
              {committee.contactEmail}
            </a>
          )}
          <CommitteeJoinForm committeeName={committee.name} committeeSlug={committee.slug} />
        </aside>
      </div>
    </>
  );
}
