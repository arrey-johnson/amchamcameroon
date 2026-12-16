import type { CollectionConfig } from "payload";
import { anyStaff, editors, publishedOrStaff } from "@/access";
import { contributorsDraftOnly, fillSlug } from "@/hooks/content";
import { revalidateTags } from "@/hooks/revalidate";
import { previewUrl } from "@/lib/siteUrl";

export const Committees: CollectionConfig = {
  slug: "committees",
  labels: { singular: "Committee", plural: "Committees" },
  admin: {
    group: "People",
    useAsTitle: "name",
    defaultColumns: ["name", "order", "active", "_status"],
    description: "Working committees shown on the website. Link the chair to a Leadership profile.",
    preview: (doc, { locale }) => previewUrl(`/committees/${doc?.slug || ""}`, locale),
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
    afterChange: [revalidateTags("committees")],
    afterDelete: [revalidateTags("committees")],
  },
  versions: { drafts: true },
  defaultSort: "order",
  fields: [
    { name: "name", type: "text", required: true, localized: true },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { description: "Web address, e.g. tax. Lowercase letters and hyphens. Filled from the name if left empty." },
    },
    {
      name: "mission",
      type: "textarea",
      localized: true,
      admin: { description: "One sentence on what this committee does." },
    },
    { name: "summary", type: "textarea", localized: true, admin: { description: "Short intro under the page title. Falls back to the mission." } },
    { name: "description", type: "richText", localized: true },
    {
      name: "focusAreas",
      type: "array",
      admin: { description: "Leave empty to hide the Focus areas block on the public page." },
      fields: [{ name: "area", type: "text", localized: true }],
    },
    {
      name: "chairPerson",
      type: "relationship",
      relationTo: "board-members",
      label: "Chair",
      admin: { description: "Leadership profile. Photo and company come from that record." },
    },
    {
      name: "coChair",
      type: "relationship",
      relationTo: "board-members",
      label: "Co-chair",
    },
    {
      name: "chair",
      type: "text",
      label: "Chair name override",
      admin: { description: "Used only when no Leadership profile is linked." },
    },
    {
      name: "members",
      type: "relationship",
      relationTo: "members",
      hasMany: true,
      label: "Member companies",
    },
    {
      name: "contactEmail",
      type: "email",
      label: "Committee email",
      admin: { description: "Optional. Shown on the committee page." },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      admin: { description: "Optional banner. Recommended 16:9, 1600×900." },
    },
    {
      name: "active",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar", description: "Inactive committees stay in the admin and are hidden on the website." },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower numbers appear first." },
    },
  ],
};
