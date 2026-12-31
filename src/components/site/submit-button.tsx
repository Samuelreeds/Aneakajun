"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

/**
 * Submit button that shrinks into a round spinner while sending and shows a
 * check once it worked, then turns back into the button.
 *
 * `doneSignal`: bump it (e.g. a counter) after each successful submit.
 * The width animates where the browser can interpolate `auto` widths; elsewhere
 * it simply switches.
 */
export function SubmitButton({
  label,
  pendingLabel,
  pending,
  doneSignal = 0,
  className = "",
  height = 44,
}: {
  label: string;
  /** Read out by screen readers while sending. */
  pendingLabel?: string;
  pending: boolean;
  doneSignal?: number;
  className?: string;
  height?: number;
}) {
  const [done, setDone] = useState(false);
  const first = useRef(doneSignal);
  useEffect(() => {
    if (doneSignal === first.current) return;
    first.current = doneSignal;
    setDone(true);
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [doneSignal]);

  const round = pending || done;
  return (
    <button
      type="submit"
      disabled={round}
      aria-busy={pending}
      style={{ height, width: round ? height : "auto", borderRadius: round ? height : undefined }}
      className={`relative inline-flex items-center justify-center overflow-hidden border border-ink bg-ink text-sm font-medium text-white transition-[width,border-radius,background-color,color,padding] duration-300 ease-out-soft [interpolate-size:allow-keywords] hover:bg-white hover:text-ink disabled:cursor-default disabled:hover:bg-ink disabled:hover:text-white ${round ? "px-0" : "px-7"} ${className}`}
    >
      <span
        className={`whitespace-nowrap transition-opacity duration-150 ${round ? "opacity-0" : "opacity-100"}`}
        aria-hidden={round}
      >
        {label}
      </span>
      {pending && (
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="size-[18px] animate-spin rounded-full border-2 border-white/25 border-t-white" />
        </span>
      )}
      {done && !pending && (
        <span className="absolute inset-0 grid animate-pop place-items-center" aria-hidden="true">
          <Icon name="check" className="size-5" />
        </span>
      )}
      {round && <span className="sr-only">{pending ? (pendingLabel ?? label) : label}</span>}
    </button>
  );
}
