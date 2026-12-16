import type { Payload } from "payload";
import { lex } from "@/scripts/lexical";
import { LEGAL } from "@/content/legal";

type LocaleCopy = Record<string, unknown>;

function personKey(name: string): string {
  const parts = name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/esq\.?/g, "")
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((part) => part && part.length > 1);
  const last = parts[parts.length - 1] || "";
  const first = parts[0]?.[0] || "";
  return `${first}:${last}`;
}

const COMMITTEES = [
  {
    order: 1,
    slug: "tax",
    chair: "Guy Honoré Tchente",
    en: { name: "Tax", mission: "Dialogue with tax and customs authorities on behalf of members." },
    fr: { name: "Fiscalité", mission: "Dialogue avec les autorités fiscales et douanières au nom des membres." },
  },
  {
    order: 2,
    slug: "intellectual-property",
    chair: "Richard Fowang",
    en: { name: "Intellectual Property", mission: "Raise awareness of IP challenges and solutions." },
    fr: { name: "Propriété intellectuelle", mission: "Sensibiliser aux enjeux et solutions de la propriété intellectuelle." },
  },
  {
    order: 3,
    slug: "trade-investment",
    chair: "Laure Djoukam",
    en: { name: "Trade & Investment", mission: "Promote joint ventures and trade between the U.S. and Cameroon." },
    fr: { name: "Commerce & Investissement", mission: "Promouvoir les coentreprises et le commerce entre les États-Unis et le Cameroun." },
  },
  {
    order: 4,
    slug: "legal-csr",
    chair: "Sarada Nya",
    en: {
      name: "Legal and CSR",
      mission: "Legal awareness, bylaws and procedures, and AmCham's social and environmental presence.",
    },
    fr: {
      name: "Juridique et RSE",
      mission: "Sensibilisation juridique, statuts et procédures, et présence sociale et environnementale d'AmCham.",
    },
  },
  {
    order: 5,
    slug: "membership",
    chair: "Emilie Siewe",
    en: { name: "Membership", mission: "Communicate membership benefits and gather feedback." },
    fr: { name: "Adhésion", mission: "Faire connaître les avantages de l'adhésion et recueillir les retours des membres." },
  },
  {
    order: 6,
    slug: "ethics-governance",
    chair: "Ebenezer Bodylawson",
    en: { name: "Ethics and Governance", mission: "Promote ethics and good corporate governance." },
    fr: { name: "Éthique et gouvernance", mission: "Promouvoir l'éthique et la bonne gouvernance d'entreprise." },
  },
  {
    order: 7,
    slug: "public-relations",
    chair: "Lawrence Abunaw",
    en: { name: "Public Relations", mission: "Relations with sister organisations (GICAM, UK Chamber)." },
    fr: { name: "Relations publiques", mission: "Relations avec les organisations sœurs (GICAM, Chambre britannique)." },
  },
  {
    order: 8,
    slug: "energy",
    chair: "John Tomich",
    coChair: "Hélène Dengoue",
    en: { name: "Energy", mission: "Agenda set by the state of the industry." },
    fr: { name: "Énergie", mission: "Un ordre du jour dicté par l'état du secteur." },
  },
  {
    order: 9,
    slug: "events",
    chair: "Marie Paul Matouke",
    en: { name: "Events", mission: "Plan and manage the gala, WEN and luncheons." },
    fr: { name: "Événements", mission: "Planifier et organiser le gala, le WEN et les déjeuners." },
  },
];

const PILLARS = [
  {
    order: 1,
    icon: "trade",
    link: "/membership",
    en: { title: "Trade & Investment", text: "Connecting Cameroonian and American businesses to bilateral trade and investment opportunities." },
    fr: { title: "Commerce & Investissement", text: "Connecter les entreprises camerounaises et américaines aux opportunités de commerce et d'investissement bilatéraux." },
  },
  {
    order: 2,
    icon: "policy",
    link: "/committees",
    en: { title: "Policy & Advocacy", text: "Engaging government and institutions to champion a better business climate." },
    fr: { title: "Politiques & Plaidoyer", text: "Dialoguer avec le gouvernement et les institutions pour un meilleur climat des affaires." },
  },
  {
    order: 3,
    icon: "value",
    link: "/membership",
    en: { title: "Membership Value", text: "Networking, business intelligence, visibility and services that grow your company." },
    fr: { title: "Valeur pour les membres", text: "Réseautage, intelligence économique, visibilité et services pour développer votre entreprise." },
  },
  {
    order: 4,
    icon: "missions",
    link: "/events?category=trade-mission",
    en: { title: "Trade Missions", text: "Leading delegations of Cameroonian businesses to trade shows and partners in the USA." },
    fr: { title: "Missions commerciales", text: "Conduire des délégations d'entreprises camerounaises vers des salons et partenaires aux États-Unis." },
  },
];

