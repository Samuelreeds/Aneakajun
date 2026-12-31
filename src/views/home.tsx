import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard, OpportunityCard } from "@/components/site/cards";
import { CtaBand } from "@/components/site/cta-band";
import { Icon } from "@/components/site/icons";
import { GuidanceCard, JourneyCard, SectionHeading } from "@/components/site/journey-cards";
import { ResourceGrid } from "@/components/site/resource-grid";
import { JourneyHero } from "@/components/site/journey-hero";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { REASON_ICON, RETURN_REASONS } from "@/lib/return-reasons";
import { pageMetadata } from "@/lib/seo";
import type { HomeSectionKey, Storefront } from "@/lib/storefront";
import { getLatestArticles } from "@/server/queries/articles";
import { getFeaturedGuidance, getHomepage, getJourneys, type HomepageData } from "@/server/queries/journeys";
import { listOpportunities } from "@/server/queries/opportunities";
import { getStorefront } from "@/server/queries/storefront";
import { getLocalizedSettings } from "@/server/queries/taxonomy";
import { resolveLocale } from "./locale";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const s = await getLocalizedSettings(locale);
  return pageMetadata({
    locale,
    path: "/",
    title: s.tagline ? `${s.siteName} — ${s.tagline}` : s.siteName,
    description: s.description,
  });
}

/** Sections shown as "opportunities" until real opportunities are published. */
const OPPORTUNITY_SECTIONS = ["work", "business", "invest", "explore"];

/**
 * `preview` renders unsaved storefront settings (admin live preview) instead of
 * the saved ones; `preview.only` renders just one area ("hero" or a section key).
 */
