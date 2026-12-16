import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const FIELDS = [
  ["company", "Company / Organisation", "Entreprise / Organisation"],
  ["sector", "Sector", "Secteur"],
  ["employees", "Number of employees", "Nombre d'employés"],
  ["name", "Contact name", "Nom du contact"],
  ["email", "Email", "Email"],
  ["phone", "Phone", "Téléphone"],
  ["category", "Category (Patron or Sponsor)", "Catégorie (Patron ou Sponsor)"],
  ["motivation", "Why do you want to join?", "Pourquoi souhaitez-vous adhérer ?"],
] as const;

/** Fillable membership application. Staff can replace this file from Settings. */
export async function buildApplicationPdf(locale: "en" | "fr"): Promise<Uint8Array> {
  const fr = locale === "fr";
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const form = pdf.getForm();
  page.drawText(fr ? "Demande d'adhésion — AmCham Cameroun" : "Membership application — AmCham Cameroon", {
    x: 48,
    y: 790,
    size: 16,
    font: bold,
    color: rgb(0.14, 0.18, 0.49),
  });
  page.drawText(
    fr
      ? "Formulaire à remplir. Envoyez-le avec le registre de commerce et la déclaration fiscale à ed@amchamcam.org."
      : "Fill in this form. Email it with your trade register and tax declaration to ed@amchamcam.org.",
    { x: 48, y: 768, size: 9, font, color: rgb(0.2, 0.2, 0.2) },
  );

  let y = 730;
  for (const [name, en, frLabel] of FIELDS) {
    const tall = name === "motivation";
    page.drawText(fr ? frLabel : en, { x: 48, y, size: 10, font: bold });
    const field = form.createTextField(name);
    field.addToPage(page, { x: 48, y: y - (tall ? 72 : 22), width: 500, height: tall ? 64 : 18 });
    if (tall) field.enableMultiline();
    y -= tall ? 96 : 48;
  }
  page.drawText(fr ? "Date et signature" : "Date and signature", { x: 48, y: y, size: 10, font: bold });
  page.drawLine({ start: { x: 48, y: y - 36 }, end: { x: 280, y: y - 36 }, thickness: 0.6, color: rgb(0.2, 0.2, 0.2) });
  return pdf.save();
}
