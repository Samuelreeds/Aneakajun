"use client";

import { useEffect, useState } from "react";

/**
 * Fixed white header bar with a hairline. `data-scrolled` lets styles react
 * once the visitor scrolls; `data-overlay` stays "false" (pages no longer put
 * the header over a full-bleed photo, so the on-hero styles are inactive).
 */
export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-sf="header"
      data-overlay="false"
      data-scrolled={scrolled ? "true" : "false"}
      className="fixed inset-x-0 top-0 z-40 border-b border-line bg-white"
    >
      <div className="container-page relative flex h-16 items-center justify-between gap-6 sm:h-[72px]">
        {children}
      </div>
    </header>
  );
}
