"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icons";

export type HeroJourney = {
  key: string;
  verb: string;
  title: string;
  description: string | null;
  icon: string;
  accentColor: string;
  coverUrl: string | null;
  href: string;
};

/** Fallback photograph when no hero image or journey cover is set. */
const DEFAULT_POSTER = "/images/hero.jpg";

/**
 * Home hero: a black-and-white photograph (or muted video on wide screens)
 * under a dark overlay, with the headline "I want to [Live ▾] in Cambodia."
 * and one call to action. The selector is the single journey chooser on the page.
 */
export function JourneyHero({
  prefix,
  suffix,
  subtitle,
  ctaLabel,
  chooseLabel,
  scrollLabel,
  videoUrl,
  imageUrl,
  journeys,
}: {
  prefix: string;
  suffix: string;
  subtitle?: string | null;
  /** Null hides the button. */
  ctaLabel: string | null;
  chooseLabel: string;
  /** Null hides the scroll cue. */
  scrollLabel?: string | null;
  videoUrl: string | null;
  imageUrl: string | null;
  journeys: HeroJourney[];
}) {
  const listId = useId();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [playVideo, setPlayVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // Show the focus ring only for keyboard use, not after a mouse/touch pick.
  const [kbd, setKbd] = useState(false);
  const current = journeys[index];

  useEffect(() => {
    const onKey = () => setKbd(true);
    const onPointer = () => setKbd(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  // Video only on wider screens and when the visitor has not asked for reduced motion.
  useEffect(() => {
    if (!videoUrl) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 768px)");
    const update = () => setPlayVideo(!motion.matches && wide.matches);
    update();
    motion.addEventListener("change", update);
    wide.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      wide.removeEventListener("change", update);
    };
  }, [videoUrl]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    listRef.current?.focus({ preventScroll: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  if (!current) return null;

  const choose = (i: number, refocus = true) => {
    setIndex(i);
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((a) => (a + 1) % journeys.length);
    else if (e.key === "ArrowUp") setActive((a) => (a - 1 + journeys.length) % journeys.length);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(journeys.length - 1);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Escape") buttonRef.current?.focus();
      return;
    } else return;
    e.preventDefault();
  };

  const poster = imageUrl ?? current.coverUrl ?? DEFAULT_POSTER;

  return (
    <section
      aria-label={`${prefix} ${current.verb} ${suffix}`}
      className="relative isolate z-10 flex min-h-[max(600px,88svh)] flex-col bg-ink text-white"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-20 overflow-hidden">
        <div
          className={`photo absolute inset-0 bg-cover bg-center transition-opacity duration-700 ${videoReady ? "opacity-0" : "opacity-100"}`}
          style={{ backgroundImage: `url(${JSON.stringify(poster)})` }}
        />
        {videoUrl && playVideo && (
          <video
            className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${videoReady ? "opacity-100" : "opacity-0"}`}
            src={videoUrl}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onPlaying={() => setVideoReady(true)}
          />
        )}
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/60" />

      {/* ── Content ── */}
      <div className="container-page flex flex-1 flex-col justify-end pt-32 pb-20 sm:pb-28">
        <h1 className="relative z-20 max-w-[16ch] text-[clamp(2.6rem,6.4vw,5.25rem)] leading-[1.04] font-semibold tracking-[-0.035em] [:lang(km)_&]:leading-[1.38] [:lang(km)_&]:tracking-normal">
          <span>{prefix} </span>
          <span ref={wrapRef} className="inline-block align-baseline sm:relative">
            <button
              ref={buttonRef}
              type="button"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={listId}
              aria-label={`${chooseLabel}: ${current.verb}`}
              data-testid="journey-select"
              data-kbd={kbd ? "true" : "false"}
              onClick={() => {
                setActive(index);
                setOpen((v) => !v);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive(index);
                  setOpen(true);
                }
              }}
              // Same typeface, weight, colour and baseline as the sentence for every
              // option; only the underline and the chevron carry the journey colour.
              className="hero-select group/sel inline cursor-pointer font-semibold whitespace-nowrap text-white outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-black"
            >
              <span className="underline decoration-white/60 decoration-[0.05em] underline-offset-[0.14em] transition-[text-decoration-color] group-hover/sel:decoration-white [text-decoration-skip-ink:none]">
                {current.verb}
              </span>
              <span
                aria-hidden="true"
                className="ml-[0.18em] inline-grid size-[0.5em] translate-y-[-0.08em] place-items-center rounded-full border border-white/60 align-middle text-white transition-colors group-hover/sel:bg-white group-hover/sel:text-black"
              >
                <Icon
                  name="chevronDown"
                  className={`size-[0.38em] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </span>
            </button>

            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              aria-label={chooseLabel}
              aria-activedescendant={open ? `${listId}-${journeys[active]?.key}` : undefined}
              aria-hidden={!open}
              inert={!open}
              onKeyDown={onListKey}
              className={`absolute top-full left-0 z-30 mt-3 w-full max-w-[22rem] border sm:w-[22rem] border-ink bg-white text-left text-base font-normal tracking-normal text-ink outline-none transition duration-150 ${
                open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
              }`}
            >
              {journeys.map((j, i) => (
                <li
                  key={j.key}
                  id={`${listId}-${j.key}`}
                  role="option"
                  aria-selected={i === index}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`relative flex cursor-pointer items-start gap-3.5 border-b border-line px-4 py-3.5 transition-colors last:border-0 ${
                    i === active ? "bg-canvas" : ""
                  }`}
                >
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center border border-line text-ink">
                    <Icon name={j.icon} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2 text-base leading-snug font-semibold">
                      {j.verb}
                      {i === index && <Icon name="check" className="size-4 shrink-0" />}
                    </span>
                    {j.description && (
                      <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-ink-soft">
                        {j.description}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </span>
          <span> {suffix}</span>
        </h1>

        {subtitle && (
          <p className="relative z-20 mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{subtitle}</p>
        )}

        {ctaLabel && (
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              href={current.href}
              data-testid="journey-cta"
              aria-label={`${ctaLabel}: ${current.title}`}
              className="group/cta inline-flex h-12 items-center gap-3 border border-white bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-transparent hover:text-white"
            >
              <span key={current.key}>{ctaLabel}</span>
              <Icon name="arrowRight" className="size-4 transition-transform group-hover/cta:translate-x-0.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Scroll cue */}
      {scrollLabel !== null && (
        <a
          href="#main-content"
          aria-label={scrollLabel ?? "Scroll to content"}
          className="absolute right-5 bottom-6 z-20 hidden items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-white/60 uppercase transition-colors hover:text-white sm:right-8 sm:flex"
        >
          {scrollLabel ?? "Scroll"}
          <span aria-hidden="true" className="h-10 w-px bg-white/40" />
        </a>
      )}
    </section>
  );
}
