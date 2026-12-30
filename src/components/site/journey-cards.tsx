import Link from "next/link";
import { formatDate } from "@/lib/i18n/localize";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { GuidanceCardData, JourneyData } from "@/server/queries/journeys";
import { Icon } from "./icons";

export const guidanceHref = (locale: Locale, g: { journeyKey: string; slug: string }) =>
  localePath(locale, `/${g.journeyKey}/${g.slug}`);

/** Section heading: small uppercase eyebrow, large title, optional subtitle and link. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  link,
  align = "left",
  tone = "light",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  link?: { href: string; label: string };
  align?: "left" | "center";
  tone?: "light" | "dark";
}) {
  const center = align === "center";
  const dark = tone === "dark";
  return (
    <div
      className={`mb-10 flex flex-col gap-5 sm:mb-12 ${center ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"}`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p
            className={`eyebrow mb-4 [:lang(km)_&]:tracking-normal [:lang(km)_&]:normal-case ${dark ? "text-white/60" : ""}`}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={`text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.025em] ${dark ? "text-white" : "text-ink"}`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`mt-4 text-base leading-relaxed sm:text-[1.0625rem] ${dark ? "text-white/70" : "text-ink-soft"}`}>
            {subtitle}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className={`group/more inline-flex shrink-0 items-center gap-2 border-b pb-0.5 text-sm font-semibold transition-colors ${dark ? "border-white/40 text-white hover:border-white" : "border-ink/30 text-ink hover:border-ink"}`}
        >
          {link.label}
          <Icon name="arrowRight" className="size-3.5 transition-transform group-hover/more:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

/** Journey card (Live / Visit / Business): numbered, bordered, inverts on hover. */
export function JourneyCard({
  journey,
  locale,
  guidesLabel,
  ctaLabel,
  index,
}: {
  journey: JourneyData;
  locale: Locale;
  guidesLabel: string;
  ctaLabel: string;
  index?: number;
}) {
  return (
    <Link
      href={localePath(locale, `/${journey.key}`)}
      className="group flex h-full min-h-[300px] flex-col bg-white p-7 transition-colors duration-200 hover:bg-ink hover:text-white sm:p-8"
    >
      <div className="flex items-start justify-between">
        <span className="grid size-11 place-items-center border border-line text-ink transition-colors group-hover:border-white/30 group-hover:text-white">
          <Icon name={journey.icon} className="size-5" />
        </span>
        {index !== undefined && (
          <span className="text-sm font-medium tabular-nums text-muted group-hover:text-white/50">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <div className="mt-auto pt-12">
        <h3 className="text-2xl leading-tight font-semibold tracking-[-0.02em]">{journey.title}</h3>
        {journey.description && (
          <p className="mt-3 line-clamp-3 leading-relaxed text-ink-soft group-hover:text-white/70">
            {journey.description}
          </p>
        )}
        <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5 text-sm group-hover:border-white/20">
          <span className="text-muted group-hover:text-white/60">
            <strong className="font-semibold text-ink tabular-nums group-hover:text-white">{journey.guideCount}</strong>{" "}
            {guidesLabel}
          </span>
          <span className="inline-flex items-center gap-2 font-semibold">
            {ctaLabel}
            <Icon name="arrowRight" className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Guidance article card (used on journey pages and as related guidance). */
export function GuidanceCard({
  guide,
  locale,
  reviewedLabel,
}: {
  guide: GuidanceCardData;
  locale: Locale;
  reviewedLabel?: string;
}) {
  return (
    <Link
      href={guidanceHref(locale, guide)}
      className="group flex h-full flex-col border border-line bg-white p-6 transition-colors hover:border-ink"
    >
      <span className="eyebrow">{guide.journeyTitle}</span>
      <span className="mt-3 text-lg leading-snug font-semibold text-ink group-hover:underline group-hover:underline-offset-4">
        {guide.title}
      </span>
      {guide.summary && <span className="mt-2 line-clamp-3 text-[15px] text-ink-soft">{guide.summary}</span>}
      {reviewedLabel && guide.lastReviewedAt && (
        <span className="mt-auto pt-5 text-xs text-muted">
          {reviewedLabel} {formatDate(guide.lastReviewedAt, locale)}
        </span>
      )}
    </Link>
  );
}

/** Lead guide on the homepage: a solid black panel (or a b/w cover photo). */
export function GuidanceSpotlight({
  guide,
  locale,
  featuredLabel,
  readLabel,
}: {
  guide: GuidanceCardData;
  locale: Locale;
  featuredLabel: string;
  readLabel: string;
}) {
  return (
    <Link
      href={guidanceHref(locale, guide)}
      className="group relative isolate flex h-full min-h-[380px] flex-col justify-end overflow-hidden bg-ink p-7 text-white sm:p-10"
    >
      {guide.coverUrl && (
        <>
          <div
            aria-hidden="true"
            className="photo absolute inset-0 -z-20 bg-cover bg-center transition-transform duration-700 group-hover:scale-[1.03]"
            style={{ backgroundImage: `url(${JSON.stringify(guide.coverUrl)})` }}
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/60" />
        </>
      )}
      <span className="eyebrow mb-auto text-white/60 [:lang(km)_&]:tracking-normal [:lang(km)_&]:normal-case">
        {featuredLabel} · {guide.journeyTitle}
      </span>
      <h3 className="mt-16 max-w-xl text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.12] font-semibold tracking-[-0.025em]">
        {guide.title}
      </h3>
      {guide.summary && <p className="mt-4 line-clamp-3 max-w-xl leading-relaxed text-white/70">{guide.summary}</p>}
      <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold">
        {readLabel}
        <Icon name="arrowRight" className="size-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

/** Numbered guide row for the "popular guidance" list (rows separated by hairlines). */
export function GuidanceRow({ guide, locale, n }: { guide: GuidanceCardData; locale: Locale; n: number }) {
  return (
    <Link
      href={guidanceHref(locale, guide)}
      className="group flex items-start gap-5 border-b border-line py-5 transition-colors first:pt-0"
    >
      <span className="w-7 shrink-0 pt-0.5 text-sm font-medium tabular-nums text-muted">
        {String(n).padStart(2, "0")}
      </span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow">{guide.journeyTitle}</span>
        <span className="mt-1.5 block leading-snug font-medium text-ink group-hover:underline group-hover:underline-offset-4">
          {guide.title}
        </span>
      </span>
      <Icon
        name="arrowRight"
        className="mt-6 size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink"
      />
    </Link>
  );
}