export default async function HomePage({
  params,
  preview,
}: Props & { preview?: { homepage: HomepageData; storefront: Storefront; only?: string } }) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const [home, journeys, guides, articles, opportunities] = await Promise.all([
    preview ? preview.homepage : getHomepage(locale),
    getJourneys(locale),
    getFeaturedGuidance(locale, 4),
    getLatestArticles(locale, 3),
    listOpportunities(locale, 4),
  ]);
  const sf = preview?.storefront ?? (await getStorefront(locale));
  const opportunitySections = OPPORTUNITY_SECTIONS.map((k) => journeys.find((j) => j.key === k)).filter(
    (j) => j !== undefined,
  );

  const blocks: Record<HomeSectionKey, React.ReactNode> = {
    reasons: (
      <section key="reasons" id="reasons" className="section scroll-mt-24 bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={sf.t("reasons.eyebrow")}
            title={sf.t("reasons.title")}
            subtitle={sf.t("reasons.subtitle")}
          />
          <ul className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4" data-testid="home-reasons">
            {RETURN_REASONS.map((r) => (
              <li key={r}>
                <Link
                  href={localePath(locale, `/start?reason=${r}`)}
                  className="group flex h-full flex-col bg-white p-5 transition-colors hover:bg-ink hover:text-white sm:p-7"
                >
                  <span className="grid size-11 place-items-center border border-line transition-colors group-hover:border-white/25">
                    <Icon
                      name={REASON_ICON[r]}
                      className="size-5 group-hover:animate-wiggle group-focus-visible:animate-wiggle"
                    />
                  </span>
                  <span className="mt-6 block text-[17px] leading-snug font-semibold sm:mt-8">
                    {t.planner.reasons[r].title}
                  </span>
                  <span className="mt-1.5 hidden text-[15px] leading-relaxed text-ink-soft group-hover:text-white/70 sm:block">
                    {t.planner.reasons[r].text}
                  </span>
                  <span className="mt-auto pt-5">
                    <Icon
                      name="arrowRight"
                      className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-white"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    ),
    opportunities: (opportunities.length > 0 || opportunitySections.length > 0) && (
      <section key="opportunities" className="section border-t border-line bg-canvas">
        <div className="container-page">
          <SectionHeading
            eyebrow={sf.t("opportunities.eyebrow")}
            title={sf.t("opportunities.title")}
            subtitle={sf.t("opportunities.subtitle")}
            link={
              opportunities.length > 0
                ? { href: localePath(locale, "/opportunities"), label: sf.t("opportunities.link") }
                : undefined
            }
          />
          {opportunities.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {opportunities.map((o) => (
                <li key={o.id}>
                  <OpportunityCard item={o} locale={locale} labels={t.opportunities} />
                </li>
              ))}
            </ul>
          ) : (
            <div
              className={`grid gap-px border border-line bg-line sm:grid-cols-2 ${opportunitySections.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
            >
              {opportunitySections.map((j, i) => (
                <JourneyCard
                  key={j.key}
                  journey={j}
                  locale={locale}
                  guidesLabel={t.journey.guides}
                  ctaLabel={t.journey.getStarted}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    ),
    guidance: guides.length > 0 && (
      <section key="guidance" id="guidance" className="section scroll-mt-24 border-t border-line bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={sf.t("guidance.eyebrow")}
            title={sf.t("guidance.title")}
            subtitle={sf.t("guidance.subtitle")}
            link={{ href: localePath(locale, "/resources"), label: t.common.viewAll }}
          />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {guides.map((g) => (
              <li key={g.id}>
                <GuidanceCard guide={g} locale={locale} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    ),
    articles: articles.length > 0 && (
      <section key="articles" className="section border-t border-line bg-canvas">
        <div className="container-page">
          <SectionHeading
            eyebrow={sf.t("articles.eyebrow")}
            title={sf.t("articles.title")}
            subtitle={sf.t("articles.subtitle")}
            link={{ href: localePath(locale, "/articles"), label: sf.t("articles.link") }}
          />
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <li key={a.id}>
                <ArticleCard article={a} locale={locale} byLabel={t.common.by} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    ),
    resources: home.resources.length > 0 && (
      <section key="resources" className="section border-t border-line bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={sf.t("resources.eyebrow")}
            title={sf.t("resources.title")}
            subtitle={sf.t("resources.subtitle")}
            link={{ href: localePath(locale, "/resources"), label: t.common.viewAll }}
          />
          <ResourceGrid items={home.resources} visitLabel={t.journey.visitSite} />
        </div>
      </section>
    ),
    cta: (
      <div key="cta">
        <CtaBand
          title={sf.t("cta.title")}
          text={sf.t("cta.text")}
          action={sf.show("cta.button") ? { href: localePath(locale, "/start"), label: sf.t("cta.button") } : null}
        />
      </div>
    ),
  };

  const hero = (
    <div data-sf="hero">
      <JourneyHero
        prefix={home.heroPrefix}
        suffix={home.heroSuffix}
        subtitle={sf.show("hero.subtitle") ? home.heroSubtitle : null}
        ctaLabel={sf.show("hero.cta") ? home.ctaLabel : null}
        chooseLabel={t.journey.choose}
        scrollLabel={sf.show("hero.scroll") ? sf.t("hero.scroll") : null}
        videoUrl={home.heroVideoUrl}
        imageUrl={home.heroImageUrl}
        journeys={journeys.map((j) => ({
          key: j.key,
          verb: j.verb,
          title: j.title,
          description: j.description,
          icon: j.icon,
          accentColor: j.accentColor,
          coverUrl: j.coverUrl,
          href: localePath(locale, `/${j.key}`),
        }))}
      />
    </div>
  );

  const only = preview?.only;
  if (only) {
    if (only === "hero") return hero;
    const block = only in blocks ? blocks[only as HomeSectionKey] : null;
    return block || <p className="container-page py-16 text-sm text-muted">Nothing to show here yet.</p>;
  }

  const enabled = home.sections.filter((s) => s.enabled);
  return (
    <>
      {hero}
      <div id="main-content" className="scroll-mt-20">
        {enabled.map((s) => (
          <div key={s.key} data-sf={s.key}>
            {blocks[s.key]}
          </div>
        ))}
      </div>
    </>
  );
}
