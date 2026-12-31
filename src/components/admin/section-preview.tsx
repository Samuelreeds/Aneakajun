"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { HomepageValues } from "./homepage-form";

/**
 * The last draft stored for the previews (`saved`, bumped `version` each time)
 * and its status. Previews compare their own slice of `saved` to decide
 * whether they need to refresh.
 */
export const PreviewDraftContext = createContext<{
  version: number;
  saved: HomepageValues | null;
  status: "idle" | "updating" | "error";
}>({ version: 0, saved: null, status: "idle" });

/** The part of the storefront values that one area's preview depends on. */
export function sectionDeps(section: string, v: HomepageValues): string {
  const prefix = `${section}.`;
  const pick = (o: Record<string, unknown>) => Object.entries(o).filter(([k]) => k.startsWith(prefix));
  const deps: unknown[] = [pick(v.content.text), pick(v.content.show)];
  if (section === "hero") {
    deps.push(
      v.heroPrefix,
      v.heroPrefixKm,
      v.heroSuffix,
      v.heroSuffixKm,
      v.heroSubtitle,
      v.heroSubtitleKm,
      v.ctaLabel,
      v.ctaLabelKm,
      v.heroVideo?.id,
      v.heroImage?.id,
    );
  }
  if (section === "resources") deps.push(v.resources);
  return JSON.stringify(deps);
}

const WIDTH = { desktop: 1280, mobile: 390 } as const;
/** The hero fills most of the screen, so it is shown in a fixed-height viewport. */
const HERO_VIEWPORT = { desktop: 800, mobile: 720 } as const;

/**
 * Live preview of one storefront area, rendered by the real site components
 * from the unsaved draft. The frame loads once (when scrolled into view) and
 * then re-renders in place, and only when this area's own settings changed,
 * so edits elsewhere never make it work.
 */
export function SectionPreview({ section, note }: { section: string; note?: string }) {
  const { version, saved, status } = useContext(PreviewDraftContext);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [locale, setLocale] = useState<"en" | "km">("en");
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [height, setHeight] = useState(0);
  const shownDeps = useRef<string | null>(null);

  const deps = saved ? sectionDeps(section, saved) : null;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBoxWidth(e.contentRect.width));
    ro.observe(el);
    // Load the frame only once it is (nearly) on screen.
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "300px" });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return;
      const data = e.data as { type?: string; h?: number };
      if (data?.type === "storefront:height" && typeof data.h === "number") setHeight(data.h);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // A newer draft was stored: refresh in place only if this area changed.
  const loaded = version > 0 && visible;
  useEffect(() => {
    if (!loaded || deps === null) return;
    if (shownDeps.current === null) {
      shownDeps.current = deps; // first load renders the current draft
      return;
    }
    if (deps !== shownDeps.current) {
      shownDeps.current = deps;
      frameRef.current?.contentWindow?.postMessage({ type: "storefront:refresh" }, window.location.origin);
    }
  }, [version, deps, loaded]);

  const src = `/admin/storefront-preview?section=${section}&locale=${locale}`;
  const width = WIDTH[device];
  const scale = boxWidth ? Math.min(1, boxWidth / width) : 0;
  const isHero = section === "hero";
  const contentHeight = height || (isHero ? HERO_VIEWPORT[device] : 160);
  const tab = (on: boolean) =>
    `px-2 py-0.5 text-[11px] font-medium transition-colors ${on ? "bg-ink text-white" : "text-ink-soft hover:text-ink"}`;

  return (
    <figure className="border border-line bg-canvas" data-testid={`preview-${section}`}>
      <figcaption className="flex flex-wrap items-center gap-2 border-b border-line bg-white px-3 py-2">
        <span className="mr-auto text-xs font-semibold tracking-wider text-ink uppercase">
          Live preview
          <span className="ml-2 font-normal tracking-normal text-muted normal-case" aria-live="polite">
            {version === 0 || status === "updating"
              ? "Updating…"
              : status === "error"
                ? "Fix the errors above to update"
                : "Not live until you save"}
          </span>
        </span>
        <span className="flex border border-line" role="group" aria-label="Device">
          <button type="button" className={tab(device === "desktop")} onClick={() => setDevice("desktop")}>
            Desktop
          </button>
          <button type="button" className={tab(device === "mobile")} onClick={() => setDevice("mobile")}>
            Mobile
          </button>
        </span>
        <span className="flex border border-line" role="group" aria-label="Language">
          <button type="button" className={tab(locale === "en")} onClick={() => setLocale("en")}>
            EN
          </button>
          <button type="button" lang="km" className={tab(locale === "km")} onClick={() => setLocale("km")}>
            ខ្មែរ
          </button>
        </span>
      </figcaption>
      {note && <p className="border-b border-line bg-white px-3 py-2 text-xs text-ink-soft">{note}</p>}
      <div ref={boxRef} className="relative overflow-hidden" style={{ height: scale ? contentHeight * scale : 160 }}>
        {scale > 0 && loaded && (
          <iframe
            ref={frameRef}
            // A different language is a different page; device only changes the width.
            key={locale}
            src={src}
            title={`Preview of ${section}`}
            onLoad={() => {
              // A fresh load already shows the latest draft.
              if (deps !== null) shownDeps.current = deps;
            }}
            className="absolute top-0 left-1/2 origin-top border-0 bg-white"
            style={{
              width,
              height: isHero ? HERO_VIEWPORT[device] : contentHeight,
              transform: `translateX(-50%) scale(${scale})`,
            }}
          />
        )}
      </div>
    </figure>
  );
}
