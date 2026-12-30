"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

export type NavItem = { href: string; label: string; exact?: boolean };

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Desktop links, language switch, account and search; a sliding panel on small screens. */
export function MainNav({
  items,
  labels,
  languageSwitcher,
  userMenu,
  cta,
}: {
  items: NavItem[];
  labels: { menu: string; close: string };
  languageSwitcher: React.ReactNode;
  userMenu?: React.ReactNode;
  cta: { href: string; label: string } | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <nav aria-label="Main" className="hidden flex-1 items-center justify-end gap-1 lg:flex">
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <span key={item.href} className="flex items-center">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group/link relative flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${
                  active
                    ? "text-ink on-hero:text-white"
                    : "text-ink-soft hover:text-ink on-hero:text-white/75 on-hero:hover:text-white"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-px h-px origin-left bg-current transition-transform duration-200 ${
                    active ? "scale-x-100" : "scale-x-0 group-hover/link:scale-x-100"
                  }`}
                />
              </Link>
            </span>
          );
        })}
        {(languageSwitcher || userMenu || cta) && items.length > 0 && (
          <span aria-hidden="true" className="mx-3 h-4 w-px bg-line on-hero:bg-white/25" />
        )}
        {languageSwitcher}
        {userMenu}
        {cta && (
          <Link
            href={cta.href}
            className="btn-primary ml-4 h-9 px-4 on-hero:border-white on-hero:bg-white on-hero:text-ink on-hero:hover:bg-transparent on-hero:hover:text-white"
          >
            <Icon name="search" className="size-4" />
            {cta.label}
          </Link>
        )}
      </nav>

      <button
        type="button"
        className="grid size-10 place-items-center text-ink transition hover:bg-black/5 on-hero:text-white on-hero:hover:bg-white/10 lg:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? labels.close : labels.menu}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            className="origin-center transition-transform duration-300"
            d={open ? "M6 6l12 12" : "M4 7h16"}
          />
          {!open && <path strokeLinecap="round" d="M4 12h16" />}
          <path strokeLinecap="round" d={open ? "M18 6L6 18" : "M4 17h16"} />
        </svg>
      </button>

      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 -z-10 bg-black/40 transition-opacity duration-200 lg:hidden"
        />
      )}

      <div
        id="mobile-nav"
        ref={panelRef}
        data-overlay={open ? "true" : "false"}
        inert={!open}
        aria-hidden={!open}
        className={`absolute inset-x-0 top-full z-40 border-b border-line bg-white px-5 pt-2 pb-5 transition duration-150 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item) ? "page" : undefined}
              className={`flex items-center justify-between border-b border-line py-3.5 text-base ${isActive(pathname, item) ? "font-semibold text-ink" : "text-ink-soft"}`}
            >
              {item.label}
              <Icon name="arrowRight" className="size-4 text-muted" />
            </Link>
          ))}
        </nav>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {languageSwitcher}
          {userMenu}
          {cta && (
            <Link href={cta.href} className="btn-primary px-5">
              <Icon name="search" className="size-4" />
              {cta.label}
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
