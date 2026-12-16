import type { CollectionConfig } from "payload";
import { anyone, anyStaff, editors } from "@/access";
import { revalidateTags } from "@/hooks/revalidate";

export const MembershipCategories: CollectionConfig = {
  slug: "membership-categories",
  labels: { singular: "Membership category", plural: "Membership categories" },
  admin: {
    group: "People",
    useAsTitle: "name",
    defaultColumns: ["name", "order"],
    description:
      "Public tiers. The live site offers Patron and Sponsor. These records drive the categories page, the apply form, and the directory filter.",
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  access: {
    read: anyone,
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  hooks: {
    afterChange: [revalidateTags("membership-categories")],
    afterDelete: [revalidateTags("membership-categories")],
  },
  defaultSort: "order",
  fields: [
    { name: "name", type: "text", required: true, localized: true },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { description: "patron or sponsor. Used by the apply form and directory." },
    },
    {
      name: "blurb",
      type: "textarea",
      localized: true,
      admin: { description: "One sentence under the category name." },
    },
    {
      name: "dues",
      type: "text",
      localized: true,
      admin: { description: "e.g. Dues on request." },
    },
    {
      name: "features",
      type: "array",
      labels: { singular: "Feature", plural: "Features" },
      fields: [
        { name: "label", type: "text", required: true, localized: true },
        {
          name: "included",
          type: "checkbox",
          defaultValue: true,
          admin: { description: "Untick to hide this feature on this category." },
        },
      ],
    },
    {
      name: "creed",
      type: "upload",
      relationTo: "media",
      admin: { description: "Optional creed PDF. The download link appears only after a file is attached." },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: { description: "Optional image. Recommended 1200×800." },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower numbers appear first. Patron is usually 0." },
    },
  ],
};
