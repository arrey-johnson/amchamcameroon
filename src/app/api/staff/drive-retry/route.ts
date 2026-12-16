import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/staffAuth";
import { backupApplicationToDrive } from "@/lib/driveBackup";
import { downloadPrivateFile } from "@/lib/privateStorage";

export const dynamic = "force-dynamic";

type StoredFile = { name?: string; path?: string; type?: string };

/** Runs the Drive backup again once a service account and folder are configured. */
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
  const stored = ((submission.meta || {}) as { files?: StoredFile[] }).files || [];
  const files = [];
  for (const file of stored) {
    if (!file.path || !file.name) continue;
    files.push({
      name: file.name,
      mime: file.type || "application/octet-stream",
      bytes: await downloadPrivateFile(file.path),
    });
  }
  const status = await backupApplicationToDrive({
    company: submission.company || submission.name || "Applicant",
    summary: submission.message || "",
    files,
  });
  await auth.payload.update({
    collection: "submissions",
    id: submission.id,
    overrideAccess: true,
    data: { driveStatus: status },
  });
  return NextResponse.json({ driveStatus: status });
}
