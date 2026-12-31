import type { Metadata } from "next";
import Link from "next/link";
import { OrganizationTile } from "@/components/site/cards";
import { CtaBand } from "@/components/site/cta-band";
import { Icon } from "@/components/site/icons";
import { SectionHeading } from "@/components/site/journey-cards";
import { hostOf, ResourceGrid } from "@/components/site/resource-grid";
import { SplitHero } from "@/components/site/split-hero";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import {
  getActiveForm,
  getCitedSources,
  getHomepage,
  getJourneyGuides,
  getJourneys,
} from "@/server/queries/journeys";
import { getFeaturedOrganizations, getRecentOrganizations } from "@/server/queries/organizations";
import { getLocalizedSettings } from "@/server/queries/taxonomy";
import { resolveLocale } from "./locale";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/resources",
    title: t.resourcesPage.eyebrow,
    description: t.resourcesPage.intro,
  });
}

const GUIDES_PER_SECTION = 4;

/** Resources: every section's guides, official links, cited sources and the directory. */
export default async function ResourcesPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const r = t.resourcesPage;
  const [journeys, home, allCited, featured, settings] = await Promise.all([
    getJourneys(locale),
    getHomepage(locale),
    getCitedSources(locale),
    getFeaturedOrganizations(locale, 8),
    getLocalizedSettings(locale),
  ]);
  // Links already shown in the bookmark grid aren't repeated in the cited list.
  const norm = (u: string) => u.replace(/\/+$/, "").toLowerCase();
  const bookmarked = new Set(home.resources.map((x) => norm(x.url)));
  const cited = allCited.filter((c) => !bookmarked.has(norm(c.url)));
  const orgs = featured.length > 0 ? featured : await getRecentOrganizations(locale, 8);
  const sections = await Promise.all(
    journeys.map(async (j) => ({ ...j, guides: await getJourneyGuides(j.id, locale) })),
  );
  const returnJourney = journeys.find((j) => j.key === "return");
  const helpForm = returnJourney ? await getActiveForm(returnJourney.id, locale) : null;
  const helpHref = helpForm
    ? localePath(locale, "/return/form")
    : settings.contactEmail
      ? `mailto:${settings.contactEmail}`
      : null;
  const sectionTitle = new Map(journeys.map((j) => [j.key, j.verb]));
  const count = (n: number) => (n === 1 ? r.guideCountOne : r.guideCount.replace("{n}", String(n)));

  return (
    <>
      <SplitHero
        eyebrow={r.eyebrow}
        title={r.title}
        subtitle={r.intro}
        actions={[
          { href: localePath(locale, "/start"), label: r.planCta, primary: true },
          { href: localePath(locale, "/search"), label: r.searchCta },
        ]}
      />

      <section className="section bg-canvas">
        <div className="container-page">
          <SectionHeading eyebrow={r.guidesEyebrow} title={r.guidesTitle} subtitle={r.guidesSub} />
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="resource-sections">
            {sections.map((s) => (
              <li key={s.key} className="flex flex-col border border-line bg-white">
                <Link
                  href={localePath(locale, `/${s.key}`)}
                  className="group flex items-start gap-4 border-b border-line p-6"
                >
                  <span className="grid size-10 shrink-0 place-items-center border border-line">
                    <Icon name={s.icon} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">
                      {s.verb}
                    </span>
                    {s.guides.length > 0 && <span className="mt-1 block text-sm text-muted">{count(s.guides.length)}</span>}
                  </span>
                  <Icon
                    name="arrowRight"
                    className="mt-3 size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                  <span className="sr-only">{r.openSection}</span>
                </Link>
                {s.guides.length > 0 ? (
                  <ul className="flex-1 px-6 py-2">
                    {s.guides.slice(0, GUIDES_PER_SECTION).map((g) => (
                      <li key={g.id} className="border-b border-line last:border-b-0">
                        <Link
                          href={localePath(locale, `/${s.key}/${g.slug}`)}
                          className="block py-3 text-[15px] leading-snug text-ink-soft hover:text-ink hover:underline hover:underline-offset-4"
                        >
                          {g.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="flex-1 px-6 py-5 text-[15px] leading-relaxed text-muted">{r.comingSoon}</p>
                )}
                {s.guides.length > GUIDES_PER_SECTION && (
                  <Link
                    href={localePath(locale, `/${s.key}`)}
                    className="border-t border-line px-6 py-4 text-sm font-medium underline underline-offset-4"
                  >
                    {t.common.viewAll}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {(home.resources.length > 0 || cited.length > 0) && (
        <section className="section border-t border-line bg-white">
          <div className="container-page">
            <SectionHeading eyebrow={r.officialEyebrow} title={r.officialTitle} subtitle={r.officialSub} />
            {home.resources.length > 0 && <ResourceGrid items={home.resources} visitLabel={t.journey.visitSite} />}
            {cited.length > 0 && (
              <div className={home.resources.length > 0 ? "mt-16" : ""} data-testid="cited-sources">
                <h3 className="text-xl font-semibold tracking-[-0.01em]">{r.citedTitle}</h3>
                <p className="mt-2 text-[15px] text-ink-soft">{r.citedSub}</p>
                <ul className="mt-6 grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-10">
                  {cited.map((c) => (
                    <li key={c.url} className="min-w-0 border-b border-line">
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-4 py-4"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block leading-snug font-medium group-hover:underline group-hover:underline-offset-4">
                            {c.title}
                          </span>
                          <span className="mt-1 block truncate text-sm text-muted">
                            {[c.publisher, hostOf(c.url), sectionTitle.get(c.journeyKey)].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        <Icon name="arrowRight" className="mt-1 size-4 shrink-0 -rotate-45 text-muted" />
                        <span className="sr-only"> ({t.journey.visitSite})</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {orgs.length > 0 && (
        <section className="section border-t border-line bg-canvas">
          <div className="container-page">
            <SectionHeading
              eyebrow={r.directoryEyebrow}
              title={r.directoryTitle}
              subtitle={r.directorySub}
              link={{ href: localePath(locale, "/organizations"), label: t.common.viewAll }}
            />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {orgs.map((o) => (
                <li key={o.id}>
                  <OrganizationTile org={o} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand
        title={r.helpTitle}
        text={r.helpText}
        action={helpHref ? { href: helpHref, label: r.helpCta } : null}
      />
    </>
  );
}
