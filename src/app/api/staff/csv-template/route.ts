import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/staffAuth";
import { toCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

const TEMPLATES: Record<string, string[][]> = {
  members: [
    ["name", "category", "sector", "website", "description_en", "description_fr", "membershipStatus", "featured", "order"],
    ["Example Company", "patron", "Energy", "https://example.com", "Short description", "Courte description", "active", "false", "10"],
  ],
  people: [
    ["name", "role_en", "role_fr", "company", "group", "order", "linkedin"],
    ["Ada Example", "Board Member", "Administratrice", "Example Co", "board", "20", ""],
  ],
  events: [
    ["title_en", "title_fr", "slug", "startAt", "endAt", "venue_en", "venue_fr", "category", "description_en", "description_fr"],
    ["Business breakfast", "Petit-déjeuner d'affaires", "business-breakfast", "2026-06-01T08:00:00.000Z", "", "Douala", "Douala", "networking", "Agenda to follow.", "Programme à suivre."],
  ],
};

export async function GET(request: Request) {
  const auth = await requireStaff(request);
  if (auth.denied) return auth.denied;
  const collection = new URL(request.url).searchParams.get("collection") || "members";
  const rows = TEMPLATES[collection];
  if (!rows) return NextResponse.json({ error: "Unknown template" }, { status: 400 });
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="amcham-${collection}-template.csv"`,
    },
  });
}
