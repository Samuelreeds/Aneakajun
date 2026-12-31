import { z } from "zod";
import type { Locale } from "./i18n/config";
import { getDictionary, type Dictionary } from "./i18n/dictionaries";

/** Homepage sections in their default order (the admin can reorder and hide them). */
export const HOME_SECTION_KEYS = ["reasons", "opportunities", "guidance", "articles", "resources", "cta"] as const;
export type HomeSectionKey = (typeof HOME_SECTION_KEYS)[number];

/**
 * Storefront controls: every piece of homepage (and header) text an admin can
 * rewrite, and every block they can hide. Stored on HomepageSettings.content as
 *   { text: { [key]: { en?: string; km?: string } }, show: { [key]: boolean } }
 * An empty override falls back to the built-in wording from the dictionaries,
 * so nothing changes until an admin types something.
 */

export type StorefrontText = { key: string; label: string; multiline?: boolean; def: (d: Dictionary) => string };
export type StorefrontToggle = { key: string; label: string };
export type StorefrontGroup = {
  id: string;
  title: string;
  description?: string;
  /** Homepage section this group belongs to (its on/off switch and order live in "Sections"). */
  section?: HomeSectionKey;
  toggles: StorefrontToggle[];
  texts: StorefrontText[];
};

export const STOREFRONT_GROUPS: StorefrontGroup[] = [
  {
    id: "header",
    title: "Header",
    description: "The top bar on every page. Section links come from Journeys (their menu label and order).",
    toggles: [
      { key: "header.start", label: "Start here link" },
      { key: "header.sections", label: "Section links (Return, Work, Business…)" },
      { key: "header.resources", label: "Resources link" },
      { key: "header.search", label: "Search icon" },
      { key: "header.language", label: "Language switch (EN / ខ្មែរ)" },
      { key: "header.signIn", label: "Sign in" },
      { key: "header.plan", label: "“Plan your return” button" },
    ],
    texts: [
      { key: "header.start", label: "Start here link", def: (d) => d.nav.startHere },
      { key: "header.resources", label: "Resources link", def: (d) => d.nav.resources },
      { key: "header.search", label: "Search icon (screen-reader label)", def: (d) => d.nav.search },
      { key: "header.plan", label: "“Plan your return” button", def: (d) => d.nav.planReturn },
    ],
  },
  {
    id: "hero",
    title: "Hero",
    description: "The banner at the top of the homepage. Its photo is chosen above.",
    toggles: [
      { key: "hero.eyebrow", label: "Small label" },
      { key: "hero.subtitle", label: "Intro" },
      { key: "hero.primary", label: "“Plan your return” button" },
      { key: "hero.secondary", label: "“Explore Cambodia” button" },
    ],
    texts: [
      { key: "hero.eyebrow", label: "Small label", def: (d) => d.home.heroEyebrow },
      { key: "hero.title", label: "Heading", def: (d) => d.home.heroLead },
      { key: "hero.subtitle", label: "Intro", multiline: true, def: (d) => d.home.heroSub },
      { key: "hero.primary", label: "“Plan your return” button", def: (d) => d.home.heroPlan },
      { key: "hero.secondary", label: "“Explore Cambodia” button", def: (d) => d.home.heroExplore },
    ],
  },
  {
    id: "reasons",
    section: "reasons",
    title: "What brings you back?",
    description: "Eight cards that open the Start here planner with that reason chosen.",
    toggles: [],
    texts: [
      { key: "reasons.eyebrow", label: "Small label", def: (d) => d.home.reasonsEyebrow },
      { key: "reasons.title", label: "Heading", def: (d) => d.home.reasonsTitle },
      { key: "reasons.subtitle", label: "Intro", multiline: true, def: (d) => d.home.reasonsSub },
    ],
  },
  {
    id: "opportunities",
    section: "opportunities",
    title: "Featured opportunities",
    description: "Published opportunities; until there are some, the Work, Business, Invest and Explore sections.",
    toggles: [],
    texts: [
      { key: "opportunities.eyebrow", label: "Small label", def: (d) => d.home.opportunitiesEyebrow },
      { key: "opportunities.title", label: "Heading", def: (d) => d.home.opportunitiesTitle },
      { key: "opportunities.subtitle", label: "Intro", multiline: true, def: (d) => d.home.opportunitiesSub },
      { key: "opportunities.link", label: "“View all” link", def: (d) => d.home.opportunitiesLink },
    ],
  },
  {
    id: "guidance",
    section: "guidance",
    title: "Popular guides",
    toggles: [],
    texts: [
      { key: "guidance.eyebrow", label: "Small label", def: (d) => d.journey.guides },
      { key: "guidance.title", label: "Heading", def: (d) => d.journey.popularGuidance },
      { key: "guidance.subtitle", label: "Intro", multiline: true, def: (d) => d.journey.popularGuidanceSub },
    ],
  },
  {
    id: "articles",
    section: "articles",
    title: "Stories",
    toggles: [],
    texts: [
      { key: "articles.eyebrow", label: "Small label", def: (d) => d.home.storiesEyebrow },
      { key: "articles.title", label: "Heading", def: (d) => d.home.storiesTitle },
      { key: "articles.subtitle", label: "Intro", multiline: true, def: (d) => d.home.storiesSub },
      { key: "articles.link", label: "“View all” link", def: (d) => d.home.storiesLink },
    ],
  },
  {
    id: "resources",
    section: "resources",
    title: "Useful resources",
    description: "The links themselves are edited in “Useful resources” below.",
    toggles: [],
    texts: [
      { key: "resources.eyebrow", label: "Small label", def: (d) => d.journey.officialSource },
      { key: "resources.title", label: "Heading", def: (d) => d.journey.resources },
      { key: "resources.subtitle", label: "Intro", multiline: true, def: (d) => d.journey.resourcesSub },
    ],
  },
  {
    id: "cta",
    section: "cta",
    title: "Call to action band",
    toggles: [{ key: "cta.button", label: "Button" }],
    texts: [
      { key: "cta.title", label: "Heading", def: (d) => d.home.ctaTitle },
      { key: "cta.text", label: "Text", multiline: true, def: (d) => d.home.ctaText },
      { key: "cta.button", label: "Button", def: (d) => d.home.ctaButton },
    ],
  },
];

