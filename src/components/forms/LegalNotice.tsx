"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function LegalNotice({ className = "" }: { className?: string }) {
  const t = useTranslations("forms");
  return (
    <p className={`text-xs leading-relaxed text-ink-soft ${className}`}>
      {t("legalBefore")}{" "}
      <Link href="/privacy" className="font-semibold text-navy underline">
        {t("privacy")}
      </Link>{" "}
      {t("legalAnd")}{" "}
      <Link href="/terms" className="font-semibold text-navy underline">
        {t("terms")}
      </Link>
      .
    </p>
  );
}
