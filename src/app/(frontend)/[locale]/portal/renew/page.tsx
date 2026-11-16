import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link, redirect } from "@/i18n/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { RenewMembershipForm } from "@/components/portal/RenewMembershipForm";
import { getPortalSession } from "@/lib/memberAuth";
import { portalShellLabels } from "@/lib/portalUi";
import { routing } from "@/i18n/routing";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

export default async function PortalRenewPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getPortalSession();
  if (!session) {
    redirect({ href: "/portal/login", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "portal" });
  const tm = await getTranslations({ locale, namespace: "membership" });
  const { account, member } = session;
  const status = member?.membershipStatus;

  return (
    <PortalShell
      locale={locale}
      name={account.name || account.email}
      company={member?.name}
      labels={portalShellLabels(t)}
    >
      <div className="mb-8 max-w-2xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          {t("renewTitle")}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("renewIntro")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-navy/55">
            {t("membershipSection")}
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-baseline justify-between gap-3 border-b border-ink/5 pb-3">
              <dt className="text-ink-soft">{t("membershipCompany")}</dt>
              <dd className="font-semibold text-ink">{member?.name || t("noCompanyLinked")}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-b border-ink/5 pb-3">
              <dt className="text-ink-soft">{t("membershipStatusLabel")}</dt>
              <dd className="font-semibold capitalize text-ink">
                {status ? tm(`status.${status}`) : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-b border-ink/5 pb-3">
              <dt className="text-ink-soft">{t("membershipStarts")}</dt>
              <dd className="font-semibold text-ink">
                {member?.membershipStartsAt
                  ? formatDate(member.membershipStartsAt, locale)
                  : t("membershipDateUnknown")}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-soft">{t("membershipExpires")}</dt>
              <dd className="font-semibold text-ink">
                {member?.membershipExpiresAt
                  ? formatDate(member.membershipExpiresAt, locale)
                  : t("membershipDateUnknown")}
              </dd>
            </div>
          </dl>
          <p className="mt-5 text-xs leading-relaxed text-ink-soft">{t("renewDuesNote")}</p>
          <Link href="/portal" className="mt-4 inline-block text-sm font-semibold text-navy hover:text-red">
            ← {t("navDashboard")}
          </Link>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-navy">{t("renewPaymentTitle")}</h2>
          {!member ? (
            <p className="text-sm text-ink-soft">{t("renewNoCompany")}</p>
          ) : (
            <RenewMembershipForm
              labels={{
                methodLegend: t("renewMethodLegend"),
                card: t("renewCard"),
                cardHint: t("renewCardHint"),
                momo: t("renewMomo"),
                momoHint: t("renewMomoHint"),
                period: t("renewPeriod"),
                periodOneYear: t("renewPeriodOneYear"),
                submit: t("renewSubmit"),
                submitting: t("renewSubmitting"),
                successTitle: t("renewSuccessTitle"),
                successBody: t("renewSuccessBody"),
                gatewayNote: t("renewGatewayNote"),
                errorAuth: t("renewErrorAuth"),
                errorMethod: t("renewErrorMethod"),
                errorFailed: t("renewErrorFailed"),
              }}
            />
          )}
        </section>
      </div>
    </PortalShell>
  );
}
