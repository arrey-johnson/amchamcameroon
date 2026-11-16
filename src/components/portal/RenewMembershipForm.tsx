"use client";

import { useActionState } from "react";
import { requestMembershipRenewal, type PortalAuthState } from "@/app/portal-actions";

const initial: PortalAuthState = { status: "idle" };

type Props = {
  labels: {
    methodLegend: string;
    card: string;
    cardHint: string;
    momo: string;
    momoHint: string;
    period: string;
    periodOneYear: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    gatewayNote: string;
    errorAuth: string;
    errorMethod: string;
    errorFailed: string;
  };
};

export function RenewMembershipForm({ labels }: Props) {
  const [state, action, pending] = useActionState(requestMembershipRenewal, initial);

  if (state.status === "success") {
    return (
      <div className="space-y-3 rounded-xl border border-green/20 bg-green/5 p-5" role="status">
        <h3 className="text-base font-bold text-navy">{labels.successTitle}</h3>
        <p className="text-sm leading-relaxed text-ink-soft">{labels.successBody}</p>
        <p className="text-xs leading-relaxed text-ink-soft">{labels.gatewayNote}</p>
      </div>
    );
  }

  const errorText =
    state.message === "auth"
      ? labels.errorAuth
      : state.message === "method"
        ? labels.errorMethod
        : state.message === "failed"
          ? labels.errorFailed
          : null;

  return (
    <form action={action} className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="text-sm font-bold text-ink">{labels.methodLegend}</legend>

        <label className="flex cursor-pointer gap-3 rounded-xl border border-ink/10 bg-white p-4 transition hover:border-navy/30 has-[:checked]:border-navy has-[:checked]:bg-navy/[0.03]">
          <input
            type="radio"
            name="paymentMethod"
            value="card"
            defaultChecked
            className="mt-1 h-4 w-4 accent-navy"
          />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-ink">{labels.card}</span>
            <span className="mt-0.5 block text-xs text-ink-soft">{labels.cardHint}</span>
          </span>
        </label>

        <label className="flex cursor-pointer gap-3 rounded-xl border border-ink/10 bg-white p-4 transition hover:border-navy/30 has-[:checked]:border-navy has-[:checked]:bg-navy/[0.03]">
          <input type="radio" name="paymentMethod" value="momo" className="mt-1 h-4 w-4 accent-navy" />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-ink">{labels.momo}</span>
            <span className="mt-0.5 block text-xs text-ink-soft">{labels.momoHint}</span>
          </span>
        </label>
      </fieldset>

      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-ink">{labels.period}</span>
        <select
          name="periodYears"
          defaultValue="1"
          className="w-full rounded-md border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-navy"
        >
          <option value="1">{labels.periodOneYear}</option>
        </select>
      </label>

      {state.status === "error" && errorText && (
        <p className="rounded-md bg-red/5 px-3 py-2 text-sm font-medium text-red" role="alert">
          {errorText}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-md bg-red px-4 py-3 text-sm font-bold text-white transition hover:bg-red-dark disabled:opacity-60"
      >
        {pending ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}
