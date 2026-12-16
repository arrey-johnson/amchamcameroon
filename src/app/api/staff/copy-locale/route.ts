import { NextResponse } from "next/server";
import type { Field } from "payload";
import { requireStaff } from "@/lib/staffAuth";

export const dynamic = "force-dynamic";

function localizedNames(fields: Field[] | undefined, names: string[] = []): string[] {
  if (!fields) return names;
  for (const field of fields) {
    if (field.type === "tabs") {
      for (const tab of field.tabs) {
        if ("fields" in tab) localizedNames(tab.fields, names);
      }
      continue;
    }
    if ("fields" in field && Array.isArray(field.fields) && field.type !== "array") {
      localizedNames(field.fields, names);
    }
    if ("name" in field && field.name && "localized" in field && field.localized) {
      names.push(field.name);
    }
    if (field.type === "array" && field.name && field.fields?.some((child) => "localized" in child && child.localized)) {
      names.push(field.name);
    }
  }
  return names;
}

/** Copies English text into the French locale of one document. */
export async function POST(request: Request) {
  const auth = await requireStaff(request);
  if (auth.denied) return auth.denied;
  const body = (await request.json()) as { collection?: string; id?: number | string };
  if (!body.collection || !body.id) return NextResponse.json({ error: "Missing document" }, { status: 400 });

  const collection = auth.payload.config.collections.find((item) => item.slug === body.collection);
  if (!collection) return NextResponse.json({ error: "Unknown collection" }, { status: 400 });
  const names = localizedNames(collection.fields as Field[]);
  const english = await auth.payload.findByID({
    collection: body.collection as "pages",
    id: body.id,
    locale: "en",
    fallbackLocale: false,
    depth: 0,
    overrideAccess: true,
  });
  const data: Record<string, unknown> = {};
  for (const name of names) {
    const value = (english as unknown as Record<string, unknown>)[name];
    if (value !== undefined && value !== null && value !== "") data[name] = value;
  }
  await auth.payload.update({
    collection: body.collection as "pages",
    id: body.id,
    locale: "fr",
    overrideAccess: true,
    data: data as never,
  });
  return NextResponse.json({ copied: Object.keys(data) });
}
