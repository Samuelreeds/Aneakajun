import HomePage from "@/views/home";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { requireUser } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { parseStorefrontContent, resolveStorefront } from "@/lib/storefront";
import { homepageFromRow, type HomepageRow } from "@/server/queries/journeys";
import { getLocalizedSettings } from "@/server/queries/taxonomy";
import { PreviewGuard } from "./preview-guard";

export const metadata = { title: "Storefront preview" };
export const dynamic = "force-dynamic";

type Draft = HomepageRow & { heroImageId?: string | null; content?: unknown };

/**
 * One area of the public homepage rendered from the unsaved storefront draft,
 * for the live previews on the admin Storefront page (?section=header, hero,
 * reasons, opportunities, guidance, articles, resources or cta). Without a section
 * it renders the whole page. Falls back to the saved settings when there is no draft.
 */
export default async function StorefrontPreview({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireUser("settings.manage");
  const sp = await searchParams;
  const locale: Locale = sp.locale === "km" ? "km" : "en";
  const section = sp.section;

  const saved = await prisma.homepageSettings.findUnique({
    where: { id: 1 },
    include: { heroImage: { select: { url: true } } },
  });
  const draft = (saved?.draft ?? null) as Draft | null;
  let row: HomepageRow | null = saved;
  let content: unknown = saved?.content;
  if (draft) {
    const image = draft.heroImageId
      ? await prisma.media.findUnique({ where: { id: draft.heroImageId }, select: { url: true } })
      : null;
    row = { ...draft, heroImage: image };
    content = draft.content;
  }

  const t = getDictionary(locale);
  const settings = await getLocalizedSettings(locale);
  const storefront = resolveStorefront(parseStorefrontContent(content), locale);

  if (section === "header") {
    return (
      <div lang={locale} className="mono-media bg-white" data-preview-root>
        <PreviewGuard />
        <SiteHeader locale={locale} t={t} siteName={settings.siteName} storefront={storefront} />
        <div className="h-16 sm:h-[72px]" />
      </div>
    );
  }
  if (section) {
    return (
      <div lang={locale} className="mono-media bg-white" data-preview-root>
        <PreviewGuard />
        {section === "hero" && (
          <SiteHeader locale={locale} t={t} siteName={settings.siteName} storefront={storefront} />
        )}
        <HomePage
          params={Promise.resolve({ locale })}
          preview={{ homepage: homepageFromRow(row, locale), storefront, only: section }}
        />
      </div>
    );
  }

  return (
    <div lang={locale} className="mono-media flex min-h-dvh flex-col bg-white">
      <PreviewGuard />
      <SiteHeader locale={locale} t={t} siteName={settings.siteName} storefront={storefront} />
      <main className="flex-1">
        <HomePage
          params={Promise.resolve({ locale })}
          preview={{ homepage: homepageFromRow(row, locale), storefront }}
        />
      </main>
      <SiteFooter locale={locale} t={t} settings={settings} />
    </div>
  );
}