export const STOREFRONT_TEXT_KEYS = STOREFRONT_GROUPS.flatMap((g) => g.texts.map((t) => t.key));
export const STOREFRONT_TOGGLE_KEYS = STOREFRONT_GROUPS.flatMap((g) => g.toggles.map((t) => t.key));
const TEXTS = new Map(STOREFRONT_GROUPS.flatMap((g) => g.texts.map((t) => [t.key, t] as const)));

export type StorefrontContent = {
  text: Record<string, { en: string; km: string }>;
  show: Record<string, boolean>;
};

export const storefrontContentSchema = z.object({
  text: z.record(
    z.string().refine((k) => STOREFRONT_TEXT_KEYS.includes(k), "Unknown text"),
    z.object({ en: z.string().trim().max(400), km: z.string().trim().max(400) }),
  ),
  show: z.record(
    z.string().refine((k) => STOREFRONT_TOGGLE_KEYS.includes(k), "Unknown switch"),
    z.boolean(),
  ),
});

/** Reads the stored JSON leniently: unknown keys and bad values are dropped. */
export function parseStorefrontContent(raw: unknown): StorefrontContent {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const text: StorefrontContent["text"] = {};
  const show: StorefrontContent["show"] = {};
  const rawText = obj.text && typeof obj.text === "object" ? (obj.text as Record<string, unknown>) : {};
  const rawShow = obj.show && typeof obj.show === "object" ? (obj.show as Record<string, unknown>) : {};
  for (const key of STOREFRONT_TEXT_KEYS) {
    const v = rawText[key] as { en?: unknown; km?: unknown } | undefined;
    const en = typeof v?.en === "string" ? v.en : "";
    const km = typeof v?.km === "string" ? v.km : "";
    text[key] = { en, km };
  }
  for (const key of STOREFRONT_TOGGLE_KEYS) show[key] = rawShow[key] !== false;
  return { text, show };
}

export type Storefront = {
  /** Overridden text for this locale, or the built-in default. */
  t: (key: string) => string;
  /** False only when an admin has switched the block off. */
  show: (key: string) => boolean;
};

export function resolveStorefront(content: StorefrontContent, locale: Locale): Storefront {
  const dict = getDictionary(locale);
  return {
    t: (key) => content.text[key]?.[locale]?.trim() || TEXTS.get(key)?.def(dict) || "",
    show: (key) => content.show[key] !== false,
  };
}

/** Built-in default for a text key (shown as a hint in the admin form). */
export const storefrontDefault = (key: string, locale: Locale) => TEXTS.get(key)?.def(getDictionary(locale)) ?? "";
