"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

export type PopupData = {
  id: number;
  title: string;
  message?: string | null;
  imageUrl?: string | null;
  imageAlt?: string;
  buttonLabel?: string | null;
  buttonUrl?: string | null;
  placement?: "home" | "all" | null;
  frequency?: "session" | "day" | "once" | null;
};

const KEY = "amcham-popup-dismissed";

function dismissed(id: number, frequency: PopupData["frequency"]): boolean {
  try {
    const raw = frequency === "session" ? sessionStorage.getItem(KEY) : localStorage.getItem(KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Record<string, number>;
    const at = parsed[String(id)];
    if (!at) return false;
    if (frequency === "once" || frequency === "session") return true;
    return Date.now() - at < 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function remember(id: number, frequency: PopupData["frequency"]) {
  const store = frequency === "session" ? sessionStorage : localStorage;
  const raw = store.getItem(KEY);
  const parsed = raw ? (JSON.parse(raw) as Record<string, number>) : {};
  parsed[String(id)] = Date.now();
  store.setItem(KEY, JSON.stringify(parsed));
}

export function SitePopup({ popup, isHome }: { popup: PopupData | null; isHome: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!popup) return;
    if (popup.placement !== "all" && !isHome) return;
    if (dismissed(popup.id, popup.frequency)) return;
    setOpen(true);
  }, [popup, isHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, popup]);

  function close() {
    if (popup) remember(popup.id, popup.frequency);
    setOpen(false);
  }

  if (!open || !popup) return null;

  const external = popup.buttonUrl?.startsWith("http");

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/60 p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="site-popup-title"
        className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy shadow"
        >
          ×
        </button>
        {popup.imageUrl && (
          <div className="relative aspect-video bg-navy">
            <Image src={popup.imageUrl} alt={popup.imageAlt || popup.title} fill sizes="512px" className="object-cover" />
          </div>
        )}
        <div className="p-6">
          <h2 id="site-popup-title" className="text-xl font-extrabold text-navy">{popup.title}</h2>
          {popup.message && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{popup.message}</p>}
          {popup.buttonLabel && popup.buttonUrl && (
            external ? (
              <a href={popup.buttonUrl} className="mt-5 inline-flex rounded-md bg-red px-5 py-2.5 text-sm font-bold text-white" onClick={close}>
                {popup.buttonLabel}
              </a>
            ) : (
              <Link href={popup.buttonUrl} className="mt-5 inline-flex rounded-md bg-red px-5 py-2.5 text-sm font-bold text-white" onClick={close}>
                {popup.buttonLabel}
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  );
}
