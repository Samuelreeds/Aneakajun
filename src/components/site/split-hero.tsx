import Link from "next/link";
import { ArrowSwap, RevealWords } from "./motion";

export type HeroAction = { href: string; label: string; primary?: boolean };

/**
 * Page opener in the site's layout: small label, large heading, intro and
 * buttons on the left, a photograph on the right (black and white, like every
 * image on the site). Without an image the text spans the full width.
 */
export function SplitHero({
  eyebrow,
  title,
  subtitle,
  actions = [],
  imageUrl,
  imageAlt = "",
  children,
  as: Heading = "h1",
}: {
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
  actions?: HeroAction[];
  imageUrl?: string | null;
  imageAlt?: string;
  children?: React.ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <section id="main-content" className="overflow-hidden border-b border-line bg-white pt-16 sm:pt-[72px]">
      <div className={`container-page grid items-stretch ${imageUrl ? "lg:grid-cols-[1.05fr_1fr]" : ""}`}>
        <div className="flex flex-col justify-center py-14 sm:py-20 lg:py-24 lg:pr-14">
          {eyebrow && <p className="eyebrow mb-5 animate-rise">{eyebrow}</p>}
          <Heading className="max-w-[18ch] text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-ink [:lang(km)_&]:leading-[1.35] [:lang(km)_&]:tracking-normal">
            <RevealWords text={title} delay={80} />
          </Heading>
          {subtitle && (
            <p className="mt-5 max-w-xl animate-rise text-lg leading-relaxed text-ink-soft [animation-delay:300ms]">
              {subtitle}
            </p>
          )}
          {actions.length > 0 && (
            <div className="mt-9 flex animate-rise flex-wrap gap-3 [animation-delay:420ms]">
              {actions.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className={`group ${a.primary ? "btn-primary btn-sheen-loop" : "btn-secondary"} h-12 px-6`}
                >
                  {a.label}
                  {a.primary && <ArrowSwap />}
                </Link>
              ))}
            </div>
          )}
          {children}
        </div>
        {imageUrl && (
          <div className="relative -mx-5 min-h-[260px] sm:-mx-8 lg:mx-0 lg:-mr-[max(2rem,calc((100vw_-_76rem)/2_+_2rem))] lg:min-h-[520px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative cover, sized by CSS */}
            <img src={imageUrl} alt={imageAlt} className="photo absolute inset-0 size-full object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}
