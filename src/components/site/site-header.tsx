import Link from "next/link";
import { Suspense } from "react";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Storefront } from "@/lib/storefront";
import { getJourneys } from "@/server/queries/journeys";
import { getStorefront } from "@/server/queries/storefront";
import { HeaderFrame } from "./header-frame";
import { LanguageSwitcher } from "./language-switcher";
import { MainNav } from "./main-nav";
import { UserMenu } from "./user-menu";

/** Plain wordmark: the site name in tracked uppercase, one colour. */
export function Wordmark({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      className={`text-[15px] font-bold tracking-[0.22em] text-ink uppercase transition-colors on-hero:text-white ${className}`}
    >
      {name}
    </span>
  );
}

/** Fixed header: transparent over the home hero, a white bar elsewhere. */
export async function SiteHeader({
  locale,
  t,
  siteName,
  storefront,
  forceHome,
}: {
  locale: Locale;
  t: Dictionary;
  siteName: string;
  /** Unsaved settings for the admin preview; defaults to the saved ones. */
  storefront?: Storefront;
  forceHome?: boolean;
}) {
  const sf = storefront ?? (await getStorefront(locale));
  const journeys = sf.show("header.sections") ? await getJourneys(locale) : [];
  const items = [
    ...(sf.show("header.start") ? [{ href: localePath(locale, "/start"), label: sf.t("header.start") }] : []),
    ...journeys.map((j) => ({ href: localePath(locale, `/${j.key}`), label: j.verb })),
    ...(sf.show("header.resources")
      ? [{ href: localePath(locale, "/resources"), label: sf.t("header.resources") }]
      : []),
  ];

  return (
    <HeaderFrame forceHome={forceHome}>
      <Link
        href={localePath(locale, "/")}
        aria-label={siteName}
        className="shrink-0 transition-opacity hover:opacity-70"
      >
        <Wordmark name={siteName} />
      </Link>
      <MainNav
        items={items}
        labels={{ menu: t.common.menu, close: t.common.closeMenu }}
        languageSwitcher={
          sf.show("header.language") ? (
            <Suspense>
              <LanguageSwitcher locale={locale} label={t.common.language} />
            </Suspense>
          ) : null
        }
        userMenu={
          sf.show("header.signIn") ? (
            <UserMenu labels={{ signIn: t.auth.signIn, signOut: t.auth.signOut, admin: t.auth.admin }} />
          ) : null
        }
        search={sf.show("header.search") ? { href: localePath(locale, "/search"), label: sf.t("header.search") } : null}
        cta={sf.show("header.plan") ? { href: localePath(locale, "/start"), label: sf.t("header.plan") } : null}
      />
    </HeaderFrame>
  );
}
