"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitCommitteeJoin, type FormState } from "@/app/actions";

const initial: FormState = { status: "idle" };
const inputCls =
  "w-full rounded-md border border-white/20 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-navy";

export function CommitteeJoinForm({
  committeeName,
  committeeSlug,
}: {
  committeeName: string;
  committeeSlug: string;
}) {
  const t = useTranslations("forms");
  const tCommittees = useTranslations("committees");
  const locale = useLocale();
  const [state, action, pending] = useActionState(submitCommitteeJoin, initial);
  const [open, setOpen] = useState(false);

  if (state.status === "success") {
    return (
      <div className="rounded-xl bg-green/10 p-6 text-sm font-medium text-navy">
        {t("committeeJoinSuccess")}
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="block w-full rounded-xl bg-navy p-6 text-left text-white transition-colors hover:bg-navy-dark"
      >
        <p className="text-base font-bold">{tCommittees("joinCommittee")}</p>
        <span className="mt-1 block text-sm text-white/80">{committeeName}</span>
      </button>
    );
  }

  return (
    <form action={action} className="space-y-3 rounded-xl bg-navy p-6 text-white">
      <p className="text-base font-bold">{tCommittees("joinCommittee")}</p>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="committee" value={committeeName} />
      <input type="hidden" name="committeeSlug" value={committeeSlug} />
      <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <input name="name" required placeholder={t("name")} className={inputCls} />
      <input type="email" name="email" required placeholder={t("email")} className={inputCls} />
      <input name="company" placeholder={t("company")} className={inputCls} />
      <textarea name="message" rows={3} placeholder={t("message")} className={inputCls} />
      {state.status === "error" && <p className="text-sm text-gold">{t("error")}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-red px-4 py-2.5 text-sm font-bold text-white hover:bg-red-dark disabled:opacity-60"
      >
        {pending ? t("sending") : t("send")}
      </button>
    </form>
  );
}
