"use client";

import { useEffect } from "react";

/**
 * Inside an admin preview frame: keeps clicks on links and form submits from
 * navigating away, and reports the page height to the Storefront editor
 * (postMessage { type: "storefront:height", h }) so the frame fits its content.
 */
export function PreviewGuard() {
  useEffect(() => {
    const stopNav = (e: Event) => {
      const el = e.target as Element | null;
      if (e.type === "submit" || el?.closest("a[href]")) e.preventDefault();
    };
    const root = document.querySelector<HTMLElement>("[data-preview-root]") ?? document.body;
    const report = () =>
      window.parent?.postMessage(
        { type: "storefront:height", h: Math.ceil(root.getBoundingClientRect().height) },
        window.location.origin,
      );
    const ro = new ResizeObserver(report);
    ro.observe(root);
    report();
    document.addEventListener("click", stopNav, true);
    document.addEventListener("submit", stopNav, true);
    return () => {
      ro.disconnect();
      document.removeEventListener("click", stopNav, true);
      document.removeEventListener("submit", stopNav, true);
    };
  }, []);
  return null;
}
