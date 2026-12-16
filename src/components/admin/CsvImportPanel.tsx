"use client";

import { useState } from "react";

const OPTIONS = [
  { value: "members", label: "Members" },
  { value: "people", label: "People" },
  { value: "events", label: "Events" },
];

export default function CsvImportPanel() {
  const [collection, setCollection] = useState("members");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="amcham-card"
      style={{ marginTop: 16, padding: 16 }}
      onSubmit={async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        data.set("collection", collection);
        setBusy(true);
        setMessage("");
        try {
          const res = await fetch("/api/staff/csv-import", { method: "POST", body: data, credentials: "include" });
          const json = (await res.json()) as { created?: number; error?: string };
          setMessage(res.ok ? `Imported ${json.created ?? 0} row(s).` : json.error || "Import failed");
        } catch {
          setMessage("Import failed");
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="amcham-card__head">
        <h3 className="amcham-card__title">Import from a spreadsheet</h3>
        <a className="amcham-card__link" href={`/api/staff/csv-template?collection=${collection}`}>
          Download template
        </a>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", padding: "0 4px 8px" }}>
        <select value={collection} onChange={(event) => setCollection(event.target.value)} aria-label="What to import">
          {OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <input name="file" type="file" accept=".csv,text/csv" required />
        <button type="submit" className="amcham-btn" disabled={busy}>
          {busy ? "Importing…" : "Import CSV"}
        </button>
        {message && <span>{message}</span>}
      </div>
    </form>
  );
}
