"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Icon } from "./icons";
import { ArrowSwap } from "./motion";
import { REASON_ICON, RETURN_REASONS, type ReturnReason } from "@/lib/return-reasons";

export type PlannerSection = {
  key: string;
  title: string;
  verb: string;
  href: string;
  guides: { title: string; href: string }[];
};

const REASONS = RETURN_REASONS;
type Reason = ReturnReason;
const COUNTRIES = ["us", "fr", "au", "ca", "nz", "uk", "other"] as const;
const DURATIONS = ["short", "months", "years", "permanent", "unsure"] as const;
type Country = (typeof COUNTRIES)[number];
type Duration = (typeof DURATIONS)[number];

const ICON = REASON_ICON;

/** Which sections answer each reason, most relevant first. */
const REASON_SECTIONS: Record<Reason, string[]> = {
  work: ["work"],
  business: ["business"],
  invest: ["invest", "business"],
  volunteer: ["work", "explore"],
  live: ["live"],
  family: ["live"],
  retire: ["live", "invest"],
  exploring: ["explore", "live"],
};

const STORAGE_KEY = "aneakajun.returnPlan";
type Plan = { reasons: Reason[]; from: Country | null; duration: Duration | null };

/**
 * "Plan your return": three short questions, then a personal starting path
 * built from the site's own sections and guides. Answers stay in this browser
 * (localStorage); nothing is sent anywhere.
 */
