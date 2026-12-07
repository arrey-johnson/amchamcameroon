/**
 * Keep only the approved public phone numbers on Settings.
 * Usage: npx payload run src/scripts/update-phones.ts
 */
import { getPayload } from "payload";
import config from "@payload-config";

const PRIMARY = "+237 677713705";
const SECONDARY = "+237 653332269";

const enBody =
  "Dear {{name}},\n\nThank you for contacting AmCham Cameroon. This is an automated confirmation that we have received your inquiry.\n\nA member of our team will respond within 1–2 business days.\n\nThis mailbox is not monitored for replies. For urgent matters, email ed@amchamcam.org or call +237 677713705.\n\nBest regards,\nAmCham Cameroon";
const frBody =
  "Cher/Chère {{name}},\n\nMerci d'avoir contacté AmCham Cameroun. Ceci est une confirmation automatique : nous avons bien reçu votre demande.\n\nUn membre de notre équipe vous répondra sous 1 à 2 jours ouvrés.\n\nCette adresse n'est pas suivie pour les réponses. Pour une urgence, écrivez à ed@amchamcam.org ou appelez le +237 677713705.\n\nCordialement,\nAmCham Cameroun";

const payload = await getPayload({ config });

const before = await payload.findGlobal({ slug: "settings", locale: "en", depth: 0 });
console.log(
  "Before phones:",
  (before.phones || []).map((p) => p.phone),
);

const updated = await payload.updateGlobal({
  slug: "settings",
  locale: "en",
  data: {
    phones: [{ phone: PRIMARY }, { phone: SECONDARY }],
    whatsappNumber: "237677713705",
    callNumber: "+237677713705",
    autoReplyBody: enBody,
  },
});

await payload.updateGlobal({
  slug: "settings",
  locale: "fr",
  data: {
    autoReplyBody: frBody,
  },
});

console.log(
  "After phones:",
  (updated.phones || []).map((p) => p.phone),
);
console.log("WhatsApp:", updated.whatsappNumber);
console.log("Call:", updated.callNumber);
console.log("Done.");
