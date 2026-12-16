import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { s3Storage } from "@payloadcms/storage-s3";
import { cloudStoragePlugin } from "@payloadcms/plugin-cloud-storage";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import sharp from "sharp";
import { supabaseStorageAdapter } from "@/lib/supabaseStorage";

import { Users } from "@/collections/Users";
import { Media } from "@/collections/Media";
import { HeroSlides } from "@/collections/HeroSlides";
import { TickerItems } from "@/collections/TickerItems";
import { News } from "@/collections/News";
import { Events } from "@/collections/Events";
import { Newsletters } from "@/collections/Newsletters";
import { Members } from "@/collections/Members";
import { MemberAccounts } from "@/collections/MemberAccounts";
import { MembershipRenewals } from "@/collections/MembershipRenewals";
import { BoardMembers } from "@/collections/BoardMembers";
import { Committees } from "@/collections/Committees";
import { Pages } from "@/collections/Pages";
import { Submissions } from "@/collections/Submissions";
import { USNews } from "@/collections/USNews";
import { GalleryAlbums } from "@/collections/GalleryAlbums";
import { Settings } from "@/globals/Settings";
import { Lists } from "@/globals/Lists";
import { Pillars } from "@/collections/Pillars";
import { Benefits } from "@/collections/Benefits";
import { MembershipCategories } from "@/collections/MembershipCategories";
import { Resources } from "@/collections/Resources";
import { Popups } from "@/collections/Popups";
import { publicSiteUrl } from "@/lib/siteUrl";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const rawDatabaseURI = process.env.DATABASE_URI || "file:./amcham.db";
// Supabase's session pooler (port 5432) caps the whole project at 15 clients,
// which Next.js builds exhaust (EMAXCONNSESSION). Always use the transaction
// pooler (port 6543) instead — it multiplexes many short-lived clients, which
// is what a build/prerender + serverless workload needs.
const databaseURI = rawDatabaseURI.replace(
  /(\.pooler\.supabase\.com:)5432\//,
  "$16543/",
);
const usePostgres = databaseURI.startsWith("postgres");
const isLocalPostgres = /localhost|127\.0\.0\.1/.test(databaseURI);

// Local file → SQLite. postgres:// → Postgres (Supabase in this project).
const db = usePostgres
  ? postgresAdapter({
      pool: {
        connectionString: databaseURI,
        // Supabase pooler presents a cert chain Node's pg driver rejects as
        // self-signed when sslmode=require is treated as verify-full.
        ssl: isLocalPostgres ? undefined : { rejectUnauthorized: false },
        // Supabase session pooler (port 5432) caps clients at 15 across the
        // project. Keep local/runtime pools small so Vercel + this machine fit.
        // Prefer the transaction pooler (port 6543) in DATABASE_URI when possible.
        max: process.env.NEXT_PHASE === "phase-production-build" ? 2 : 3,
      },
      push: true,
    })
  : sqliteAdapter({
      // SQLite dev auto-push prompts interactively and stalls in non-TTY shells,
      // so rely on the committed migration instead.
      push: false,
      client: { url: databaseURI },
    });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const supabaseBucket = process.env.SUPABASE_STORAGE_BUCKET || "media";

// Prefer Supabase Storage REST (service role). Fall back to S3-compatible keys
// if those are set instead. Local disk is used when neither is configured.
const storagePlugins = supabaseUrl && supabaseServiceKey
  ? [
      cloudStoragePlugin({
        collections: {
          media: {
            adapter: supabaseStorageAdapter({
              url: supabaseUrl,
              serviceRoleKey: supabaseServiceKey,
              bucket: supabaseBucket,
            }),
            disableLocalStorage: true,
            disablePayloadAccessControl: true,
          },
        },
      }),
    ]
  : process.env.S3_BUCKET
    ? [
        s3Storage({
          collections: {
            media: {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) => {
                const key = [prefix, filename].filter(Boolean).join("/");
                return `${process.env.S3_ENDPOINT?.replace(/\/s3$/, "")}/object/public/${process.env.S3_BUCKET}/${key}`;
              },
            },
          },
          bucket: process.env.S3_BUCKET,
          config: {
            endpoint: process.env.S3_ENDPOINT,
            region: process.env.S3_REGION || "eu-central-1",
            forcePathStyle: true,
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
            },
          },
        }),
      ]
    : [];

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: " — AmCham Cameroon Admin",
      icons: [
        { type: "image/png", rel: "icon", url: "/favicon-32.png" },
        { type: "image/png", rel: "apple-touch-icon", url: "/apple-icon.png" },
      ],
    },
    components: {
      graphics: {
        Logo: "@/components/admin/Logo",
        Icon: "@/components/admin/Icon",
      },
      beforeLogin: ["@/components/admin/BeforeLogin"],
      beforeDashboard: ["@/components/admin/BeforeDashboard"],
      beforeNavLinks: ["@/components/admin/NavShortcuts"],
    },
  },
  // Order controls sidebar group order — keep in sync with the dashboard browse sections.
  collections: [
    // Messages
    Submissions,
    // Homepage
    HeroSlides,
    TickerItems,
    Pillars,
    Popups,
    // News & media
    News,
    Newsletters,
    GalleryAlbums,
    USNews,
    // People
    Events,
    Members,
    MembershipCategories,
    Benefits,
    MemberAccounts,
    MembershipRenewals,
    BoardMembers,
    Committees,
    // Site
    Pages,
    Resources,
    Media,
    Users,
  ],
  globals: [Settings, Lists],
  localization: {
    locales: [
      { label: "English", code: "en" },
      { label: "Français", code: "fr" },
    ],
    defaultLocale: "en",
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "dev-secret",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db,
  plugins: [...storagePlugins],
  sharp,
  serverURL: publicSiteUrl(),
});
