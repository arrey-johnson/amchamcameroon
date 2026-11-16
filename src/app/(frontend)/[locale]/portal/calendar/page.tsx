import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link, redirect } from "@/i18n/navigation";
import { EventCard } from "@/components/cards/EventCard";
import { EventsCalendar } from "@/components/events/EventsCalendar";
import type { EventItem } from "@/components/events/EventsExplorer";
import { PortalShell } from "@/components/portal/PortalShell";
import { getPortalSession } from "@/lib/memberAuth";
import type { AppLocale } from "@/lib/payload";
import { portalShellLabels } from "@/lib/portalUi";
import { getPastEvents, getUpcomingEvents } from "@/lib/queries";
import { routing } from "@/i18n/routing";
import { formatDate, mediaUrl } from "@/lib/utils";
import type { Event } from "@/payload-types";

type Props = { params: Promise<{ locale: string }> };

export default async function PortalCalendarPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const session = await getPortalSession();
  if (!session) {
    redirect({ href: "/portal/login", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "portal" });
  const appLocale = locale as AppLocale;
  const [upcoming, past] = await Promise.all([
    getUpcomingEvents(appLocale, 100),
    getPastEvents(appLocale, 60),
  ]);

  const toItem = (event: Event, isPast: boolean): EventItem => ({
    id: event.id,
    category: event.category,
    month: formatDate(event.startAt, appLocale, { month: "long", year: "numeric" }),
    startAt: event.startAt,
    endAt: event.endAt,
    past: isPast,
    hasCover: Boolean(mediaUrl(event.coverImage, "card")),
    node: <EventCard event={event} past={isPast} />,
  });

  const calendarEvents = [
    ...upcoming.map((e) => toItem(e, false)),
    ...past.map((e) => toItem(e, true)),
  ];

  const { account, member } = session;

  return (
    <PortalShell
      locale={locale}
      name={account.name || account.email}
      company={member?.name}
      labels={portalShellLabels(t)}
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            {t("calendarTitle")}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("calendarIntro")}</p>
        </div>
        <Link
          href="/events"
          className="shrink-0 text-sm font-semibold text-navy hover:text-red"
        >
          {t("viewPublicEvents")} →
        </Link>
      </div>

      <EventsCalendar
        events={calendarEvents}
        locale={locale}
        labels={{
          previousMonth: t("previousMonth"),
          nextMonth: t("nextMonth"),
          eventsOnDay: t("eventsOnDay"),
          noEventsOnDay: t("noEventsOnDay"),
          upcomingDot: t("upcomingDot"),
          pastDot: t("pastDot"),
        }}
      />
    </PortalShell>
  );
}
