import Link from "next/link";

/** Plain left heading. */
export function PlainTitle({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <h2 className="text-xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.4rem]">{title}</h2>
      {href && linkLabel && (
        <Link href={href} className="shrink-0 text-sm font-semibold text-ink underline-offset-4 hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

/** Heading with a short rule beneath. */
export function UnderlineTitle({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-12 flex items-end justify-between gap-4">
      <h2 className="relative pb-3 text-[1.9rem] font-semibold tracking-[-0.02em] text-ink after:absolute after:bottom-0 after:left-0 after:h-px after:w-12 after:bg-ink">
        {title}
      </h2>
      {href && linkLabel && (
        <Link href={href} className="shrink-0 text-[15px] text-brand hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

/** Centred heading, subtitle and rule. */
export function CenteredTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-12 text-center">
      <h2 className="text-[2rem] font-semibold tracking-[-0.02em] text-ink">{title}</h2>
      {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
      <span aria-hidden="true" className="mx-auto mt-5 block h-px w-12 bg-ink" />
    </div>
  );
}

/** Kept for existing callers: plain section header with optional link. */
export const SectionHeader = PlainTitle;

export function EmptyState({ text }: { text: string }) {
  return <p className="border border-dashed border-[#d4d4d4] p-12 text-center text-muted">{text}</p>;
}

export function Chip({ href, children }: { href?: string; children: React.ReactNode }) {
  const cls = "pill text-sm";
  return href ? (
    <Link href={href} className={`${cls} hover:border-ink hover:text-ink`}>
      {children}
    </Link>
  ) : (
    <span className={cls}>{children}</span>
  );
}
