import Link from "next/link";
import { Icon } from "./icons";

/** Call-to-action band: full-width black block with title, text and one action. */
export function CtaBand({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action: { href: string; label: string } | null;
}) {
  const cls =
    "group inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start border border-white bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-transparent hover:text-white md:self-auto";
  const content = (
    <>
      {action?.label}
      <Icon name="arrowRight" className="size-4 transition-transform group-hover:translate-x-0.5" />
    </>
  );
  return (
    <section className="bg-ink py-16 text-white sm:py-24">
      <div className="container-page flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.12] font-semibold tracking-[-0.025em]">{title}</h2>
          <p className="mt-4 leading-relaxed text-white/65 sm:text-lg">{text}</p>
        </div>
        {action &&
          (action.href.startsWith("mailto:") || action.href.startsWith("http") ? (
            <a href={action.href} className={cls}>
              {content}
            </a>
          ) : (
            <Link href={action.href} className={cls}>
              {content}
            </Link>
          ))}
      </div>
    </section>
  );
}
