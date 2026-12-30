/** Main-column content block on detail pages (ClassyAds card + teal underlined heading). */
export function DetailCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card-elevated p-6 sm:p-8">
      <h2 className="mb-6 border-b border-line pb-4 text-xl font-semibold tracking-[-0.015em] text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Sidebar block on detail pages. */
export function SideCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card-elevated p-6">
      <h2 className="mb-5 text-lg font-semibold tracking-[-0.015em] text-ink">{title}</h2>
      {children}
    </section>
  );
}
