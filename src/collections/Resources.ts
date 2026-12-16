import type { CollectionConfig } from "payload";
import { anyone, anyStaff, editors } from "@/access";
import { revalidateTags } from "@/hooks/revalidate";

export const Resources: CollectionConfig = {
  slug: "resources",
  labels: { singular: "Resource", plural: "Resources" },
  admin: {
    group: "Site",
    useAsTitle: "title",
    defaultColumns: ["title", "category", "order"],
    description: "External links on the Resources page. Lower Order numbers appear first.",
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  access: {
    read: anyone,
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  hooks: {
    afterChange: [revalidateTags("resources")],
    afterDelete: [revalidateTags("resources")],
  },
  defaultSort: "order",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    {
      name: "description",
      type: "textarea",
      localized: true,
      admin: { description: "One sentence explaining why a member would open this link." },
    },
    {
      name: "url",
      type: "text",
      required: true,
      admin: { description: "Full address, including https://." },
    },
    { name: "category", type: "text", localized: true, admin: { description: "Optional grouping label." } },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower numbers appear first." },
    },
  ],
};
