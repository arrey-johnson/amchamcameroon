"use client";

import { useState } from "react";
import { useDocumentInfo } from "@payloadcms/ui";

export default function CreatePopupFromEvent() {
  const { id } = useDocumentInfo();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (!id) return null;

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage("");
          try {
            const res = await fetch("/api/staff/popup-from-event", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id }),
            });
            const json = (await res.json()) as { id?: number; error?: string };
            if (!res.ok || !json.id) setMessage(json.error || "Could not create the pop-up");
            else window.location.href = `/admin/collections/popups/${json.id}`;
          } catch {
            setMessage("Could not create the pop-up");
          } finally {
            setBusy(false);
          }
        }}
      >
        Create pop-up
      </button>
      {message && <span>{message}</span>}
    </div>
  );
}
