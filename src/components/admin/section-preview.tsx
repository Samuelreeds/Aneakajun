"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

/** Draft version (bumped after each unsaved-edit draft is stored) and its status. */
export const PreviewDraftContext = createContext<{ version: number; status: "idle" | "updating" | "error" }>({
  version: 0,
  status: "idle",
});

const WIDTH = { desktop: 1280, mobile: 390 } as const;
/** The hero fills most of the screen, so it is shown in a fixed-height viewport. */
const HERO_VIEWPORT = { desktop: 800, mobile: 720 } as const;

/**
 * Live preview of one storefront area, rendered by the real site components
 * from the unsaved draft. Two frames take turns so an update swaps in only
 * once it has loaded, without a blank flash.
 */
export function SectionPreview({ section, note }: { section: string; note?: string }) {
  const { version, status } = useContext(PreviewDraftContext);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [locale, setLocale] = useState<"en" | "km">("en");
  const boxRef = useRef<HTMLDivElement>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  const frames = [useRef<HTMLIFrameElement>(null), useRef<HTMLIFrameElement>(null)];
  const [slots, setSlots] = useState<[string, string]>(["", ""]);
  const [active, setActive] = useState(0);
  const [heights, setHeights] = useState<[number, number]>([0, 0]);

  const target = version > 0 ? `/admin/storefront-preview?section=${section}&locale=${locale}&v=${version}` : "";

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBoxWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load a new version into the idle frame; it becomes active once loaded.
  useEffect(() => {
    if (!target) return;
    setSlots((s) => {
      if (s[active] === target) return s;
      const next: [string, string] = [...s];
      next[1 - active] = target;
      return next;
    });
  }, [target, active]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; h?: number };
      if (data?.type !== "storefront:height" || typeof data.h !== "number") return;
      const i = frames.findIndex((f) => f.current?.contentWindow === e.source);
      if (i < 0) return;
      setHeights((hs) => {
        const next: [number, number] = [...hs];
        next[i] = data.h as number;
        return next;
      });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // frames are stable refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const width = WIDTH[device];
  const scale = boxWidth ? Math.min(1, boxWidth / width) : 0;
  const isHero = section === "hero";
  const contentHeight = heights[active] || heights[1 - active] || (isHero ? HERO_VIEWPORT[device] : 160);
  const frameHeight = (i: number) => (isHero ? HERO_VIEWPORT[device] : heights[i] || heights[1 - i] || 160);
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
        {scale > 0 &&
          slots.map((src, i) =>
            src ? (
              <iframe
                key={i}
                ref={frames[i]}
                src={src}
                title={i === active ? `Preview of ${section}` : ""}
                aria-hidden={i !== active}
                tabIndex={i === active ? 0 : -1}
                onLoad={() => {
                  if (i !== active && src === target) setActive(i);
                }}
                className="absolute top-0 left-1/2 origin-top border-0 bg-white"
                style={{
                  width,
                  height: frameHeight(i),
                  transform: `translateX(-50%) scale(${scale})`,
                  visibility: i === active ? "visible" : "hidden",
                }}
              />
            ) : null,
          )}
      </div>
    </figure>
  );
}
