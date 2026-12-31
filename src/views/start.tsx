import type { Metadata } from "next";
import { ReturnPlanner, type PlannerSection } from "@/components/site/return-planner";
import { SplitHero } from "@/components/site/split-hero";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { getActiveForm, getJourneyGuides, getJourneys } from "@/server/queries/journeys";
import { resolveLocale } from "./locale";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  return pageMetadata({ locale, path: "/start", title: t.planner.title, description: t.planner.intro });
}

/** Start here / Plan your return: the questionnaire and personal return path. */
export default async function StartPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale);
  const journeys = await getJourneys(locale);
  const sections: PlannerSection[] = await Promise.all(
    journeys.map(async (j) => ({
      key: j.key,
      title: j.title,
      verb: j.verb,
      href: localePath(locale, `/${j.key}`),
      guides: (await getJourneyGuides(j.id, locale)).map((g) => ({
        title: g.title,
        href: localePath(locale, `/${j.key}/${g.slug}`),
      })),
    })),
  );
  const returnJourney = journeys.find((j) => j.key === "return");
  const helpForm = returnJourney ? await getActiveForm(returnJourney.id, locale) : null;

  return (
    <>
      <SplitHero
        eyebrow={t.planner.eyebrow}
        title={t.planner.title}
        subtitle={t.planner.intro}
        imageUrl="/images/hero.jpg"
      />
      <section className="section bg-canvas">
        <div className="container-page">
          <ReturnPlanner
            sections={sections}
            labels={t.planner}
            helpHref={helpForm ? localePath(locale, "/return/form") : null}
          />
        </div>
      </section>
    </>
  );
}
