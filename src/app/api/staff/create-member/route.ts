import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/staffAuth";

export const dynamic = "force-dynamic";

const CATEGORIES = new Set(["patron", "sponsor", "corporate", "sme", "individual"]);

/** Copies an approved-or-pending application into the member directory. */
export async function POST(request: Request) {
  const auth = await requireStaff(request);
  if (auth.denied) return auth.denied;
  const body = (await request.json()) as { id?: number | string };
  if (!body.id) return NextResponse.json({ error: "Missing application" }, { status: 400 });

  const submission = await auth.payload.findByID({
    collection: "submissions",
    id: body.id,
    overrideAccess: true,
  });
  if (submission.type !== "membership") {
    return NextResponse.json({ error: "Only membership applications can become members" }, { status: 400 });
  }

  const meta = (submission.meta || {}) as { category?: string; sector?: string };
  const name = (submission.company || submission.name || "").trim();
  if (!name) return NextResponse.json({ error: "The application has no company name" }, { status: 400 });

  const existing = await auth.payload.find({
    collection: "members",
    where: { name: { equals: name } },
    limit: 1,
    overrideAccess: true,
  });
  if (existing.docs[0]) {
    return NextResponse.json({ id: existing.docs[0].id, existed: true });
  }

  const category = CATEGORIES.has(meta.category || "") ? meta.category : "patron";
  const member = await auth.payload.create({
    collection: "members",
    locale: "en",
    overrideAccess: true,
    data: {
      name,
      category: category as "patron",
      sector: meta.sector || undefined,
      description: `Contact: ${submission.name || "—"} <${submission.email}>`,
      membershipStatus: submission.status === "approved" ? "active" : "pending",
    },
  });
  await auth.payload.update({
    collection: "submissions",
    id: submission.id,
    overrideAccess: true,
    data: {
      notes: [submission.notes, `Member record #${member.id} created.`].filter(Boolean).join("\n"),
    },
  });
  return NextResponse.json({ id: member.id, existed: false });
}
