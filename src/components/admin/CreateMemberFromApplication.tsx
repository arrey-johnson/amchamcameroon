"use client";

import { useEffect, useState } from "react";
import { useDocumentInfo } from "@payloadcms/ui";

type StoredFile = { role?: string; name?: string; path?: string };

export default function CreateMemberFromApplication() {
  const { id } = useDocumentInfo();
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/submissions/${id}?depth=0`, { credentials: "include" })
      .then((res) => res.json())
      .then((doc: { meta?: { files?: StoredFile[] }; type?: string }) => {
        setFiles(doc?.meta?.files || []);
      })
      .catch(() => setFiles([]));
  }, [id]);

  if (!id) return null;

  async function run(url: string) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = (await res.json()) as { error?: string; id?: number; existed?: boolean; driveStatus?: string };
      if (!res.ok) setMessage(json.error || "Something went wrong");
      else if (json.driveStatus) setMessage(`Drive backup: ${json.driveStatus}`);
      else if (json.existed) setMessage(`A member named this company already exists (#${json.id}).`);
      else setMessage(`Member #${json.id} created. Open Members to add a logo.`);
    } catch {
      setMessage("Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <button type="button" disabled={busy} onClick={() => run("/api/staff/create-member")}>
        Create member
      </button>
      <button type="button" disabled={busy} onClick={() => run("/api/staff/drive-retry")}>
        Retry Drive backup
      </button>
      {files.map((file) =>
        file.path ? (
          <a
            key={file.path}
            href={`/api/staff/application-file?path=${encodeURIComponent(file.path)}&name=${encodeURIComponent(file.name || "document")}`}
          >
            {file.name || file.role}
          </a>
        ) : null,
      )}
      {message && <span>{message}</span>}
    </div>
  );
}
