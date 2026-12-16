import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/staffAuth";

export const dynamic = "force-dynamic";

/** Creates a pop-up prefilled from an event. Staff can edit it before it goes live. */
export async function POST(request: Request) {
  const auth = await requireStaff(request);
  if (auth.denied) return auth.denied;
  const body = (await request.json()) as { id?: number | string };
  if (!body.id) return NextResponse.json({ error: "Missing event" }, { status: 400 });

  const event = await auth.payload.findByID({
    collection: "events",
    id: body.id,
    locale: "en",
    fallbackLocale: false,
    depth: 0,
    overrideAccess: true,
  });
  const french = await auth.payload.findByID({
    collection: "events",
    id: body.id,
    locale: "fr",
    fallbackLocale: false,
    depth: 0,
    overrideAccess: true,
  });

  const when = event.startAt ? new Date(event.startAt).toUTCString() : "";
  const popup = await auth.payload.create({
    collection: "popups",
    locale: "en",
    overrideAccess: true,
    data: {
      title: event.title,
      message: [when, event.venue].filter(Boolean).join(" — "),
      buttonLabel: "View event",
      buttonUrl: `/events/${event.slug}`,
      startDate: new Date().toISOString(),
      endDate: event.endAt || event.startAt,
      placement: "all",
      frequency: "session",
      active: false,
    },
  });
  await auth.payload.update({
    collection: "popups",
    id: popup.id,
    locale: "fr",
    overrideAccess: true,
    data: {
      title: french.title || event.title,
      message: [when, french.venue || event.venue].filter(Boolean).join(" — "),
      buttonLabel: "Voir l'événement",
    },
  });
  return NextResponse.json({ id: popup.id });
}
