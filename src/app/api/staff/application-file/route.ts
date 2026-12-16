import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/staffAuth";
import { downloadPrivateFile } from "@/lib/privateStorage";

export const dynamic = "force-dynamic";

/** Staff-only download of a membership file stored in the private applications bucket. */
export async function GET(request: Request) {
  const auth = await requireStaff(request);
  if (auth.denied) return auth.denied;

  const url = new URL(request.url);
  const path = (url.searchParams.get("path") || "").replace(/^\/+/, "");
  const filename = url.searchParams.get("name") || path.split("/").pop() || "document";
  if (!path || path.includes("..") || path.includes("\\")) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }

  try {
    const bytes = await downloadPrivateFile(path);
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
