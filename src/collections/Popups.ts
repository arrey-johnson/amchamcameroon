import type { CollectionConfig } from "payload";
import { anyStaff, editors } from "@/access";
import { revalidateTags } from "@/hooks/revalidate";

export const Popups: CollectionConfig = {
  slug: "popups",
  labels: { singular: "Pop-up", plural: "Pop-ups" },
  admin: {
    group: "Homepage",
    useAsTitle: "title",
    defaultColumns: ["title", "active", "startDate", "endDate"],
    description:
      "One announcement at a time. The site shows the active pop-up with the latest start date. Recommended image 1200×675.",
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true;
      return { active: { equals: true } };
    },
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  hooks: {
    afterChange: [revalidateTags("popups")],
    afterDelete: [revalidateTags("popups")],
  },
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    {
      name: "message",
      type: "textarea",
      localized: true,
      admin: { description: "Short announcement. Two or three sentences." },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: { description: "Optional image. Recommended 16:9, about 1200×675." },
    },
    {
      type: "row",
      fields: [
        { name: "buttonLabel", type: "text", localized: true, label: "Button text" },
        {
          name: "buttonUrl",
          type: "text",
          label: "Button link",
          admin: { description: "e.g. /events/annual-gala or a full URL." },
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "startDate", type: "date", label: "Show from" },
        { name: "endDate", type: "date", label: "Hide after" },
      ],
    },
    {
      name: "placement",
      type: "select",
      defaultValue: "home",
      options: [
        { label: "Homepage only", value: "home" },
        { label: "All public pages", value: "all" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "frequency",
      type: "select",
      defaultValue: "session",
      options: [
        { label: "Once per visit", value: "session" },
        { label: "Once a day", value: "day" },
        { label: "Once only", value: "once" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "active",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar", description: "Turn off to hide this pop-up without deleting it." },
    },
  ],
};
