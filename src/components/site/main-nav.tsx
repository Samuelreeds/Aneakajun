"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { ArrowSwap } from "./motion";

export type NavItem = { href: string; label: string; exact?: boolean };

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Desktop links, search, language, account and the main call to action; a panel
 * below `xl`. On wide screens the bar is measured: when it does not fit (long
 * Khmer labels, more sections, a signed-in account) the menu button is used instead.
 */
export function MainNav({
  items,
  labels,
  languageSwitcher,
  userMenu,
  search,
  cta,
}: {
  items: NavItem[];
  labels: { menu: string; close: string };
  languageSwitcher: React.ReactNode;
  userMenu?: React.ReactNode;
  search: { href: string; label: string } | null;
  cta: { href: string; label: string } | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useLayoutEffect(() => {
    const nav = barRef.current;
    const row = nav?.parentElement;
    if (!nav || !row) return;
    const check = () => {
      if (!window.matchMedia("(min-width: 80rem)").matches) return setCollapsed(false);
      const cs = getComputedStyle(row);
      const logo = row.firstElementChild as HTMLElement | null;
      const room =
        row.clientWidth -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight) -
        (logo && logo !== nav ? logo.offsetWidth : 0) -
        parseFloat(cs.columnGap || "0") -
        8;
      // When shown, the bar is squeezed to the room left; when collapsed it is
      // laid out off-screen at its natural width, so it can still be measured.
      // (The bar is right-aligned, so overflow spills out to the left, where
      // scrollWidth does not see it: measure first item to last instead.)
      const items = Array.from(nav.children) as HTMLElement[];
      const span = items.length
        ? items[items.length - 1].getBoundingClientRect().right - items[0].getBoundingClientRect().left
        : 0;
      setCollapsed((was) => (was ? nav.offsetWidth > room : span > nav.clientWidth + 1));
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(row);
    ro.observe(nav);
    // Items change size too (the account loads after the page, labels differ by language).
    for (const child of Array.from(nav.children)) ro.observe(child);
    return () => ro.disconnect();
  }, [collapsed]);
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
      <nav
        ref={barRef}
        aria-label="Main"
        aria-hidden={collapsed || undefined}
        inert={collapsed}
        className={`hidden items-center justify-end xl:flex ${
          collapsed ? "pointer-events-none invisible absolute top-0 right-0 w-max" : "min-w-0 flex-1"
        }`}
      >
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <span key={item.href} className="flex items-center">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group/link relative flex items-center gap-1.5 px-2 py-2 text-sm whitespace-nowrap 2xl:px-2.5 transition-colors ${
                  active
                    ? "text-ink on-hero:text-white"
                    : "text-ink-soft hover:text-ink on-hero:text-white/75 on-hero:hover:text-white"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2 -bottom-px h-px 2xl:inset-x-2.5 origin-left bg-current transition-transform duration-200 ${
                    active ? "scale-x-100" : "scale-x-0 group-hover/link:scale-x-100"
                  }`}
                />
              </Link>
            </span>
          );
        })}
        {(search || languageSwitcher || userMenu || cta) && items.length > 0 && (
          <span aria-hidden="true" className="mx-2.5 h-4 w-px shrink-0 bg-line on-hero:bg-white/25" />
        )}
        {search && (
          <Link
            href={search.href}
            aria-label={search.label}
            title={search.label}
            aria-current={isActive(pathname, search) ? "page" : undefined}
            className="grid size-9 shrink-0 place-items-center text-ink-soft transition-colors hover:text-ink on-hero:text-white/75 on-hero:hover:text-white"
          >
            <Icon name="search" className="size-[18px]" />
          </Link>
        )}
        {languageSwitcher}
        {userMenu}
        {cta && (
          <Link
            href={cta.href}
            className="group btn-primary btn-sheen ml-3 h-9 shrink-0 px-4 whitespace-nowrap on-hero:border-white on-hero:bg-white on-hero:text-ink on-hero:hover:bg-transparent on-hero:hover:text-white"
          >
            {cta.label}
            <ArrowSwap />
          </Link>
        )}
      </nav>

      {search && (
        <Link
          href={search.href}
          aria-label={search.label}
          className={`-mr-3 ml-auto grid size-10 place-items-center text-ink transition hover:bg-black/5 on-hero:text-white on-hero:hover:bg-white/10 ${collapsed ? "" : "xl:hidden"}`}
        >
          <Icon name="search" className="size-5" />
        </Link>
      )}

      <button
        type="button"
        className={`grid size-10 place-items-center text-ink transition hover:bg-black/5 on-hero:text-white on-hero:hover:bg-white/10 ${search ? "" : "ml-auto"} ${collapsed ? "" : "xl:hidden"}`}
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
          className={`fixed inset-0 -z-10 bg-black/40 transition-opacity duration-200 ${collapsed ? "" : "xl:hidden"}`}
        />
      )}

      <div
        id="mobile-nav"
        ref={panelRef}
        data-overlay={open ? "true" : "false"}
        data-place="panel"
        inert={!open}
        aria-hidden={!open}
        className={`absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-white px-5 pt-2 pb-5 transition duration-150 sm:px-8 ${collapsed ? "" : "xl:hidden"} ${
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
        {cta && (
          <Link href={cta.href} className="btn-primary mt-5 h-12 w-full px-5">
            {cta.label}
            <Icon name="arrowRight" className="size-4" />
          </Link>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {languageSwitcher}
          {userMenu}
        </div>
      </div>
    </>
  );
}
