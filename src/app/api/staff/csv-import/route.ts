import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/staffAuth";
import { parseCsv, rowsToObjects } from "@/lib/csv";
import { lex } from "@/scripts/lexical";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CATEGORIES = new Set(["patron", "sponsor", "corporate", "sme", "individual"]);
const GROUPS = new Set(["board", "executive", "committee-chair"]);
const EVENT_CATEGORIES = new Set(["conference", "networking", "trade-mission", "training", "gala"]);

export async function POST(request: Request) {
  const auth = await requireStaff(request);
  if (auth.denied) return auth.denied;
  const form = await request.formData();
  const collection = String(form.get("collection") || "");
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a CSV file" }, { status: 400 });
  const records = rowsToObjects(parseCsv(await file.text()));
  let created = 0;

  if (collection === "members") {
    for (const row of records) {
      if (!row.name) continue;
      const category = CATEGORIES.has(row.category) ? row.category : "patron";
      const doc = await auth.payload.create({
        collection: "members",
        locale: "en",
        overrideAccess: true,
        data: {
          name: row.name,
          category: category as "patron",
          sector: row.sector || undefined,
          website: row.website || undefined,
          description: row.description_en || undefined,
          membershipStatus: row.membershipStatus === "pending" || row.membershipStatus === "lapsed" ? row.membershipStatus : "active",
          featured: row.featured === "true",
          order: Number(row.order || 0) || 0,
        },
      });
      if (row.description_fr) {
        await auth.payload.update({
          collection: "members",
          id: doc.id,
          locale: "fr",
          overrideAccess: true,
          data: { description: row.description_fr },
        });
      }
      created += 1;
    }
  } else if (collection === "people") {
    for (const row of records) {
      if (!row.name) continue;
      const group = GROUPS.has(row.group) ? row.group : "board";
      const doc = await auth.payload.create({
        collection: "board-members",
        locale: "en",
        overrideAccess: true,
        data: {
          name: row.name,
          role: row.role_en || "Board Member",
          company: row.company || undefined,
          group: group as "board",
          order: Number(row.order || 0) || 0,
          linkedin: row.linkedin || undefined,
        },
      });
      if (row.role_fr) {
        await auth.payload.update({
          collection: "board-members",
          id: doc.id,
          locale: "fr",
          overrideAccess: true,
          data: { role: row.role_fr },
        });
      }
      created += 1;
    }
  } else if (collection === "events") {
    for (const row of records) {
      if (!row.title_en || !row.startAt) continue;
      const category = EVENT_CATEGORIES.has(row.category) ? row.category : "networking";
      const doc = await auth.payload.create({
        collection: "events",
        locale: "en",
        overrideAccess: true,
        draft: false,
        data: {
          title: row.title_en,
          slug: row.slug || slugify(row.title_en),
          startAt: row.startAt,
          endAt: row.endAt || undefined,
          venue: row.venue_en || undefined,
          category: category as "networking",
          description: row.description_en ? lex([{ p: row.description_en }]) : undefined,
          _status: "published",
        },
      });
      await auth.payload.update({
        collection: "events",
        id: doc.id,
        locale: "fr",
        overrideAccess: true,
        draft: false,
        data: {
          title: row.title_fr || row.title_en,
          venue: row.venue_fr || row.venue_en || undefined,
          description: row.description_fr ? lex([{ p: row.description_fr }]) : undefined,
          _status: "published",
        },
      });
      created += 1;
    }
  } else {
    return NextResponse.json({ error: "Unknown collection" }, { status: 400 });
  }

  return NextResponse.json({ created });
}
