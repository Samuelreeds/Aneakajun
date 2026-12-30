import Link from "next/link";
import { ArticleCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/hero";
import { MediaPanel } from "@/components/site/media-panel";
import { Avatar } from "@/components/ui/avatar";
import { CenteredTitle, Chip } from "@/components/site/section";
import { ShareButtons } from "@/components/site/share-buttons";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatDate } from "@/lib/i18n/localize";
import { Markdown } from "@/lib/markdown";
import type { ArticleDetail } from "@/server/queries/articles";
import { SideCard } from "./detail-card";

export function ArticleView({
  article,
  locale,
  t,
  shareUrl,
}: {
  article: ArticleDetail;
  locale: Locale;
  t: Dictionary;
  shareUrl: string;
}) {
  const meta = [
    article.author ? `${t.common.by} ${article.author.name}` : null,
    article.publishedAt ? formatDate(article.publishedAt, locale) : null,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div>
      <PageHero
        title={article.title}
        subtitle={meta}
        crumbs={[
          { href: localePath(locale, "/"), label: t.common.home },
          { href: localePath(locale, "/articles"), label: t.nav.articles },
          ...(article.category
            ? [
                {
                  href: localePath(locale, `/articles?category=${article.category.slug}`),
                  label: article.category.name,
                },
              ]
            : []),
        ]}
      />

      <div className="bg-white pb-20">
        <div className="container-page grid items-start gap-12 lg:grid-cols-[2fr_1fr]">
          {/* Mark the language of fallback (untranslated) content for screen readers. */}
          <article
            lang={article.isFallback ? "en" : undefined}
            className="relative mt-10 min-w-0 sm:mt-12"
          >
            {article.image && (
              <MediaPanel
                src={article.image.url}
                name={article.title}
                alt={article.title}
                sizes="(min-width: 1024px) 740px, 100vw"
                className="aspect-video w-full"
              />
            )}
            <div className="pt-8 sm:pt-10">
              {article.excerpt && <p className="mb-8 text-xl leading-relaxed text-ink sm:text-[1.375rem]">{article.excerpt}</p>}
              <Markdown source={article.body} className="prose-content" />
              {article.tags.length > 0 && (
                <ul className="mt-10 flex flex-wrap gap-2" aria-label={t.articles.tags}>
                  {article.tags.map((tag) => (
                    <li key={tag.slug}>
                      <Chip href={localePath(locale, `/articles?tag=${tag.slug}`)}>#{tag.name}</Chip>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-8 border-t border-line pt-6">
                <ShareButtons url={shareUrl} title={article.title} labels={t.articles} />
              </div>
            </div>
          </article>

          <aside className="space-y-8 lg:mt-10">
            {article.author && (
              <SideCard title={t.articles.aboutAuthor}>
                <Link
                  href={localePath(locale, `/people/${article.author.slug}`)}
                  className="group flex items-center gap-4"
                >
                  <MediaPanel
                    src={article.author.photoUrl}
                    name={article.author.name}
                    alt={article.author.name}
                    sizes="56px"
                    className="size-14 shrink-0 rounded-full [&_span]:text-lg"
                  />
                  <span>
                    <span className="block font-medium text-ink group-hover:underline group-hover:underline-offset-4">{article.author.name}</span>
                    {article.author.bio && (
                      <span className="mt-0.5 line-clamp-3 block text-sm text-ink-soft">{article.author.bio}</span>
                    )}
                  </span>
                </Link>
              </SideCard>
            )}
            {article.people.length > 0 && (
              <SideCard title={t.articles.peopleMentioned}>
                <ul className="-my-3 divide-y divide-line">
                  {article.people.map((p) => (
                    <li key={p.id}>
                      <Link href={localePath(locale, `/people/${p.slug}`)} className="group flex items-center gap-3.5 py-3">
                        <Avatar src={p.photoUrl} name={p.name} size={44} />
                        <span className="min-w-0">
                          <span className="block font-medium text-ink group-hover:underline group-hover:underline-offset-4">
                            {p.name}
                          </span>
                          {p.headline && <span className="line-clamp-1 block text-sm text-muted">{p.headline}</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SideCard>
            )}
            {article.organizations.length > 0 && (
              <SideCard title={t.articles.organizationsMentioned}>
                <ul className="-my-3 divide-y divide-line">
                  {article.organizations.map((o) => (
                    <li key={o.id}>
                      <Link
                        href={localePath(locale, `/organizations/${o.slug}`)}
                        className="group flex items-center gap-3.5 py-3"
                      >
                        <Avatar src={o.logoUrl ?? o.coverUrl} name={o.name} size={44} shape="square" />
                        <span className="min-w-0">
                          <span className="block font-medium text-ink group-hover:underline group-hover:underline-offset-4">
                            {o.name}
                          </span>
                          {o.tagline && <span className="line-clamp-1 block text-sm text-muted">{o.tagline}</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SideCard>
            )}
          </aside>
        </div>

        {article.related.length > 0 && (
          <section className="container-page pt-20">
            <CenteredTitle title={t.articles.related} />
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {article.related.map((a) => (
                <li key={a.id}>
                  <ArticleCard article={a} locale={locale} byLabel={t.common.by} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
