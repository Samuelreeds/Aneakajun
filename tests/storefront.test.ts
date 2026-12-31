import { describe, expect, it } from "vitest";
import { homepageSchema } from "@/lib/validation/journeys";
import { parseSections } from "@/server/queries/journeys";
import {
  HOME_SECTION_KEYS,
  STOREFRONT_TEXT_KEYS,
  STOREFRONT_TOGGLE_KEYS,
  parseStorefrontContent,
  resolveStorefront,
  storefrontContentSchema,
} from "@/lib/storefront";

describe("storefront content", () => {
  it("defaults to built-in text and everything shown", () => {
    const sf = resolveStorefront(parseStorefrontContent(null), "en");
    expect(sf.t("reasons.title")).toBe("What brings you back?");
    expect(sf.t("cta.button")).toBe("Plan your return");
    for (const key of STOREFRONT_TOGGLE_KEYS) expect(sf.show(key)).toBe(true);
  });

  it("has a non-empty default for every text in both languages", () => {
    const en = resolveStorefront(parseStorefrontContent(null), "en");
    const km = resolveStorefront(parseStorefrontContent(null), "km");
    for (const key of STOREFRONT_TEXT_KEYS) {
      expect(en.t(key), key).not.toBe("");
      expect(km.t(key), key).not.toBe("");
    }
  });

  it("uses the override for its own language only, and ignores blank overrides", () => {
    const content = parseStorefrontContent({
      text: { "reasons.title": { en: "Start your move", km: "" }, "cta.title": { en: "   ", km: "" } },
    });
    expect(resolveStorefront(content, "en").t("reasons.title")).toBe("Start your move");
    expect(resolveStorefront(content, "km").t("reasons.title")).not.toBe("Start your move");
    expect(resolveStorefront(content, "en").t("cta.title")).toBe("Diaspora, re-rooted.");
  });

  it("hides only blocks explicitly switched off and drops unknown keys", () => {
    const content = parseStorefrontContent({
      show: { "header.resources": false, "made.up": false, "cta.button": "no" },
    });
    const sf = resolveStorefront(content, "en");
    expect(sf.show("header.resources")).toBe(false);
    expect(sf.show("cta.button")).toBe(true);
    expect(content.show).not.toHaveProperty("made.up");
  });

  it("rejects unknown keys and over-long text when saving", () => {
    expect(storefrontContentSchema.safeParse({ text: {}, show: { "header.resources": false } }).success).toBe(true);
    expect(storefrontContentSchema.safeParse({ text: {}, show: { "admin.everything": false } }).success).toBe(false);
    expect(
      storefrontContentSchema.safeParse({ text: { "cta.title": { en: "x".repeat(401), km: "" } }, show: {} }).success,
    ).toBe(false);
  });

  it("is accepted as part of the homepage form", () => {
    const base = {
      heroPrefix: "I want to",
      heroSuffix: "in Cambodia.",
      ctaLabel: "Learn more",
      heroVideoId: null,
      heroImageId: null,
      sections: [{ key: "reasons", enabled: false }],
      resources: [],
    };
    const content = { text: { "cta.title": { en: "Talk to us", km: "" } }, show: { "hero.scroll": false } };
    const parsed = homepageSchema.safeParse({ ...base, content });
    expect(parsed.success).toBe(true);
    // Retired sections are rejected.
    expect(homepageSchema.safeParse({ ...base, sections: [{ key: "directory", enabled: true }] }).success).toBe(false);
  });
});

describe("homepage sections", () => {
  it("defaults to every section in order", () => {
    expect(parseSections(undefined).map((s) => s.key)).toEqual([...HOME_SECTION_KEYS]);
  });

  it("keeps the stored order and switches, drops retired keys and slots new ones into place", () => {
    const stored = [
      { key: "journeys", enabled: true },
      { key: "articles", enabled: false },
      { key: "guidance", enabled: true },
      { key: "directory", enabled: true },
      { key: "cta", enabled: true },
      { key: "resources", enabled: true },
    ];
    expect(parseSections(stored)).toEqual([
      { key: "reasons", enabled: true },
      { key: "opportunities", enabled: true },
      { key: "articles", enabled: false },
      { key: "guidance", enabled: true },
      { key: "cta", enabled: true },
      { key: "resources", enabled: true },
    ]);
  });
});
