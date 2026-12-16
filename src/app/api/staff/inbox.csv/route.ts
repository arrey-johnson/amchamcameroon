import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/staffAuth";
import { toCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

/** Inbox export that opens in Excel. */
export async function GET(request: Request) {
  const auth = await requireStaff(request);
  if (auth.denied) return auth.denied;

  const res = await auth.payload.find({
    collection: "submissions",
    sort: "-createdAt",
    limit: 2000,
    depth: 1,
    overrideAccess: true,
  });

  const rows = [
    ["Date", "Type", "Status", "Name", "Email", "Phone", "Company", "Message", "Assignee", "Drive", "Notes"],
    ...res.docs.map((doc) => {
      const assignee = doc.assignee && typeof doc.assignee === "object" ? doc.assignee.email : "";
      return [
        doc.createdAt || "",
        doc.type || "",
        doc.status || "",
        doc.name || "",
        doc.email || "",
        doc.phone || "",
        doc.company || "",
        doc.message || "",
        assignee || "",
        doc.driveStatus || "",
        doc.notes || "",
      ];
    }),
  ];

  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="amcham-inbox.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
