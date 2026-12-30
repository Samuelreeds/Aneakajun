import Link from "next/link";
import { categoryIcon, Icon } from "./icons";

export type CategoryItem = { slug: string; name: string; count: number; href: string };

/** Category index: a ruled grid of icon, label and count per category. */
export function CategoryStrip({ items, label }: { items: CategoryItem[]; label: string }) {
  if (items.length === 0) return null;
  return (
    <div className="container-page">
      <nav aria-label={label}>
        <p className="eyebrow mb-4">{label}</p>
        <ul className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {items.map((c) => (
            <li key={c.slug} className="bg-white">
              <Link
                href={c.href}
                className="group flex h-full flex-col justify-between gap-8 p-5 transition-colors hover:bg-ink hover:text-white"
              >
                <Icon name={categoryIcon(c.slug)} className="size-6 text-ink group-hover:text-white" />
                <span className="flex items-end justify-between gap-2">
                  <span className="text-[15px] leading-tight font-medium">{c.name}</span>
                  <span className="text-sm tabular-nums text-muted group-hover:text-white/60">
                    {c.count.toLocaleString("en-US")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
