import type { CollectionConfig } from "payload";
import { anyone, anyStaff, editors } from "@/access";
import { revalidateTags } from "@/hooks/revalidate";

export const Pillars: CollectionConfig = {
  slug: "pillars",
  labels: { singular: "Pillar", plural: "Pillars" },
  admin: {
    group: "Homepage",
    useAsTitle: "title",
    defaultColumns: ["title", "order"],
    description:
      "The four focus areas on the homepage and the Our Pillars page. Lower Order numbers appear first. Recommended photo: 1600×900.",
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  access: {
    read: anyone,
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  hooks: {
    afterChange: [revalidateTags("pillars")],
    afterDelete: [revalidateTags("pillars")],
  },
  defaultSort: "order",
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      localized: true,
      admin: { description: "Short name, e.g. Trade & Investment." },
    },
    {
      name: "text",
      type: "textarea",
      localized: true,
      admin: { description: "One or two sentences. Shown under the title." },
    },
    {
      name: "icon",
      type: "select",
      defaultValue: "trade",
      options: [
        { label: "Trade", value: "trade" },
        { label: "Policy", value: "policy" },
        { label: "People", value: "value" },
        { label: "Missions", value: "missions" },
      ],
      admin: {
        description: "Icon used when no photo is uploaded. Recommended photo: 1600×900 (16:9).",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: { description: "Optional photo, 16:9. The icon is used when this is empty." },
    },
    {
      name: "link",
      type: "text",
      admin: { description: "Where the card goes, e.g. /membership or /committees." },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower numbers appear first." },
    },
  ],
};
