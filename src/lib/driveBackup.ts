import { createSign } from "crypto";

type DriveFile = { name: string; mime: string; bytes: Buffer };

function credentials(): { client_email: string; private_key: string } | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const folder = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!raw || !folder) return null;
  try {
    const parsed = JSON.parse(raw) as { client_email?: string; private_key?: string };
    if (!parsed.client_email || !parsed.private_key) return null;
    return { client_email: parsed.client_email, private_key: parsed.private_key };
  } catch {
    return null;
  }
}

async function accessToken(creds: { client_email: string; private_key: string }): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const claim = Buffer.from(
    JSON.stringify({
      iss: creds.client_email,
      scope: "https://www.googleapis.com/auth/drive",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  ).toString("base64url");
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const jwt = `${header}.${claim}.${signer.sign(creds.private_key).toString("base64url")}`;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("Google Drive authentication failed");
  return json.access_token;
}

async function ensureFolder(token: string, name: string, parent: string): Promise<string> {
  const q = `name='${name.replace(/'/g, "\\'")}' and '${parent}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const listed = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id)&supportsAllDrives=true`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  const found = (await listed.json()) as { files?: { id: string }[] };
  if (found.files?.[0]?.id) return found.files[0].id;
  const created = await fetch("https://www.googleapis.com/drive/v3/files?supportsAllDrives=true", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", parents: [parent] }),
  });
  const doc = (await created.json()) as { id?: string };
  if (!doc.id) throw new Error("Could not create Drive folder");
  return doc.id;
}

async function uploadFile(token: string, parent: string, file: DriveFile): Promise<void> {
  const boundary = `amcham${Date.now()}`;
  const meta = JSON.stringify({ name: file.name, parents: [parent] });
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: ${file.mime}\r\n\r\n`),
    file.bytes,
    Buffer.from(`\r\n--${boundary}--`),
  ]);
  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": `multipart/related; boundary=${boundary}` },
    body: new Uint8Array(body),
  });
  if (!res.ok) throw new Error(`Drive upload failed (${res.status})`);
}

/**
 * Copies an application into Drive when a service account and folder are configured.
 * Without those environment variables the application stays pending.
 */
export async function backupApplicationToDrive(input: {
  company: string;
  summary: string;
  files: DriveFile[];
}): Promise<"pending" | "uploaded" | "failed"> {
  const creds = credentials();
  const root = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!creds || !root) return "pending";
  try {
    const token = await accessToken(creds);
    const year = String(new Date().getUTCFullYear());
    const day = new Date().toISOString().slice(0, 10);
    const applications = await ensureFolder(token, "Applications", root);
    const yearFolder = await ensureFolder(token, year, applications);
    const companyFolder = await ensureFolder(token, `${input.company || "Applicant"} - ${day}`, yearFolder);
    await uploadFile(token, companyFolder, {
      name: "application.txt",
      mime: "text/plain",
      bytes: Buffer.from(input.summary, "utf8"),
    });
    for (const file of input.files) await uploadFile(token, companyFolder, file);
    return "uploaded";
  } catch (error) {
    console.error("[drive] backup failed:", error);
    return "failed";
  }
}
