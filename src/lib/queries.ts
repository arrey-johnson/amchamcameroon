import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getPayloadClient, type AppLocale } from "@/lib/payload";
import { sortByLeadershipRole } from "@/lib/utils";
import type {
  BoardMember,
  Committee,
  Event,
  GalleryAlbum,
  Benefit,
  HeroSlide,
  List,
  Member,
  MembershipCategory,
  News,
  Newsletter,
  Page,
  Pillar,
  Popup,
  Resource,
  Setting,
  TickerItem,
  UsNew,
} from "@/payload-types";

/** Cross-request cache TTL (seconds). Admin edits also bust tags via hooks. */
const REVALIDATE = 60;

function cached<T>(key: string[], tags: string[], fn: () => Promise<T>): Promise<T> {
  return unstable_cache(fn, key, { revalidate: REVALIDATE, tags })();
}

/** Settings — used on every page (layout). Deduped per request + cached. */
export const getSettings = cache(async (locale: AppLocale): Promise<Setting> =>
  cached(["settings", locale], ["settings"], async () => {
    const payload = await getPayloadClient();
    return payload.findGlobal({ slug: "settings", locale });
  }),
);

export const getTickerItems = cache(async (locale: AppLocale): Promise<TickerItem[]> =>
  cached(["ticker", locale], ["ticker-items"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "ticker-items",
      where: {
        and: [
          { active: { equals: true } },
          { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: new Date().toISOString() } }] },
          { or: [{ endDate: { exists: false } }, { endDate: { greater_than: new Date().toISOString() } }] },
        ],
      },
      sort: "order",
      locale,
      limit: 20,
    });
    return res.docs;
  }),
);

export async function getHeroSlides(locale: AppLocale): Promise<HeroSlide[]> {
  return cached(["hero-slides", locale], ["hero-slides"], async () => {
    const payload = await getPayloadClient();
    const now = new Date().toISOString();
    const res = await payload.find({
      collection: "hero-slides",
      where: {
        and: [
          { active: { equals: true } },
          { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
          { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] },
        ],
      },
      sort: "order",
      locale,
      limit: 8,
    });
    return res.docs;
  });
}

export async function getUpcomingEvents(locale: AppLocale, limit = 3): Promise<Event[]> {
  return cached(["events-upcoming", locale, String(limit)], ["events"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "events",
      where: { startAt: { greater_than_equal: new Date().toISOString() } },
      sort: "startAt",
      locale,
      limit,
    });
    return res.docs;
  });
}

export async function getPastEvents(locale: AppLocale, limit = 12): Promise<Event[]> {
  return cached(["events-past", locale, String(limit)], ["events"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "events",
      where: { startAt: { less_than: new Date().toISOString() } },
      sort: "-startAt",
      locale,
      limit,
    });
    return res.docs;
  });
}

export async function getLatestNews(
  locale: AppLocale,
  limit = 6,
  category?: string,
): Promise<News[]> {
  return cached(
    ["news-latest", locale, String(limit), category || "all"],
    ["news"],
    async () => {
      const payload = await getPayloadClient();
      const now = new Date().toISOString();
      const window = [
        { or: [{ publishedAt: { exists: false } }, { publishedAt: { less_than_equal: now } }] },
        { or: [{ hideAfter: { exists: false } }, { hideAfter: { greater_than: now } }] },
      ];
      const res = await payload.find({
        collection: "news",
        where: category ? { and: [{ category: { equals: category } }, ...window] } : { and: window },
        sort: "-publishedAt",
        locale,
        limit,
      });
      return res.docs;
    },
  );
}

export async function getNewsWithCover(locale: AppLocale, limit = 60): Promise<News[]> {
  return cached(["news-with-cover", locale, String(limit)], ["news"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "news",
      where: {
        and: [
          { coverImage: { exists: true } },
          { or: [{ publishedAt: { exists: false } }, { publishedAt: { less_than_equal: new Date().toISOString() } }] },
          { or: [{ hideAfter: { exists: false } }, { hideAfter: { greater_than: new Date().toISOString() } }] },
        ],
      },
      sort: "-publishedAt",
      locale,
      limit,
    });
    return res.docs;
  });
}

export async function getUSNews(locale: AppLocale, limit = 4): Promise<UsNew[]> {
  return cached(["us-news", locale, String(limit)], ["us-news"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "us-news",
      where: {
        and: [
          { approved: { equals: true } },
          {
            or: [
              { expiresAt: { exists: false } },
              { expiresAt: { greater_than: new Date().toISOString() } },
            ],
          },
        ],
      },
      sort: "-publishedAt",
      locale,
      limit,
    });
    return res.docs;
  });
}

export async function getFeaturedMembers(locale: AppLocale): Promise<Member[]> {
  return cached(["members-featured", locale], ["members"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "members",
      where: { featured: { equals: true } },
      sort: "order",
      locale,
      limit: 200,
    });
    return res.docs;
  });
}

export async function getAllMembers(locale: AppLocale): Promise<Member[]> {
  return cached(["members-all", locale], ["members"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "members",
      sort: "order",
      locale,
      limit: 300,
    });
    return res.docs;
  });
}

