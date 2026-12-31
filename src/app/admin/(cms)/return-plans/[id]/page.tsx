import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-table";
import { requireUser } from "@/lib/auth/guard";
import { getReturnPlan } from "@/server/admin/countdown";

export const metadata = { title: "Return plan" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("countdown.view");
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const res = await getReturnPlan(id);
  if (!res.ok) {
    return (
      <div className="card p-6 text-sm text-ink-soft">
        Couldn&rsquo;t load this return plan.{" "}
        <Link href="/admin/return-plans" className="underline">
          Back to the list
        </Link>
      </div>
    );
  }
  const p = res.data;
  if (!p) notFound();

  const facts: [string, string][] = [
    ["Lives in", p.currentLocation],
    ["Connection to Cambodia", p.cambodiaConnection],
    ["Planning to arrive", p.plannedArrivalDate || "Not specified"],
    ["Staying for", p.durationMonths ? `${p.durationMonths} months` : "Not specified"],
    ["Submitted", new Date(p.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })],
  ];

  return (
    <>
      <p className="mb-3 text-sm">
        <Link href="/admin/return-plans" className="text-ink-soft hover:text-ink">
          ← Return plans
        </Link>
      </p>
      <AdminPageHeader title={p.name} description={p.email} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">Their plans</h2>
            <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink">{p.plansDescription}</p>
          </section>
          {p.biggestConcern && (
            <section className="card p-5">
              <h2 className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">Biggest concern</h2>
              <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink">{p.biggestConcern}</p>
            </section>
          )}
          <section className="card p-5">
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">Interests</h2>
            {p.interests.length ? (
              <ul className="flex flex-wrap gap-2">
                {p.interests.map((i) => (
                  <li key={i} className="border border-line px-3 py-1 text-sm text-ink-soft">
                    {i}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No interests selected.</p>
            )}
          </section>
        </div>
        <aside className="card h-fit p-5">
          <a href={`mailto:${p.email}`} className="btn-primary mb-5 w-full justify-center">
            Email {p.name.split(" ")[0]}
          </a>
          <dl className="space-y-4 text-sm">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="mt-0.5 text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </>
  );
}
