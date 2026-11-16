import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { DirectoryExplorer } from "@/components/members/DirectoryExplorer";
import { PortalShell } from "@/components/portal/PortalShell";
import { getPortalSession } from "@/lib/memberAuth";
import type { AppLocale } from "@/lib/payload";
import { portalShellLabels } from "@/lib/portalUi";
import { getAllMembers } from "@/lib/queries";
import { routing } from "@/i18n/routing";
import { mediaObj, mediaUrl } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

export default async function PortalDirectoryPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getPortalSession();
  if (!session) {
    redirect({ href: "/portal/login", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "portal" });
  const members = await getAllMembers(locale as AppLocale);
  const { account, member } = session;

  return (
    <PortalShell
      locale={locale}
      name={account.name || account.email}
      company={member?.name}
      labels={portalShellLabels(t)}
    >
      <div className="mb-8 max-w-3xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          {t("directoryTitle")}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("directoryIntro")}</p>
      </div>

      <DirectoryExplorer
        showStatus
        members={members.map((m) => ({
          id: m.id,
          name: m.name,
          logoUrl: mediaUrl(m.logo, "thumbnail"),
          logoAlt: mediaObj(m.logo)?.alt || m.name,
          sector: m.sector,
          category: m.category,
          website: m.website,
          description: m.description,
          membershipStatus: m.membershipStatus,
        }))}
      />
    </PortalShell>
  );
}
