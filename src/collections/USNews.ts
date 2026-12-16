import type { CollectionConfig } from "payload";
import { anyStaff, editors } from "@/access";
import { revalidateTags } from "@/hooks/revalidate";

export const USNews: CollectionConfig = {
  slug: "us-news",
  labels: { singular: "U.S. news item", plural: "U.S. news" },
  admin: {
    group: "News & media",
    useAsTitle: "title",
    defaultColumns: ["title", "source", "publishedAt", "expiresAt", "approved"],
    description:
      "Hand-picked U.S. trade and business headlines shown on the homepage. Uncheck Approved to hide an item. Paste the article URL. Set Expires so old headlines leave the site.",
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  hooks: {
    afterChange: [revalidateTags("us-news")],
    afterDelete: [revalidateTags("us-news")],
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true;
      return { approved: { equals: true } };
    },
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  defaultSort: "-publishedAt",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    {
      type: "row",
      fields: [
        { name: "source", type: "text", required: true, admin: { description: "e.g. U.S. Chamber of Commerce, Reuters" } },
        { name: "publishedAt", type: "date", required: true, defaultValue: () => new Date().toISOString() },
      ],
    },
    {
      name: "url",
      type: "text",
      required: true,
      admin: { description: "Link to the article itself, not the publisher’s home page." },
    },
    {
      name: "expiresAt",
      type: "date",
      label: "Hide after",
      admin: { description: "Optional. The headline leaves the website after this date." },
    },
    { name: "summary", type: "textarea", localized: true },
    { name: "approved", type: "checkbox", defaultValue: true, admin: { position: "sidebar" } },
  ],
};
