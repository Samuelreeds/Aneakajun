"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LOCALES, LOCALE_LABELS, localePath, type Locale } from "@/lib/i18n/config";

/** Links to the same page in the other language (English at /…, Khmer at /km/…). */
export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const bare = pathname === "/km" ? "/" : pathname.startsWith("/km/") ? pathname.slice(3) : pathname;

  return (
    <nav aria-label={label} className="flex items-center gap-1 text-sm">
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && (
            <span aria-hidden="true" className="text-[#d4d4d4] on-hero:text-white/35">
              /
            </span>
          )}
          <Link
            href={`${localePath(l, bare)}${search ? `?${search}` : ""}`}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? "page" : undefined}
            className={`px-1 py-2 transition-colors ${l === locale ? "font-semibold text-ink on-hero:text-white" : "text-muted hover:text-ink on-hero:text-white/60 on-hero:hover:text-white"}`}
          >
            {l === "en" ? "EN" : LOCALE_LABELS[l]}
          </Link>
        </span>
      ))}
    </nav>
  );
}
