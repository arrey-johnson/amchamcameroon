import { getPayload } from "payload";
import config from "@payload-config";

/** Warns staff when the homepage has fewer than three active banners. */
export default async function HeroCountWarning() {
  const payload = await getPayload({ config });
  const { totalDocs } = await payload.count({
    collection: "hero-slides",
    where: { active: { equals: true } },
    overrideAccess: true,
  });
  if (totalDocs >= 3) return null;
  return (
    <div
      style={{
        margin: "0 0 16px",
        padding: "12px 14px",
        border: "1px solid #d97706",
        borderRadius: 8,
        background: "#fffbeb",
        color: "#92400e",
        fontSize: 14,
      }}
    >
      Add at least three active banners so the homepage slider has a full rotation. {totalDocs} active now.
    </div>
  );
}
