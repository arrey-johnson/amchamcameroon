import { LegalDocument, legalMetadata } from "@/components/legal/LegalDocument";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = legalMetadata("terms");

export default async function TermsPage({ params }: Props) {
  const { locale } = await params;
  return <LegalDocument locale={locale} kind="terms" />;
}
