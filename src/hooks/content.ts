import type { CollectionBeforeChangeHook } from "payload";
import { slugify } from "@/lib/utils";

/** Fill an empty slug from the title or name being saved. */
export const fillSlug: CollectionBeforeChangeHook = ({ data }) => {
  if (!data || data.slug) return data;
  const source =
    (typeof data.title === "string" && data.title) ||
    (typeof data.name === "string" && data.name) ||
    "";
  if (source) data.slug = slugify(source).slice(0, 96);
  return data;
};

/** Contributors may save drafts. Publishing stays with editors and superadmins. */
export const contributorsDraftOnly: CollectionBeforeChangeHook = ({ data, req }) => {
  if (!data) return data;
  const role = (req.user as { role?: string } | undefined)?.role;
  if (role === "contributor") data._status = "draft";
  return data;
};
