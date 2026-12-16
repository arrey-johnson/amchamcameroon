import type { CollectionConfig } from "payload";
import { anyStaff, editors, publishedOrStaff } from "@/access";
import { contributorsDraftOnly, fillSlug } from "@/hooks/content";
import { revalidateTags } from "@/hooks/revalidate";
import { previewUrl } from "@/lib/siteUrl";

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Page", plural: "Pages" },
  admin: {
    group: "Site",
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status"],
    description:
      "Fixed website pages such as About, Mission, Privacy, and Terms. Edit the text here — no technical changes needed.",
    preview: (doc, { locale }) => {
      const slug = String(doc?.slug || "");
      const path = slug === "privacy" || slug === "terms" ? `/${slug}` : `/about/${slug}`;
      return previewUrl(path, locale);
    },
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  access: {
    read: publishedOrStaff,
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  hooks: {
    beforeChange: [fillSlug, contributorsDraftOnly],
    afterChange: [revalidateTags("pages")],
    afterDelete: [revalidateTags("pages")],
  },
  versions: { drafts: true },
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "intro", type: "textarea", localized: true, admin: { description: "Lead paragraph under the page title." } },
    { name: "body", type: "richText", localized: true },
    { name: "coverImage", type: "upload", relationTo: "media", admin: { description: "Portrait or banner. Recommended portrait 3:4." } },
    {
      name: "signatoryName",
      type: "text",
      label: "Signatory name",
      admin: { description: "Optional. Shown under embassy and president letters." },
    },
    { name: "signatoryTitle", type: "text", localized: true, label: "Signatory title" },
    {
      name: "signatoryPhoto",
      type: "upload",
      relationTo: "media",
      label: "Signatory photo",
      admin: { description: "Square portrait, about 800×800. The cover image is used when this is empty." },
    },
    { name: "signatoryDate", type: "date", label: "Letter date" },
    {
      name: "seo",
      type: "group",
      fields: [
        { name: "metaTitle", type: "text", localized: true },
        { name: "metaDescription", type: "textarea", localized: true },
      ],
    },
  ],
};
