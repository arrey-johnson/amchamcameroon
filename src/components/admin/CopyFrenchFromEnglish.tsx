"use client";

import { useState } from "react";
import { useDocumentInfo } from "@payloadcms/ui";

/** Copies the English fields of this document into French. Review the French tab afterwards. */
export default function CopyFrenchFromEnglish() {
  const { id, collectionSlug } = useDocumentInfo();
  const [message, setMessage] = useState("");
  if (!id || !collectionSlug) return null;

  return (
    <button
      type="button"
      onClick={async () => {
        setMessage("");
        const res = await fetch("/api/staff/copy-locale", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ collection: collectionSlug, id }),
        });
        setMessage(res.ok ? "French copied from English. Switch to Français to review it." : "Could not copy French.");
      }}
    >
      {message || "Copy French from English"}
    </button>
  );
}
