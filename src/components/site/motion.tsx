import { Icon } from "./icons";

const KHMER = /[\u1780-\u17FF]/;

/**
 * Heading text whose words rise in one after another. Khmer is written without
 * spaces between words, so a Khmer title rises as one piece (splitting it into
 * unbreakable chunks would stop it wrapping on small screens).
 */
export function RevealWords({ text, delay = 0, step = 70 }: { text: string; delay?: number; step?: number }) {
  if (KHMER.test(text)) {
    return (
      <span className="inline-block animate-word" style={{ animationDelay: `${delay}ms` }}>
        {text}
      </span>
    );
  }
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="inline-block animate-word" style={{ animationDelay: `${delay + i * step}ms` }}>
            {w}
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </>
  );
}

/**
 * Arrow that slides out to the right and comes back in from the left when its
 * parent `.group` is hovered or focused.
 */
export function ArrowSwap({ className = "size-4" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`relative inline-block shrink-0 overflow-hidden ${className}`}>
      <Icon
        name="arrowRight"
        className="absolute inset-0 size-full transition-transform duration-300 ease-out-soft group-hover:translate-x-full group-focus-visible:translate-x-full"
      />
      <Icon
        name="arrowRight"
        className="absolute inset-0 size-full -translate-x-full transition-transform duration-300 ease-out-soft group-hover:translate-x-0 group-focus-visible:translate-x-0"
      />
    </span>
  );
}

/** Round arrow button (for "View all" links): fills in and swaps its arrow on hover. */
export function CircleArrow({ dark = false }: { dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
        dark
          ? "border-white/40 text-white group-hover:border-white group-hover:bg-white group-hover:text-ink"
          : "border-ink/30 text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-white"
      }`}
    >
      <ArrowSwap className="size-3.5" />
    </span>
  );
}
