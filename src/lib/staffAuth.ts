import { getPayload, type Payload } from "payload";
import config from "@payload-config";
import { NextResponse } from "next/server";

const ROLES = new Set(["superadmin", "editor", "contributor"]);

export async function requireStaff(request: Request): Promise<
  | { payload: Payload; user: { id: number | string; role?: string }; denied: null }
  | { payload: Payload; user: null; denied: NextResponse }
> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  const role = (user as { role?: string } | null)?.role;
  if (!user || !role || !ROLES.has(role)) {
    return {
      payload,
      user: null,
      denied: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { payload, user: user as { id: number | string; role?: string }, denied: null };
}