const BENEFITS = [
  {
    order: 1,
    icon: "advocacy",
    home: true,
    en: { title: "Advocacy that counts", text: "A collective voice with government, the U.S. Embassy and the U.S. Chamber of Commerce." },
    fr: { title: "Un plaidoyer qui compte", text: "Une voix collective auprès du gouvernement, de l'Ambassade des États-Unis et de la U.S. Chamber of Commerce." },
  },
  {
    order: 2,
    icon: "networking",
    home: true,
    en: { title: "A powerful network", text: "Direct access to decision-makers across every sector of the economy." },
    fr: { title: "Un réseau puissant", text: "Un accès direct aux décideurs de tous les secteurs de l'économie." },
  },
  {
    order: 3,
    icon: "intelligence",
    home: true,
    en: { title: "Business intelligence", text: "Market briefings, trade data and first-hand insight on U.S.–Cameroon opportunities." },
    fr: { title: "Intelligence économique", text: "Briefings de marché, données commerciales et informations de première main sur les opportunités É.-U.–Cameroun." },
  },
  {
    order: 4,
    icon: "matchmaking",
    home: false,
    en: { title: "Business Matchmaking", text: "Introductions and referrals to partners, clients and suppliers in Cameroon and the USA." },
    fr: { title: "Mise en relation d'affaires", text: "Introductions et recommandations vers des partenaires, clients et fournisseurs au Cameroun et aux USA." },
  },
  {
    order: 5,
    icon: "visa",
    home: false,
    en: { title: "Business Visa Facilitation", text: "Support letters and guidance for member executives travelling to the United States." },
    fr: { title: "Facilitation des visas d'affaires", text: "Lettres de soutien et accompagnement pour les dirigeants membres se rendant aux États-Unis." },
  },
  {
    order: 6,
    icon: "directory",
    home: false,
    en: { title: "E-Directory Listing", text: "Your company profile in the online members directory seen by partners worldwide." },
    fr: { title: "Annuaire en ligne", text: "Le profil de votre entreprise dans l'annuaire des membres consulté par des partenaires du monde entier." },
  },
  {
    order: 7,
    icon: "events",
    home: false,
    en: { title: "Priority Event Access", text: "Member pricing and priority registration for all Chamber events and trade missions." },
    fr: { title: "Accès prioritaire aux événements", text: "Tarifs membres et inscription prioritaire à tous les événements et missions commerciales de la Chambre." },
  },
  {
    order: 8,
    icon: "promotion",
    home: false,
    en: { title: "Promotional Channels", text: "Visibility through our newsletter, website, social media and sponsorship packages." },
    fr: { title: "Canaux de promotion", text: "Visibilité via notre newsletter, notre site web, nos réseaux sociaux et nos offres de sponsoring." },
  },
];

const FEATURES = [
  ["directoryListing", "Members directory listing", "Inscription à l'annuaire des membres", true],
  ["eventAccess", "Member rates at all events", "Tarifs membres à tous les événements", true],
  ["committees", "Committee participation", "Participation aux comités", true],
  ["votingRights", "Voting rights at the General Assembly", "Droit de vote à l'Assemblée générale", true],
  ["boardEligibility", "Board eligibility", "Éligibilité au Conseil d'administration", true],
  ["logoHomepage", "Logo on the website homepage", "Logo sur la page d'accueil du site", true],
  ["sponsorVisibility", "Priority sponsorship opportunities", "Opportunités de sponsoring prioritaires", false],
] as const;

