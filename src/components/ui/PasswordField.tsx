"use client";

import { useId, useState } from "react";

type Props = {
  name: string;
  label: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  hint?: string;
  showLabel?: string;
  hideLabel?: string;
  /** Extra content rendered on the same row as the field label (e.g. forgot link). */
  labelAside?: React.ReactNode;
  className?: string;
};

export function PasswordField({
  name,
  label,
  required,
  minLength,
  autoComplete = "current-password",
  hint,
  showLabel = "Show password",
  hideLabel = "Hide password",
  labelAside,
  className = "w-full rounded-md border border-ink/15 bg-white px-3.5 py-2.5 pr-11 text-sm outline-none transition focus:border-navy",
}: Props) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();

  return (
    <div className="block">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          name={name}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          className={className}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-soft transition hover:bg-surface-alt hover:text-navy"
        >
          {visible ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
      {hint ? <span className="mt-1.5 block text-xs text-ink-soft">{hint}</span> : null}
    </div>
  );
}
