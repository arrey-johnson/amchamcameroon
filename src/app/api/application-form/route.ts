import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { buildApplicationPdf } from "@/lib/applicationFormPdf";
import type { Media } from "@/payload-types";

export const dynamic = "force-dynamic";

function mediaFile(value: number | Media | null | undefined): Media | null {
  if (value && typeof value === "object") return value;
  return null;
}

/** Blank fillable application. Staff can replace the file from Settings. */
export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale") === "fr" ? "fr" : "en";
  const payload = await getPayload({ config });
  const settings = await payload.findGlobal({ slug: "settings", depth: 1 });
  const uploaded = mediaFile(locale === "fr" ? settings.applicationFormFr : settings.applicationFormEn);
  if (uploaded?.url) {
    const target = uploaded.url.startsWith("http") ? uploaded.url : new URL(uploaded.url, request.url);
    return NextResponse.redirect(target);
  }
  const bytes = await buildApplicationPdf(locale);
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="amcham-membership-${locale}.pdf"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
