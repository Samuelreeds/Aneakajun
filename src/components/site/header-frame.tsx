"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Fixed header bar. On the homepage it sits transparently over the hero
 * (white text) and becomes a solid white bar with a hairline once the visitor
 * scrolls; elsewhere it is always solid.
 */
/** `forceHome` gives the homepage behaviour on another URL (the admin storefront preview). */
export function HeaderFrame({ children, forceHome = false }: { children: React.ReactNode; forceHome?: boolean }) {
  const pathname = usePathname();
  const isHome = forceHome || pathname === "/" || pathname === "/km";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overlay = isHome && !scrolled;
  return (
    <header
      data-sf="header"
      data-overlay={overlay ? "true" : "false"}
      data-scrolled={scrolled ? "true" : "false"}
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        overlay ? "border-white/15 bg-transparent" : "border-line bg-white"
      }`}
    >
      <div className="container-page relative flex h-16 items-center justify-between gap-6 sm:h-[72px]">
        {children}
      </div>
    </header>
  );
}
