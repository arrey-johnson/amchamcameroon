"use client";

import { useActionState, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitMembership, type FormState } from "@/app/actions";
import { LegalNotice } from "@/components/forms/LegalNotice";
import { useUrlQuery } from "@/components/useUrlQuery";

const initial: FormState = { status: "idle" };
const inputCls =
  "w-full rounded-md border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-navy";

const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];
const MAX = 10 * 1024 * 1024;

export type MembershipOption = { value: string; label: string };

function fileProblem(file: File | null | undefined, t: (key: string) => string): string | null {
  if (!file || file.size === 0) return null;
  if (!ALLOWED.includes(file.type)) return t("fileType");
  if (file.size > MAX) return t("fileTooLarge");
  return null;
}

export function MembershipForm({
  categories,
  sectors,
  bands,
}: {
  categories: MembershipOption[];
  sectors: string[];
  bands: string[];
}) {
  const t = useTranslations("forms");
  const locale = useLocale();
  const [state, action, pending] = useActionState(submitMembership, initial);
  const [step, setStep] = useState(0);
  const [fileError, setFileError] = useState<string | null>(null);
  const [tradeName, setTradeName] = useState("");
  const [taxName, setTaxName] = useState("");
  const [otherNames, setOtherNames] = useState<string[]>([]);
  const [tradeKey, setTradeKey] = useState(0);
  const [taxKey, setTaxKey] = useState(0);
  const [otherKey, setOtherKey] = useState(0);

  const [values, setValues] = useState({
    company: "",
    sector: "",
    employees: "",
    name: "",
    email: "",
    phone: "",
    category: categories[0]?.value || "patron",
    motivation: "",
  });

  const [query, sync] = useUrlQuery();
  const queryCategory = query.get("category");
  useEffect(() => {
    if (queryCategory && categories.some((c) => c.value === queryCategory)) {
      setValues((v) => ({ ...v, category: queryCategory }));
    }
  }, [queryCategory, categories]);

  const set =
    (key: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value }));

  if (state.status === "success") {
    return (
      <div className="rounded-xl border border-green/30 bg-green/5 p-8 text-center">
        <h3 className="text-xl font-bold text-navy">{t("successTitle")}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{t("membershipSuccess")}</p>
      </div>
    );
  }

  const steps = [t("companyInfo"), t("contactInfo"), t("membershipDetails"), t("documents")];
  const canNext =
    step === 0
      ? values.company.trim().length > 0
      : step === 1
        ? values.name.trim().length > 0 && /\S+@\S+\.\S+/.test(values.email)
        : true;

  return (
    <form action={action} className="rounded-xl border border-surface-alt bg-white p-6 shadow-sm sm:p-8">
      {sync}
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-red">
          {t("step", { current: step + 1, total: steps.length })}
        </p>
        <div className="mt-3 flex items-center gap-2">
          {steps.map((label, i) => (
            <div key={label} className="flex flex-1 flex-col gap-1.5">
              <div className={`h-1.5 rounded-full ${i <= step ? "bg-navy" : "bg-surface-alt"}`} />
              <span className={`text-[11px] font-semibold ${i <= step ? "text-navy" : "text-ink-soft/60"}`}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={step === 0 ? "space-y-4" : "hidden"}>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("company")} *</span>
          <input name="company" required value={values.company} onChange={set("company")} className={inputCls} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("sector")}</span>
          {sectors.length > 0 ? (
            <select name="sector" value={values.sector} onChange={set("sector")} className={inputCls}>
              <option value="">—</option>
              {sectors.map((sector) => (
                <option key={sector}>{sector}</option>
              ))}
            </select>
          ) : (
            <input name="sector" value={values.sector} onChange={set("sector")} className={inputCls} />
          )}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("employees")}</span>
          <select name="employees" value={values.employees} onChange={set("employees")} className={inputCls}>
            <option value="">—</option>
            {(bands.length ? bands : ["1–10", "11–50", "51–200", "200+"]).map((band) => (
              <option key={band}>{band}</option>
            ))}
          </select>
        </label>
      </div>

      <div className={step === 1 ? "space-y-4" : "hidden"}>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("name")} *</span>
          <input name="name" required value={values.name} onChange={set("name")} className={inputCls} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{t("email")} *</span>
            <input type="email" name="email" required value={values.email} onChange={set("email")} className={inputCls} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">{t("phone")}</span>
            <input name="phone" value={values.phone} onChange={set("phone")} className={inputCls} />
          </label>
        </div>
      </div>

      <div className={step === 2 ? "space-y-4" : "hidden"}>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("membershipCategory")}</span>
          <select name="category" value={values.category} onChange={set("category")} className={inputCls} required>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("motivation")}</span>
          <textarea name="motivation" rows={5} value={values.motivation} onChange={set("motivation")} className={inputCls} />
        </label>
      </div>

      <div className={step === 3 ? "space-y-4" : "hidden"}>
        <p className="text-sm text-ink-soft">{t("fileHint")}</p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("tradeRegister")} *</span>
          <input
            key={tradeKey}
            name="tradeRegister"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            required
            className="block w-full text-sm"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setFileError(fileProblem(file, t));
              setTradeName(file?.name || "");
            }}
          />
          {tradeName && (
            <button
              type="button"
              className="mt-1 text-xs font-semibold text-red"
              onClick={() => {
                setTradeName("");
                setTradeKey((key) => key + 1);
              }}
            >
              {t("removeFile")} {tradeName}
            </button>
          )}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("taxDocument")} *</span>
          <input
            key={taxKey}
            name="taxDocument"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            required
            className="block w-full text-sm"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setFileError(fileProblem(file, t));
              setTaxName(file?.name || "");
            }}
          />
          {taxName && (
            <button
              type="button"
              className="mt-1 text-xs font-semibold text-red"
              onClick={() => {
                setTaxName("");
                setTaxKey((key) => key + 1);
              }}
            >
              {t("removeFile")} {taxName}
            </button>
          )}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">{t("otherDocuments")}</span>
          <input
            key={otherKey}
            name="otherDocuments"
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            className="block w-full text-sm"
            onChange={(e) => {
              const files = [...(e.target.files || [])];
              const bad = files.map((file) => fileProblem(file, t)).find(Boolean);
              setFileError(bad || null);
              setOtherNames(files.map((file) => file.name));
            }}
          />
          {otherNames.length > 0 && (
            <button
              type="button"
              className="mt-1 text-xs font-semibold text-red"
              onClick={() => {
                setOtherNames([]);
                setOtherKey((key) => key + 1);
              }}
            >
              {t("removeFile")}
            </button>
          )}
          {otherNames.length > 0 && <p className="mt-1 text-xs text-ink-soft">{otherNames.join(", ")}</p>}
        </label>
        {fileError && <p className="text-sm font-medium text-red">{fileError}</p>}
      </div>

      <LegalNotice className="mt-4" />

      {state.status === "error" && (
        <p className="mt-4 rounded-md bg-red/5 p-3 text-sm font-medium text-red" role="alert">
          {state.message || t("error")}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className={`rounded-md border-2 border-navy/20 px-5 py-2.5 text-sm font-bold text-navy ${step === 0 ? "invisible" : ""}`}
        >
          {t("back")}
        </button>
        {step < steps.length - 1 ? (
          <button
            type="button"
            disabled={!canNext}
            onClick={() => setStep((s) => s + 1)}
            className="rounded-md bg-navy px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {t("next")}
          </button>
        ) : (
          <button
            type="submit"
            disabled={pending || Boolean(fileError)}
            className="rounded-md bg-red px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60"
          >
            {pending ? t("sending") : t("submitApplication")}
          </button>
        )}
      </div>
    </form>
  );
}
