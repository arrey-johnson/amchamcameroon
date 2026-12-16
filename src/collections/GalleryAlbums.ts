import type { CollectionConfig } from "payload";
import { anyone, anyStaff, editors } from "@/access";
import { revalidateTags } from "@/hooks/revalidate";

export const GalleryAlbums: CollectionConfig = {
  slug: "gallery-albums",
  labels: { singular: "Album", plural: "Gallery" },
  admin: {
    group: "News & media",
    useAsTitle: "title",
    defaultColumns: ["title", "date"],
    description: "Photo albums from events and chamber activities shown in the Gallery. Photos about 1600×1200.",
    components: { edit: { beforeDocumentControls: ["@/components/admin/CopyFrenchFromEnglish"] } },
  },
  access: {
    read: anyone,
    create: anyStaff,
    update: anyStaff,
    delete: editors,
  },
  hooks: {
    afterChange: [revalidateTags("gallery-albums")],
    afterDelete: [revalidateTags("gallery-albums")],
  },
  defaultSort: "-date",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "date", type: "date", required: true },
    { name: "cover", type: "upload", relationTo: "media" },
    {
      name: "images",
      type: "array",
      fields: [
        { name: "image", type: "upload", relationTo: "media", required: true },
        { name: "caption", type: "text", localized: true },
      ],
    },
  ],
};
