import type { CollectionConfig } from "payload";
import { anyone, anyStaff, editors } from "@/access";
import { revalidateTags } from "@/hooks/revalidate";

export const Benefits: CollectionConfig = {
  slug: "benefits",
  labels: { singular: "Benefit", plural: "Benefits" },
  admin: {
    group: "People",
    useAsTitle: "title",
    defaultColumns: ["title", "showOnHomepage", "order"],
    description:
      "Membership benefits. The membership page lists all of them. Tick “Show on homepage” for the three reasons to join.",
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  access: {
    read: anyone,
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  hooks: {
    afterChange: [revalidateTags("benefits")],
    afterDelete: [revalidateTags("benefits")],
  },
  defaultSort: "order",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    {
      name: "text",
      type: "textarea",
      localized: true,
      admin: { description: "One sentence, about 160 characters." },
    },
    {
      name: "icon",
      type: "select",
      defaultValue: "advocacy",
      options: [
        { label: "Advocacy", value: "advocacy" },
        { label: "Networking", value: "networking" },
        { label: "Intelligence", value: "intelligence" },
        { label: "Matchmaking", value: "matchmaking" },
        { label: "Events", value: "events" },
        { label: "Promotion", value: "promotion" },
        { label: "Visa support", value: "visa" },
        { label: "Directory", value: "directory" },
      ],
    },
    {
      name: "showOnHomepage",
      type: "checkbox",
      defaultValue: false,
      label: "Show on homepage",
      admin: { position: "sidebar", description: "Include this benefit in the homepage “Why join” row." },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower numbers appear first." },
    },
  ],
};