export function ReturnPlanner({
  sections,
  labels: l,
  helpHref,
}: {
  sections: PlannerSection[];
  labels: Dictionary["planner"];
  helpHref: string | null;
}) {
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState<Plan>({ reasons: [], from: null, duration: null });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);

  // Restore a saved plan, or preselect reasons from ?reason=work,business.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search)
      .get("reason")
      ?.split(",")
      .filter((r): r is Reason => (REASONS as readonly string[]).includes(r));
    if (fromUrl?.length) {
      setPlan((p) => ({ ...p, reasons: fromUrl }));
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Plan | null;
      if (saved?.reasons?.length && saved.from && saved.duration) {
        setPlan(saved);
        setStep(3);
      }
    } catch {
      /* ignore a broken saved plan */
    }
  }, []);

  // Move focus to the new step's heading (not on first render).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const canNext = step === 0 ? plan.reasons.length > 0 : step === 1 ? !!plan.from : !!plan.duration;
  const next = () => {
    if (!canNext) return;
    if (step === 2) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
      } catch {
        /* storage may be unavailable */
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };
  const startOver = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setPlan({ reasons: [], from: null, duration: null });
    setStep(0);
  };

  const path = useMemo(() => {
    const keys = [
      "return",
      ...plan.reasons.flatMap((r) => REASON_SECTIONS[r]),
      ...(plan.duration === "years" || plan.duration === "permanent" ? ["live"] : []),
    ];
    const chosen = [...new Set(keys)]
      .map((k) => sections.find((s) => s.key === k))
      .filter((s): s is PlannerSection => Boolean(s));
    const points = chosen
      .flatMap((s) =>
        s.guides.length
          ? s.guides.slice(0, s.key === "return" ? 3 : 2).map((g) => ({ ...g, section: s.verb }))
          : [{ title: s.title, href: s.href, section: s.verb, overview: true }],
      )
      .slice(0, 8);
    return { chosen, points };
  }, [plan, sections]);

  const option = (selected: boolean) =>
    `group relative flex h-full w-full flex-col items-start border p-4 text-left sm:p-5 transition-[border-color,background-color,transform] duration-200 active:scale-[0.98] ${
      selected ? "border-ink bg-canvas" : "border-line bg-white hover:border-ink"
    }`;
  const check = (
    <span className="absolute top-2.5 right-2.5 grid size-5 animate-pop sm:top-3 sm:right-3 place-items-center bg-ink text-white">
      <Icon name="check" className="size-3.5" />
    </span>
  );

  if (step === 3) {
    return (
      <div className="animate-step border border-line bg-white p-6 sm:p-10" data-testid="planner-result">
        <p className="eyebrow mb-3">{l.resultEyebrow}</p>
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold tracking-[-0.02em] text-ink outline-none">
          {l.resultTitle}
        </h2>
        <dl className="mt-6 grid gap-4 border-y border-line py-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">{l.comingFor}</dt>
            <dd className="mt-1 font-medium text-ink">{plan.reasons.map((r) => l.reasons[r].title).join(", ")}</dd>
          </div>
          <div>
            <dt className="text-muted">{l.from}</dt>
            <dd className="mt-1 font-medium text-ink">{plan.from && l.countries[plan.from]}</dd>
          </div>
          <div>
            <dt className="text-muted">{l.staying}</dt>
            <dd className="mt-1 font-medium text-ink">{plan.duration && l.durations[plan.duration]}</dd>
          </div>
        </dl>
        <div className="mt-3 flex gap-4 text-sm">
          <button type="button" onClick={() => setStep(0)} className="text-ink underline underline-offset-4">
            {l.edit}
          </button>
          <button type="button" onClick={startOver} className="text-muted underline underline-offset-4 hover:text-ink">
            {l.startOver}
          </button>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h3 className="mb-4 text-lg font-semibold text-ink">{l.startingPoints}</h3>
            <ol className="border-t border-line">
              {path.points.map((pt, i) => (
                <li key={pt.href + i}>
                  <Link
                    href={pt.href}
                    className="group flex items-center gap-5 border-b border-line py-4 transition-colors hover:bg-canvas"
                  >
                    <span className="w-8 shrink-0 font-mono text-sm text-muted tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-ink">{pt.title}</span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {pt.section}
                        {"overview" in pt && ` · ${l.overview}`}
                      </span>
                    </span>
                    <Icon
                      name="arrowRight"
                      className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink"
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <aside className="space-y-8">
            <div>
              <h3 className="mb-4 text-lg font-semibold text-ink">{l.sectionsForYou}</h3>
              <ul className="grid gap-2">
                {path.chosen.map((s) => (
                  <li key={s.key}>
                    <Link
                      href={s.href}
                      className="flex items-center justify-between border border-line px-4 py-3 text-sm transition-colors hover:border-ink"
                    >
                      <span className="font-medium text-ink">{s.title}</span>
                      <Icon name="arrowRight" className="size-4 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {helpHref && (
              <div className="bg-ink p-6 text-white">
                <h3 className="font-semibold">{l.helpTitle}</h3>
                <p className="mt-1 text-sm text-white/70">{l.helpText}</p>
                <Link
                  href={helpHref}
                  className="btn mt-5 h-11 border border-white bg-white px-5 text-ink hover:bg-transparent hover:text-white"
                >
                  {l.helpCta}
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  const title = [l.reasonsTitle, l.fromTitle, l.durationTitle][step];
  return (
    <div className="border border-line bg-white p-6 sm:p-10" data-testid="planner">
      <div className="mb-8 flex items-center gap-4">
        <span className="text-xs font-medium tracking-wider text-muted uppercase">
          {l.stepOf.replace("{n}", String(step + 1)).replace("{total}", "3")}
        </span>
        <span className="flex flex-1 gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className="relative h-0.5 flex-1 overflow-hidden bg-line">
              <span
                className={`absolute inset-0 origin-left bg-ink transition-transform duration-500 ease-out-soft ${i <= step ? "scale-x-100" : "scale-x-0"}`}
              />
            </span>
          ))}
        </span>
      </div>
      <div key={step} className="animate-step">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-[-0.02em] text-ink outline-none">
          {title}
        </h2>
        {step === 0 && <p className="mt-1 text-sm text-muted">{l.reasonsHint}</p>}

        {step === 0 && (
          <ul className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {REASONS.map((r) => {
              const on = plan.reasons.includes(r);
              return (
                <li key={r}>
                  <button
                    type="button"
                    aria-pressed={on}
                    className={option(on)}
                    onClick={() =>
                      setPlan((p) => ({
                        ...p,
                        reasons: on ? p.reasons.filter((x) => x !== r) : [...p.reasons, r],
                      }))
                    }
                  >
                    {on && check}
                    <span className="mb-3 grid size-9 place-items-center border border-line bg-white text-ink sm:mb-4 sm:size-10">
                      <Icon name={ICON[r]} className="size-5 group-hover:animate-wiggle" />
                    </span>
                    <span className="font-semibold text-ink">{l.reasons[r].title}</span>
                    <span className="mt-1 text-xs leading-snug text-ink-soft sm:text-sm">{l.reasons[r].text}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {step > 0 && (
          <div role="radiogroup" aria-label={title} className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
            {(step === 1 ? COUNTRIES : DURATIONS).map((k) => {
              const on = step === 1 ? plan.from === k : plan.duration === k;
              const label = step === 1 ? l.countries[k as Country] : l.durations[k as Duration];
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`${option(on)} justify-center py-4 font-medium text-ink`}
                  onClick={() =>
                    setPlan((p) => (step === 1 ? { ...p, from: k as Country } : { ...p, duration: k as Duration }))
                  }
                >
                  {on && check}
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* On phones Back / Next stay pinned to the bottom of the screen. */}
      <div className="sticky bottom-0 z-10 -mx-6 mt-8 flex items-center justify-between gap-3 border-t border-line bg-white px-6 py-4 sm:static sm:mx-0 sm:mt-10 sm:px-0 sm:pt-6 sm:pb-0">
        {step > 0 ? (
          <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary h-11 px-5">
            {l.back}
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={next}
          disabled={!canNext}
          className="group btn-primary btn-sheen h-11 px-6 disabled:opacity-40"
        >
          {step === 2 ? l.seePath : l.next}
          <ArrowSwap />
        </button>
      </div>
    </div>
  );
}
