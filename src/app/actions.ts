"use server";

import { headers } from "next/headers";
import { getPayloadClient } from "@/lib/payload";
import { sendSubmissionEmails } from "@/lib/email";
import { backupApplicationToDrive } from "@/lib/driveBackup";
import { signedPrivateUrl, uploadPrivateFile } from "@/lib/privateStorage";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Naive in-memory rate limit: max N submissions per IP per window.
// Good enough for a single-instance deployment; swap for a shared store when scaling out.
const hits = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;

async function rateLimited(): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function str(form: FormData, key: string, max = 2000): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

const FILE_TYPES = new Set(["application/pdf", "image/jpeg", "image/png"]);
const MAX_FILE = 10 * 1024 * 1024;
const MAX_EMAIL_ATTACHMENTS = 20 * 1024 * 1024;

type UploadedDoc = { name: string; type: string; bytes: Buffer; role: string; path?: string };

function mimeOf(file: File): string {
  if (FILE_TYPES.has(file.type)) return file.type;
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "application/pdf";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
  return "";
}

async function readUpload(entry: FormDataEntryValue | null, role: string): Promise<UploadedDoc | null> {
  if (!(entry instanceof File) || entry.size === 0) return null;
  const type = mimeOf(entry);
  if (!FILE_TYPES.has(type) || entry.size > MAX_FILE) throw new Error("file");
  return {
    role,
    name: entry.name.slice(0, 120),
    type,
    bytes: Buffer.from(await entry.arrayBuffer()),
  };
}

async function persistAndNotify(args: {
  type: "contact" | "membership" | "subscribe" | "committee";
  locale: string;
  driveStatus?: "pending" | "uploaded" | "failed" | "skipped";
  attachments?: { filename: string; content: Buffer; contentType?: string }[];
  attachmentNote?: string;
  data: {
    name?: string;
    email: string;
    phone?: string;
    company?: string;
    message?: string;
    meta?: Record<string, unknown>;
  };
}): Promise<number | string> {
  const payload = await getPayloadClient();

  const created = await payload.create({
    collection: "submissions",
    data: {
      type: args.type,
      locale: args.locale,
      name: args.data.name,
      email: args.data.email,
      phone: args.data.phone,
      company: args.data.company,
      message: args.data.message,
      meta: args.data.meta,
      ...(args.driveStatus ? { driveStatus: args.driveStatus } : {}),
    },
    overrideAccess: true,
  });

  const settings = await payload.findGlobal({
    slug: "settings",
    locale: args.locale as "en" | "fr",
  });

  // Email failures must never break the visitor flow.
  try {
    await sendSubmissionEmails({
      type: args.type,
      data: args.data,
      locale: args.locale,
      settings,
      attachments: args.attachments,
      attachmentNote: args.attachmentNote,
    });
  } catch (err) {
    console.error("[actions] email error:", err);
  }
  return created.id;
}

async function guard(form: FormData): Promise<string | null> {
  // Honeypot: real users never fill this hidden field.
  if (str(form, "website_hp")) return "spam";
  if (await rateLimited()) return "rate";
  return null;
}

export async function submitContact(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  try {
    if (await guard(form)) return { status: "success" }; // silently swallow spam
    const locale = str(form, "locale") === "fr" ? "fr" : "en";
    const name = str(form, "name", 200);
    const email = str(form, "email", 200);
    const message = str(form, "message", 5000);
    if (!name || !EMAIL_RE.test(email) || !message) return { status: "error" };

    await persistAndNotify({
      type: "contact",
      locale,
      data: {
        name,
        email,
        phone: str(form, "phone", 60),
        company: str(form, "company", 200),
        message: str(form, "subject", 200)
          ? `[${str(form, "subject", 200)}]\n\n${message}`
          : message,
      },
    });
    return { status: "success" };
  } catch (err) {
    console.error("[actions] contact error:", err);
    return { status: "error" };
  }
}

