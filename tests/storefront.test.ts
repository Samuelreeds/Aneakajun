import { describe, expect, it } from "vitest";
import { homepageSchema } from "@/lib/validation/journeys";
import {
  STOREFRONT_TEXT_KEYS,
  STOREFRONT_TOGGLE_KEYS,
  parseStorefrontContent,
  resolveStorefront,
  storefrontContentSchema,
} from "@/lib/storefront";

describe("storefront content", () => {
  it("defaults to built-in text and everything shown", () => {
    const sf = resolveStorefront(parseStorefrontContent(null), "en");
    expect(sf.t("journeys.title")).toBe("Explore Cambodia");
    expect(sf.t("cta.button")).toBe("Get in touch");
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
      text: { "journeys.title": { en: "Start your move", km: "" }, "cta.title": { en: "   ", km: "" } },
    });
    expect(resolveStorefront(content, "en").t("journeys.title")).toBe("Start your move");
    expect(resolveStorefront(content, "km").t("journeys.title")).not.toBe("Start your move");
    expect(resolveStorefront(content, "en").t("cta.title")).toBe("Know someone who should be featured?");
  });

  it("hides only blocks explicitly switched off and drops unknown keys", () => {
    const content = parseStorefrontContent({ show: { "header.resources": false, "made.up": false, "cta.button": "no" } });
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
      sections: [],
      resources: [],
    };
    const content = { text: { "cta.title": { en: "Talk to us", km: "" } }, show: { "directory.recent": false } };
    const parsed = homepageSchema.safeParse({ ...base, content });
    expect(parsed.success).toBe(true);
  });
});