const RESOURCES = [
  {
    order: 1,
    url: "https://cm.usembassy.gov",
    en: { title: "U.S. Embassy Cameroon", description: "Consular services, travel information, and official updates from the U.S. Mission in Cameroon." },
    fr: { title: "Ambassade des États-Unis au Cameroun", description: "Services consulaires, informations de voyage et actualités officielles de la mission américaine au Cameroun." },
  },
  {
    order: 2,
    url: "https://www.uschamber.com",
    en: { title: "U.S. Chamber of Commerce", description: "The world's largest business federation, and AmCham Cameroon's affiliate." },
    fr: { title: "U.S. Chamber of Commerce", description: "La plus grande fédération d'entreprises au monde, et l'affiliée d'AmCham Cameroun." },
  },
  {
    order: 3,
    url: "https://ustr.gov/countries-regions/africa/cameroon",
    en: { title: "U.S.–Cameroon Trade & Investment", description: "Official U.S. trade policy and market information for Cameroon." },
    fr: { title: "Commerce et investissement É.-U.–Cameroun", description: "Politique commerciale américaine et informations de marché sur le Cameroun." },
  },
  {
    order: 4,
    url: "https://agoa.info",
    en: { title: "AGOA.info", description: "African Growth and Opportunity Act preferences, data, and news." },
    fr: { title: "AGOA.info", description: "Préférences, données et actualités de l'African Growth and Opportunity Act." },
  },
  {
    order: 5,
    url: "https://www.amchamsinafrica.org",
    en: { title: "AmChams in Africa", description: "The network of American Chambers of Commerce across the continent." },
    fr: { title: "AmChams en Afrique", description: "Le réseau des Chambres de commerce américaines sur le continent." },
  },
  {
    order: 6,
    url: "https://www.trade.gov/cameroon",
    en: { title: "U.S. Commercial Service", description: "U.S. government support for companies exporting to or investing in Cameroon." },
    fr: { title: "U.S. Commercial Service", description: "L'appui du gouvernement américain aux entreprises qui exportent ou investissent au Cameroun." },
  },
];

async function saveLocales(
  payload: Payload,
  collection: "pages" | "committees" | "pillars" | "benefits" | "membership-categories" | "resources" | "popups",
  id: number | string | undefined,
  en: LocaleCopy,
  fr: LocaleCopy,
) {
  if (!id) {
    const created = await payload.create({
      collection,
      locale: "en",
      overrideAccess: true,
      draft: false,
      data: en as never,
    });
    await payload.update({
      collection,
      id: created.id,
      locale: "fr",
      overrideAccess: true,
      draft: false,
      data: fr as never,
    });
    return created.id;
  }
  await payload.update({ collection, id, locale: "en", overrideAccess: true, draft: false, data: en as never });
  await payload.update({ collection, id, locale: "fr", overrideAccess: true, draft: false, data: fr as never });
  return id;
}

function legalBody(kind: "privacy" | "terms", locale: "en" | "fr") {
  const doc = LEGAL[kind][locale];
  return lex(doc.sections.flatMap((section) => [{ h2: section.h }, { p: section.p }]));
}

