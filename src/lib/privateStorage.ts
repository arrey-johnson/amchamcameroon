const BUCKET = "applications";

function storageConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) throw new Error("Supabase storage is not configured");
  return { base: url.replace(/\/$/, ""), key };
}

export async function ensureApplicationsBucket(): Promise<void> {
  const { base, key } = storageConfig();
  await fetch(`${base}/storage/v1/bucket`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      apikey: key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }),
  });
}

export async function uploadPrivateFile(filename: string, bytes: Buffer, mime: string): Promise<string> {
  const { base, key } = storageConfig();
  await ensureApplicationsBucket();
  const safe = filename.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 80) || "file";
  const path = `${new Date().getUTCFullYear()}/${crypto.randomUUID()}-${safe}`;
  const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      apikey: key,
      "Content-Type": mime || "application/octet-stream",
      "x-upsert": "true",
    },
    body: new Uint8Array(bytes),
  });
  if (!res.ok) throw new Error(`Private upload failed (${res.status})`);
  return path;
}

export async function downloadPrivateFile(path: string): Promise<Buffer> {
  const { base, key } = storageConfig();
  const clean = path.replace(/^\/+/, "");
  const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${clean}`, {
    headers: { Authorization: `Bearer ${key}`, apikey: key },
  });
  if (!res.ok) throw new Error("Private download failed");
  return Buffer.from(await res.arrayBuffer());
}

export async function signedPrivateUrl(path: string): Promise<string> {
  const { base, key } = storageConfig();
  const clean = path.replace(/^\/+/, "");
  const res = await fetch(`${base}/storage/v1/object/sign/${BUCKET}/${clean}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      apikey: key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expiresIn: 60 * 60 * 24 * 7 }),
  });
  if (!res.ok) throw new Error("Could not sign download link");
  const json = (await res.json()) as { signedURL?: string };
  const signed = json.signedURL || "";
  if (signed.startsWith("http")) return signed;
  return `${base}/storage/v1${signed}`;
}
