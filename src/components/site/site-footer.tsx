import Link from "next/link";
import { siFacebook, siTelegram, siYoutube, type SimpleIcon } from "simple-icons";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { getLocalizedSettings } from "@/server/queries/taxonomy";
import { Icon } from "./icons";

type Settings = Awaited<ReturnType<typeof getLocalizedSettings>>;

function SocialIcon({ icon }: { icon: SimpleIcon | null }) {
  if (!icon) return <span className="text-[13px] font-bold">in</span>;
  return (
    <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}

const linkCls = "inline-flex items-center gap-2 transition-colors hover:text-white";

/** Black footer: about + contact, directory, search and follow, then copyright. */
export function SiteFooter({ locale, t, settings }: { locale: Locale; t: Dictionary; settings: Settings }) {
  const social = [
    { name: "Facebook", href: settings.social.facebook, icon: siFacebook },
    { name: "Telegram", href: settings.social.telegram, icon: siTelegram },
    { name: "YouTube", href: settings.social.youtube, icon: siYoutube },
    { name: "LinkedIn", href: settings.social.linkedin, icon: null },
  ].filter((s): s is { name: string; href: string; icon: SimpleIcon | null } => Boolean(s.href));

  const nav: [string, string][] = [
    ["/people", t.nav.people],
    ["/organizations", t.nav.organizations],
    ["/articles", t.nav.articles],
    ["/opportunities", t.nav.opportunities],
    ["/about", t.nav.about],
  ];

  return (
    <footer className="border-t border-white/10 bg-ink text-white/60">
      <div className="container-page grid gap-12 pt-16 pb-14 sm:pt-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link
            href={localePath(locale, "/")}
            className="text-[15px] font-bold tracking-[0.22em] text-white uppercase"
          >
            {settings.siteName}
          </Link>
          <p className="mt-5 max-w-[360px] text-[15px] leading-relaxed">{settings.description ?? settings.tagline}</p>
          {(settings.contactEmail || settings.address || settings.contactPhone) && (
            <ul className="mt-6 space-y-2 text-sm">
              {settings.contactEmail && (
                <li>
                  <a href={`mailto:${settings.contactEmail}`} className={linkCls}>
                    <Icon name="link" className="size-4 text-white/40" />
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings.contactPhone && <li>{settings.contactPhone}</li>}
              {settings.address && (
                <li className="flex items-center gap-2">
                  <Icon name="location" className="size-4 text-white/40" />
                  {settings.address}
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="md:col-span-3">
          <h2 className="eyebrow mb-5 text-white/40">{t.footer.navigation}</h2>
          <ul className="space-y-2.5 text-[15px]">
            {nav.map(([href, label]) => (
              <li key={href}>
                <Link href={localePath(locale, href)} className={linkCls}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h2 className="eyebrow mb-5 text-white/40">{t.footer.explore}</h2>
          <form
            method="get"
            action={localePath(locale, "/search")}
            role="search"
            className="flex border border-white/25 focus-within:border-white"
          >
            <label htmlFor="footer-q" className="sr-only">
              {t.footer.searchPlaceholder}
            </label>
            <input
              id="footer-q"
              name="q"
              type="search"
              placeholder={t.footer.searchPlaceholder}
              className="h-11 min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/40 focus:outline-none"
              // Edge's autofill adds a style attribute to search boxes before React loads.
              suppressHydrationWarning
            />
            <button className="inline-flex items-center gap-2 border-l border-white/25 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-white/85">
              <Icon name="search" className="size-4" />
              {t.common.search}
            </button>
          </form>
          {social.length > 0 && (
            <>
              <h2 className="eyebrow mt-8 mb-4 text-white/40">{t.footer.followUs}</h2>
              <ul className="flex flex-wrap gap-3 text-white">
                {social.map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      className="grid size-10 place-items-center border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-ink"
                    >
                      <SocialIcon icon={s.icon} />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <div className="container-page">
        <div className="flex flex-col justify-between gap-2 border-t border-white/10 py-8 text-[13px] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. {t.footer.rights}
          </p>
          {settings.footerNote && <p className="text-white/40">{settings.footerNote}</p>}
        </div>
      </div>
    </footer>
  );
}
