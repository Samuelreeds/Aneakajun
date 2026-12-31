"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";

/**
 * Inside an admin preview frame: keeps clicks on links and form submits from
 * navigating away, reports the page height to the Storefront editor
 * (postMessage { type: "storefront:height", h }) so the frame fits its content,
 * and re-renders in place from the latest draft on { type: "storefront:refresh" },
 * which is far cheaper than reloading the frame.
 */
export function PreviewGuard() {
  const router = useRouter();
  useEffect(() => {
    const stopNav = (e: Event) => {
      const el = e.target as Element | null;
      if (e.type === "submit" || el?.closest("a[href]")) e.preventDefault();
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if ((e.data as { type?: string })?.type === "storefront:refresh") startTransition(() => router.refresh());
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
    window.addEventListener("message", onMessage);
    return () => {
      ro.disconnect();
      document.removeEventListener("click", stopNav, true);
      document.removeEventListener("submit", stopNav, true);
      window.removeEventListener("message", onMessage);
    };
  }, [router]);
  return null;
}
