import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-table";
import { requireUser } from "@/lib/auth/guard";
import { listReturnPlans, listWaitlist } from "@/server/admin/countdown";

export const metadata = { title: "Return plans" };

const dateFmt = (d: Date) => new Date(d).toLocaleDateString("en-GB", { dateStyle: "medium" });

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser("countdown.view");
  const sp = await searchParams;
  const tab = sp.tab === "waitlist" ? "waitlist" : "plans";
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.slice(0, 100) || undefined;
  const qs = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(
      Object.entries({ tab: tab === "waitlist" ? "waitlist" : undefined, q, ...p }).filter(([, v]) => v) as [
        string,
        string,
      ][],
    );
    const s = u.toString();
    return `/admin/return-plans${s ? `?${s}` : ""}`;
  };

  const res = tab === "plans" ? await listReturnPlans({ q, page }) : await listWaitlist({ q, page });

  return (
    <>
      <AdminPageHeader
        title="Return plans"
        description="Sign-ups from the countdown site: the return-plan form and the waitlist. Read-only."
      />
      {!res.ok ? (
        <div className="card p-6 text-sm">
          {res.reason === "not-connected" ? (
            <>
              <p className="font-semibold text-ink">Not connected to the countdown database yet.</p>
              <p className="mt-1 text-ink-soft">
                Set <code className="font-mono">COUNTDOWN_DATABASE_URL</code> to the countdown site&rsquo;s database
                connection string (a read-only role is enough), then redeploy.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-ink">Couldn&rsquo;t reach the countdown database.</p>
              {res.message && <p className="mt-1 font-mono text-xs text-muted">{res.message}</p>}
            </>
          )}
        </div>
      ) : (
        <>
          <nav aria-label="List" className="mb-4 flex flex-wrap gap-2 text-sm">
            <Link
              href={qs({ tab: undefined, page: undefined, q: undefined })}
              aria-current={tab === "plans" ? "page" : undefined}
              className={`rounded-full border px-3 py-1 ${tab === "plans" ? "border-brand bg-brand text-white" : "border-line bg-white"}`}
            >
              Return plans{" "}
              <span className="opacity-70">({"waitlistTotal" in res.data ? res.data.total : res.data.plansTotal})</span>
            </Link>
            <Link
              href={qs({ tab: "waitlist", page: undefined, q: undefined })}
              aria-current={tab === "waitlist" ? "page" : undefined}
              className={`rounded-full border px-3 py-1 ${tab === "waitlist" ? "border-brand bg-brand text-white" : "border-line bg-white"}`}
            >
              Waitlist{" "}
              <span className="opacity-70">({"plansTotal" in res.data ? res.data.total : res.data.waitlistTotal})</span>
            </Link>
          </nav>
          <div className="card overflow-hidden">
            <form method="get" className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row">
              {tab === "waitlist" && <input type="hidden" name="tab" value="waitlist" />}
              <label className="sr-only" htmlFor="rp-q">
                Search
              </label>
              <input
                id="rp-q"
                name="q"
                defaultValue={q ?? ""}
                placeholder={tab === "plans" ? "Search name, email or location" : "Search email"}
                className="input sm:max-w-72"
              />
              <button className="btn-secondary">Search</button>
              <p className="text-sm text-muted sm:ml-auto sm:self-center">{res.data.total} total</p>
            </form>

            {res.data.items.length === 0 ? (
              <p className="p-10 text-center text-sm text-muted">{q ? "No matches." : "No sign-ups yet."}</p>
            ) : tab === "plans" && "waitlistTotal" in res.data ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-canvas text-left text-xs text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-medium">
                        Applicant
                      </th>
                      <th scope="col" className="px-4 py-2.5 font-medium">
                        Location &amp; duration
                      </th>
                      <th scope="col" className="hidden px-4 py-2.5 font-medium md:table-cell">
                        Connection
                      </th>
                      <th scope="col" className="hidden px-4 py-2.5 font-medium lg:table-cell">
                        Arriving
                      </th>
                      <th scope="col" className="hidden px-4 py-2.5 font-medium sm:table-cell">
                        Submitted
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {res.data.items.map((p) => (
                      <tr key={p.id} className="hover:bg-canvas/60">
                        <td className="px-4 py-3">
                          <Link href={`/admin/return-plans/${p.id}`} className="font-medium text-ink hover:underline">
                            {p.name}
                          </Link>
                          <p className="text-xs text-muted">{p.email}</p>
                        </td>
                        <td className="px-4 py-3 text-ink-soft">
                          {p.currentLocation}
                          {p.durationMonths && <p className="text-xs text-muted">{p.durationMonths} months</p>}
                        </td>
                        <td className="hidden px-4 py-3 text-ink-soft md:table-cell">{p.cambodiaConnection}</td>
                        <td className="hidden px-4 py-3 text-ink-soft lg:table-cell">{p.plannedArrivalDate || "—"}</td>
                        <td className="hidden px-4 py-3 whitespace-nowrap text-muted sm:table-cell">
                          {dateFmt(p.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              "plansTotal" in res.data && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-canvas text-left text-xs text-muted">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                          Email
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                          Status
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                          Joined
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {res.data.items.map((w) => (
                        <tr key={w.id}>
                          <td className="px-4 py-3">
                            <a href={`mailto:${w.email}`} className="text-ink hover:underline">
                              {w.email}
                            </a>
                          </td>
                          <td className="px-4 py-3 text-ink-soft capitalize">{w.status}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-muted">{dateFmt(w.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {res.data.total > res.data.take && (
              <nav
                aria-label="Pagination"
                className="flex items-center justify-between border-t border-line p-3 text-sm"
              >
                {page > 1 ? (
                  <Link href={qs({ page: String(page - 1) })} className="btn-secondary">
                    ← Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-muted">
                  Page {page} of {Math.ceil(res.data.total / res.data.take)}
                </span>
                {page * res.data.take < res.data.total ? (
                  <Link href={qs({ page: String(page + 1) })} className="btn-secondary">
                    Next →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </div>
        </>
      )}
    </>
  );
}