async function ensurePage(payload: Payload, slug: "privacy" | "terms") {
  const found = await payload.find({
    collection: "pages",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (found.docs[0]) return;
  const en = LEGAL[slug].en;
  const fr = LEGAL[slug].fr;
  await saveLocales(
    payload,
    "pages",
    undefined,
    { title: en.title, slug, intro: en.intro, body: legalBody(slug, "en"), _status: "published" },
    { title: fr.title, intro: fr.intro, body: legalBody(slug, "fr"), _status: "published" },
  );
}

async function ensurePerson(payload: Payload, people: { id: number; name: string }[], label: string) {
  const key = personKey(label);
  const match = people.find((person) => personKey(person.name) === key);
  if (match) return match.id;
  const created = await payload.create({
    collection: "board-members",
    locale: "en",
    overrideAccess: true,
    data: { name: label, role: "Committee Chair", group: "committee-chair", order: 80 },
  });
  await payload.update({
    collection: "board-members",
    id: created.id,
    locale: "fr",
    overrideAccess: true,
    data: { role: "Président de comité" },
  });
  people.push({ id: created.id, name: label });
  return created.id;
}

/** Upserts the public copy this release moved into the admin. Safe to run more than once. */
export async function applyContentUpdate(payload: Payload): Promise<void> {
  await ensurePage(payload, "privacy");
  await ensurePage(payload, "terms");

  const settingsEn = await payload.findGlobal({ slug: "settings", locale: "en", fallbackLocale: false });
  if (!settingsEn.footerTagline) {
    await payload.updateGlobal({
      slug: "settings",
      locale: "en",
      overrideAccess: true,
      data: {
        footerTagline: "Promoting trade, investment and good business practices between Cameroon and the United States since 1994.",
      },
    });
  }
  const settingsFr = await payload.findGlobal({ slug: "settings", locale: "fr", fallbackLocale: false });
  if (!settingsFr.footerTagline) {
    await payload.updateGlobal({
      slug: "settings",
      locale: "fr",
      overrideAccess: true,
      data: {
        footerTagline:
          "Promouvoir le commerce, l'investissement et les bonnes pratiques d'affaires entre le Cameroun et les États-Unis depuis 1994.",
      },
    });
  }

  const peopleRes = await payload.find({ collection: "board-members", limit: 200, depth: 0, overrideAccess: true });
  const people = peopleRes.docs.map((doc) => ({ id: doc.id, name: doc.name }));

  for (const committee of COMMITTEES) {
    const found = await payload.find({
      collection: "committees",
      where: { slug: { equals: committee.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const existing = found.docs[0];
    const chairPerson = await ensurePerson(payload, people, committee.chair);
    const coChair = committee.coChair ? await ensurePerson(payload, people, committee.coChair) : undefined;
    const shared = {
      slug: committee.slug,
      order: committee.order,
      active: true,
      chairPerson,
      coChair: coChair || null,
      contactEmail: existing?.contactEmail || "ed@amchamcam.org",
      focusAreas: [] as [],
      _status: "published" as const,
    };
    const fresh = {
      summary: committee.en.mission,
      description: lex([{ p: committee.en.mission }]),
    };
    await saveLocales(
      payload,
      "committees",
      existing?.id,
      {
        ...shared,
        name: committee.en.name,
        mission: committee.en.mission,
        ...(committee.slug === "trade-investment" ? {} : { description: null }),
        ...(existing ? {} : fresh),
      },
      {
        name: committee.fr.name,
        mission: committee.fr.mission,
        _status: "published",
        ...(committee.slug === "trade-investment" ? {} : { description: null }),
        ...(existing
          ? {}
          : { summary: committee.fr.mission, description: lex([{ p: committee.fr.mission }]) }),
      },
    );
  }

  for (const slug of ["tax-legal", "oil-gas-energy"]) {
    const found = await payload.find({
      collection: "committees",
      where: { slug: { equals: slug } },
      limit: 1,
      overrideAccess: true,
    });
    if (!found.docs[0]) continue;
    await payload.update({
      collection: "committees",
      id: found.docs[0].id,
      overrideAccess: true,
      draft: false,
      data: { active: false, _status: "draft" },
    });
  }

  const pillars = await payload.find({ collection: "pillars", limit: 1, overrideAccess: true });
  if (pillars.totalDocs === 0) {
    for (const pillar of PILLARS) {
      await saveLocales(
        payload,
        "pillars",
        undefined,
        { ...pillar.en, icon: pillar.icon, link: pillar.link, order: pillar.order },
        pillar.fr,
      );
    }
  }

  const benefits = await payload.find({ collection: "benefits", limit: 1, overrideAccess: true });
  if (benefits.totalDocs === 0) {
    for (const benefit of BENEFITS) {
      await saveLocales(
        payload,
        "benefits",
        undefined,
        { ...benefit.en, icon: benefit.icon, showOnHomepage: benefit.home, order: benefit.order },
        benefit.fr,
      );
    }
  }

  for (const category of [
    {
      slug: "patron",
      order: 1,
      en: { name: "Patron", blurb: "The Chamber's inner circle — maximum visibility and strategic influence.", dues: "Dues on request" },
      fr: { name: "Patron", blurb: "Le premier cercle de la Chambre — visibilité maximale et influence stratégique.", dues: "Cotisation sur demande" },
      sponsorOnly: true,
    },
    {
      slug: "sponsor",
      order: 2,
      en: { name: "Sponsor", blurb: "Premium visibility and privileged access for market leaders.", dues: "Dues on request" },
      fr: { name: "Sponsor", blurb: "Visibilité premium et accès privilégié pour les leaders du marché.", dues: "Cotisation sur demande" },
      sponsorOnly: false,
    },
  ]) {
    const found = await payload.find({
      collection: "membership-categories",
      where: { slug: { equals: category.slug } },
      limit: 1,
      overrideAccess: true,
    });
    if (found.docs[0]) continue;
    const included = (key: string) => key !== "sponsorVisibility" || category.slug === "patron";
    const featuresEn = FEATURES.map((feature) => ({ label: feature[1], included: included(feature[0]) }));
    const featuresFr = FEATURES.map((feature) => ({ label: feature[2], included: included(feature[0]) }));
    await saveLocales(
      payload,
      "membership-categories",
      undefined,
      { ...category.en, slug: category.slug, order: category.order, features: featuresEn },
      { ...category.fr, features: featuresFr },
    );
  }

  const resources = await payload.find({ collection: "resources", limit: 1, overrideAccess: true });
  if (resources.totalDocs === 0) {
    for (const resource of RESOURCES) {
      await saveLocales(
        payload,
        "resources",
        undefined,
        { ...resource.en, url: resource.url, order: resource.order },
        resource.fr,
      );
    }
  }

  const lists = await payload.findGlobal({ slug: "lists", locale: "en", fallbackLocale: false });
  const sectorsMissingNames = !lists.sectors?.length || lists.sectors.some((sector) => !sector.name);
  if (sectorsMissingNames) {
    const sectors = [
      ["Banking & Finance", "Banque et finance"],
      ["Energy", "Énergie"],
      ["Telecommunications", "Télécommunications"],
      ["Professional Services", "Services professionnels"],
      ["Legal Services", "Services juridiques"],
      ["Tax & Legal", "Fiscalité et droit"],
      ["Agribusiness", "Agro-industrie"],
      ["Insurance", "Assurance"],
      ["Trade & Distribution", "Commerce et distribution"],
      ["Travel & Tourism", "Voyage et tourisme"],
      ["Hospitality", "Hôtellerie"],
      ["Education", "Éducation"],
      ["Technology", "Technologie"],
      ["Construction Materials", "Matériaux de construction"],
      ["Consumer Goods", "Biens de consommation"],
      ["Inspection & Certification", "Inspection et certification"],
    ];
    const events = [
      ["conference", "Conference", "Conférence"],
      ["networking", "Networking", "Réseautage"],
      ["trade-mission", "Trade Mission", "Mission commerciale"],
      ["training", "Training", "Formation"],
      ["gala", "Gala", "Gala"],
    ];
    const news = [
      ["news", "News", "Actualité"],
      ["press-release", "Press Release", "Communiqué"],
      ["op-ed", "Op-Ed", "Tribune"],
      ["policy", "Policy", "Politique"],
    ];
    const saved = await payload.updateGlobal({
      slug: "lists",
      locale: "en",
      overrideAccess: true,
      data: {
        sectors: sectors.map(([name]) => ({ name })),
        employeeBands: lists.employeeBands?.length
          ? lists.employeeBands
          : ["1–10", "11–50", "51–200", "200+"].map((label) => ({ label })),
        eventCategories: events.map(([value, label]) => ({ value, label })),
        newsCategories: news.map(([value, label]) => ({ value, label })),
      },
    });
    await payload.updateGlobal({
      slug: "lists",
      locale: "fr",
      overrideAccess: true,
      data: {
        sectors: (saved.sectors || []).map((sector, index) => ({ id: sector.id, name: sectors[index]?.[1] || sector.name })),
        eventCategories: (saved.eventCategories || []).map((category, index) => ({
          id: category.id,
          value: category.value,
          label: events[index]?.[2] || category.label,
        })),
        newsCategories: (saved.newsCategories || []).map((category, index) => ({
          id: category.id,
          value: category.value,
          label: news[index]?.[2] || category.label,
        })),
      },
    });
  }

  const popups = await payload.find({ collection: "popups", limit: 1, overrideAccess: true });
  if (popups.totalDocs === 0) {
    await saveLocales(
      payload,
      "popups",
      undefined,
      {
        title: "Welcome to AmCham Cameroon",
        message: "Apply for Patron or Sponsor membership, or ask to join a committee. The secretariat replies within two business days.",
        buttonLabel: "Explore membership",
        buttonUrl: "/membership",
        startDate: new Date().toISOString(),
        placement: "home",
        frequency: "once",
        active: false,
      },
      {
        title: "Bienvenue à AmCham Cameroun",
        message: "Demandez l'adhésion Patron ou Sponsor, ou rejoignez un comité. Le secrétariat répond sous deux jours ouvrés.",
        buttonLabel: "Découvrir l'adhésion",
      },
    );
  }
}
