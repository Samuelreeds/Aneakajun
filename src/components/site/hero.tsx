import Link from "next/link";

/** Photograph used behind dark full-bleed covers (shown in black and white). */
const HERO_IMAGE = "/images/hero.jpg";

/** Full-bleed black cover with a b/w photograph under a dark overlay. */
export function Cover({ id, className, children }: { id?: string; className: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`relative isolate overflow-hidden bg-ink ${className}`}>
      <div
        aria-hidden="true"
        className="photo absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/65" />
      {children}
    </section>
  );
}

/** Home hero: big heading, subtitle and search bar on the photographic cover. */
export function HomeHero({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <Cover className="flex min-h-[640px] items-end pt-32 pb-20 sm:min-h-[min(860px,92svh)]">
      <div className="container-page">
        <h1 className="max-w-[16ch] text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-white">
          {title}
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/75">{subtitle}</p>
        <div className="mt-10">{children}</div>
      </div>
    </Cover>
  );
}

export type Crumb = { href?: string; label: string };

/** Inner-page header: breadcrumb, large title and subtitle on white, closed by a hairline. */
export function PageHero({ title, subtitle, crumbs }: { title: string; subtitle?: string | null; crumbs?: Crumb[] }) {
  return (
    <section id="main-content" className="border-b border-line bg-white pt-28 pb-12 sm:pt-36 sm:pb-16">
      <div className="container-page">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6 text-[13px] text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              {crumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-2">
                  {i > 0 && (
                    <span aria-hidden="true" className="text-[#d4d4d4]">
                      /
                    </span>
                  )}
                  {c.href ? (
                    <Link href={c.href} className="transition-colors hover:text-ink">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-ink">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="max-w-4xl text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-ink">
          {title}
        </h1>
        {subtitle && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{subtitle}</p>}
      </div>
    </section>
  );
}
