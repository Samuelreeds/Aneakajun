import Link from "next/link";
import { Suspense } from "react";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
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
export function SiteHeader({ locale, t, siteName }: { locale: Locale; t: Dictionary; siteName: string }) {
  const items = [
    { href: localePath(locale, "/people"), label: t.nav.people },
    { href: localePath(locale, "/organizations"), label: t.nav.organizations },
    { href: localePath(locale, "/articles"), label: t.nav.articles },
    { href: localePath(locale, "/about"), label: t.nav.about },
  ];

  return (
    <HeaderFrame>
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
          <Suspense>
            <LanguageSwitcher locale={locale} label={t.common.language} />
          </Suspense>
        }
        userMenu={<UserMenu labels={{ signIn: t.auth.signIn, signOut: t.auth.signOut, admin: t.auth.admin }} />}
        cta={{ href: localePath(locale, "/search"), label: t.nav.search }}
      />
    </HeaderFrame>
  );
}