export async function getBoard(
  locale: AppLocale,
  group: "board" | "executive",
): Promise<BoardMember[]> {
  return cached(["board-by-term-v8", locale, group], ["board-members"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "board-members",
      where: { group: { equals: group } },
      sort: "-year,order",
      locale,
      // depth 2 so photo → media (+ image sizes) is fully populated for PersonCard.
      depth: 2,
      limit: 200,
    });
    // Always lead with President → Vice President → Treasurer → … regardless of CMS order.
    return sortByLeadershipRole(res.docs);
  });
}

export async function getCommittees(locale: AppLocale): Promise<Committee[]> {
  return cached(["committees", locale], ["committees"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "committees",
      where: { active: { not_equals: false } },
      sort: "order",
      locale,
      depth: 1,
      limit: 50,
    });
    return res.docs;
  });
}

export async function getCommittee(locale: AppLocale, slug: string): Promise<Committee | null> {
  return cached(["committee", locale, slug], ["committees"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "committees",
      where: { slug: { equals: slug } },
      locale,
      depth: 2,
      limit: 1,
    });
    return res.docs[0] ?? null;
  });
}

export async function getNewsletters(locale: AppLocale): Promise<Newsletter[]> {
  return cached(["newsletters", locale], ["newsletters"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "newsletters",
      sort: "-date",
      locale,
      limit: 100,
    });
    return res.docs;
  });
}

export async function getPage(locale: AppLocale, slug: string): Promise<Page | null> {
  return cached(["page", locale, slug], ["pages"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "pages",
      where: { slug: { equals: slug } },
      locale,
      depth: 2,
      limit: 1,
    });
    return res.docs[0] ?? null;
  });
}

export async function getNewsArticle(locale: AppLocale, slug: string): Promise<News | null> {
  return cached(["news-article", locale, slug], ["news"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "news",
      where: { slug: { equals: slug } },
      locale,
      depth: 2,
      limit: 1,
    });
    return res.docs[0] ?? null;
  });
}

export async function getPillars(locale: AppLocale): Promise<Pillar[]> {
  return cached(["pillars", locale], ["pillars"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: "pillars", sort: "order", locale, limit: 20 });
    return res.docs;
  });
}

export async function getBenefits(locale: AppLocale): Promise<Benefit[]> {
  return cached(["benefits", locale], ["benefits"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: "benefits", sort: "order", locale, limit: 30 });
    return res.docs;
  });
}

export async function getMembershipCategories(locale: AppLocale): Promise<MembershipCategory[]> {
  return cached(["membership-categories", locale], ["membership-categories"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "membership-categories",
      sort: "order",
      locale,
      depth: 1,
      limit: 20,
    });
    return res.docs;
  });
}

export async function getResources(locale: AppLocale): Promise<Resource[]> {
  return cached(["resources", locale], ["resources"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({ collection: "resources", sort: "order", locale, limit: 50 });
    return res.docs;
  });
}

export async function getLists(locale: AppLocale): Promise<List> {
  return cached(["lists", locale], ["lists"], async () => {
    const payload = await getPayloadClient();
    return payload.findGlobal({ slug: "lists", locale });
  });
}

export async function getActivePopup(locale: AppLocale): Promise<Popup | null> {
  return cached(["popup", locale], ["popups"], async () => {
    const payload = await getPayloadClient();
    const now = new Date().toISOString();
    const res = await payload.find({
      collection: "popups",
      where: {
        and: [
          { active: { equals: true } },
          { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
          { or: [{ endDate: { exists: false } }, { endDate: { greater_than: now } }] },
        ],
      },
      sort: "-startDate",
      locale,
      depth: 1,
      limit: 1,
    });
    return res.docs[0] ?? null;
  });
}

export async function searchContent(
  locale: AppLocale,
  query: string,
): Promise<{ news: News[]; events: Event[]; members: Member[] }> {
  // Searches stay uncached — query-specific and should stay fresh
  const payload = await getPayloadClient();
  const [news, events, members] = await Promise.all([
    payload.find({
      collection: "news",
      where: { or: [{ title: { like: query } }, { excerpt: { like: query } }] },
      locale,
      limit: 10,
    }),
    payload.find({
      collection: "events",
      where: { or: [{ title: { like: query } }, { venue: { like: query } }] },
      locale,
      limit: 10,
    }),
    payload.find({
      collection: "members",
      where: { or: [{ name: { like: query } }, { sector: { like: query } }] },
      locale,
      limit: 10,
    }),
  ]);
  return { news: news.docs, events: events.docs, members: members.docs };
}

export async function getGalleryAlbums(locale: AppLocale): Promise<GalleryAlbum[]> {
  return cached(["gallery", locale], ["gallery-albums"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "gallery-albums",
      sort: "-date",
      locale,
      limit: 50,
    });
    return res.docs;
  });
}

export async function getEvent(locale: AppLocale, slug: string): Promise<Event | null> {
  return cached(["event", locale, slug], ["events"], async () => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "events",
      where: { slug: { equals: slug } },
      locale,
      depth: 2,
      limit: 1,
    });
    return res.docs[0] ?? null;
  });
}
