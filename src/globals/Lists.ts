import type { GlobalConfig } from "payload";
import { anyone, editors } from "@/access";
import { revalidateGlobal } from "@/hooks/revalidate";

export const Lists: GlobalConfig = {
  slug: "lists",
  label: "Lists",
  admin: {
    group: "Site",
    description:
      "Choices used by the membership form: sectors and employee bands. Event and news labels are the public names for the existing categories.",
  },
  access: {
    read: anyone,
    update: editors,
  },
  hooks: {
    afterChange: [revalidateGlobal("lists")],
  },
  fields: [
    {
      name: "sectors",
      type: "array",
      labels: { singular: "Sector", plural: "Sectors" },
      admin: { description: "Shown in the membership application. Example: Banking, Energy, Logistics." },
      fields: [{ name: "name", type: "text", required: true, localized: true, label: "Sector" }],
    },
    {
      name: "employeeBands",
      type: "array",
      labels: { singular: "Band", plural: "Employee bands" },
      admin: { description: "Example: 1–10, 11–50, 51–200, 200+." },
      fields: [{ name: "label", type: "text", required: true, label: "Band" }],
    },
    {
      name: "eventCategories",
      type: "array",
      labels: { singular: "Event category", plural: "Event categories" },
      fields: [
        { name: "value", type: "text", required: true, admin: { description: "Stored value, e.g. networking." } },
        { name: "label", type: "text", required: true, localized: true },
      ],
    },
    {
      name: "newsCategories",
      type: "array",
      labels: { singular: "News category", plural: "News categories" },
      fields: [
        { name: "value", type: "text", required: true, admin: { description: "Stored value, e.g. press-release." } },
        { name: "label", type: "text", required: true, localized: true },
      ],
    },
  ],
};
