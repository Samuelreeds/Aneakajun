import { Icon } from "./icons";

export type ResourceLink = { title: string; url: string; description: string | null };

export function hostOf(url: string) {
  return url
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./, "");
}

/** Grid of external links (official sources), each opening in a new tab. */
export function ResourceGrid({ items, visitLabel }: { items: ResourceLink[]; visitLabel: string }) {
  return (
    <ul className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => (
        <li key={r.url} className="border-r border-b border-line">
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col bg-white p-6 transition-colors hover:bg-ink hover:text-white"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="truncate font-mono text-xs text-muted group-hover:text-white/50">{hostOf(r.url)}</span>
              <Icon
                name="arrowRight"
                className="size-4 shrink-0 -rotate-45 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
              />
            </span>
            <span className="mt-8 block text-[17px] leading-snug font-semibold">{r.title}</span>
            {r.description && (
              <span className="mt-2 block text-[15px] leading-relaxed text-ink-soft group-hover:text-white/70">
                {r.description}
              </span>
            )}
            <span className="sr-only"> ({visitLabel})</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