export async function submitMembership(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  try {
    if (await guard(form)) return { status: "success" };
    const locale = str(form, "locale") === "fr" ? "fr" : "en";
    const name = str(form, "name", 200);
    const email = str(form, "email", 200);
    const company = str(form, "company", 200);
    if (!name || !EMAIL_RE.test(email) || !company) return { status: "error" };

    const fileError =
      locale === "fr"
        ? "Ajoutez le registre de commerce et la déclaration fiscale (PDF, JPG ou PNG, 10 Mo chacun)."
        : "Attach the trade register and tax document (PDF, JPG, or PNG, 10 MB each).";
    let trade: UploadedDoc | null;
    let tax: UploadedDoc | null;
    let others: UploadedDoc[];
    try {
      trade = await readUpload(form.get("tradeRegister"), "trade-register");
      tax = await readUpload(form.get("taxDocument"), "tax-document");
      others = (
        await Promise.all(form.getAll("otherDocuments").map((entry) => readUpload(entry, "other")))
      ).filter((file): file is UploadedDoc => Boolean(file));
    } catch {
      return { status: "error", message: fileError };
    }
    if (!trade || !tax) return { status: "error", message: fileError };

    const files = [trade, tax, ...others];
    for (const file of files) {
      file.path = await uploadPrivateFile(file.name, file.bytes, file.type);
    }

    const category = str(form, "category", 60);
    const sector = str(form, "sector", 200);
    const employees = str(form, "employees", 60);
    const phone = str(form, "phone", 60);
    const message = str(form, "motivation", 5000);
    const summary = [
      `Company: ${company}`,
      `Contact: ${name}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : "",
      `Category: ${category}`,
      sector ? `Sector: ${sector}` : "",
      employees ? `Employees: ${employees}` : "",
      message ? `Motivation:\n${message}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const driveStatus = await backupApplicationToDrive({
      company,
      summary,
      files: files.map((file) => ({ name: file.name, mime: file.type, bytes: file.bytes })),
    });

    const total = files.reduce((sum, file) => sum + file.bytes.length, 0);
    const attachments =
      total <= MAX_EMAIL_ATTACHMENTS
        ? files.map((file) => ({ filename: file.name, content: file.bytes, contentType: file.type }))
        : undefined;
    let attachmentNote = files.map((file) => `${file.role}: ${file.name}`).join("\n");
    if (!attachments) {
      const links = await Promise.all(
        files.map(async (file) => `${file.name}: ${await signedPrivateUrl(file.path || "")}`),
      );
      attachmentNote += `\n\nFiles are larger than 20 MB, so they are linked instead of attached:\n${links.join("\n")}`;
    }

    await persistAndNotify({
      type: "membership",
      locale,
      driveStatus,
      attachments,
      attachmentNote,
      data: {
        name,
        email,
        company,
        phone,
        message,
        meta: {
          category,
          sector,
          employees,
          documents: files.map((file) => file.name).join(", "),
          files: files.map((file) => ({ role: file.role, name: file.name, path: file.path, type: file.type })),
        },
      },
    });
    return { status: "success" };
  } catch (err) {
    console.error("[actions] membership error:", err);
    return { status: "error" };
  }
}

export async function submitCommitteeJoin(_prev: FormState, form: FormData): Promise<FormState> {
  try {
    if (await guard(form)) return { status: "success" };
    const locale = str(form, "locale") === "fr" ? "fr" : "en";
    const name = str(form, "name", 200);
    const email = str(form, "email", 200);
    const committee = str(form, "committee", 200);
    if (!name || !EMAIL_RE.test(email) || !committee) return { status: "error" };

    await persistAndNotify({
      type: "committee",
      locale,
      data: {
        name,
        email,
        company: str(form, "company", 200),
        message: str(form, "message", 5000),
        meta: { committee, committeeSlug: str(form, "committeeSlug", 120) },
      },
    });
    return { status: "success" };
  } catch (err) {
    console.error("[actions] committee error:", err);
    return { status: "error" };
  }
}

export async function subscribeNewsletter(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  try {
    if (await guard(form)) return { status: "success" };
    const locale = str(form, "locale") === "fr" ? "fr" : "en";
    const email = str(form, "email", 200);
    if (!EMAIL_RE.test(email)) return { status: "error" };

    await persistAndNotify({
      type: "subscribe",
      locale,
      data: { email },
    });
    return { status: "success" };
  } catch (err) {
    console.error("[actions] subscribe error:", err);
    return { status: "error" };
  }
}
