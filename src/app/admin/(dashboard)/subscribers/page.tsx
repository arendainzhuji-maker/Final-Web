import { NEIGHBOURHOODS } from "@/lib/config";
import { listSubscribers } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SubscribersPage({
  searchParams,
}: {
  searchParams: Promise<{ neighbourhood?: string; status?: string }>;
}) {
  const params = await searchParams;
  const neighbourhood = (NEIGHBOURHOODS as readonly string[]).includes(params.neighbourhood || "")
    ? params.neighbourhood || ""
    : "";
  const status = params.status === "subscribed" || params.status === "unsubscribed" ? params.status : "";
  const rows = (await listSubscribers({ neighbourhood: neighbourhood || undefined, status: status || undefined }));
  const exportHref = `/api/admin/subscribers/export?neighbourhood=${encodeURIComponent(neighbourhood || "")}&status=${encodeURIComponent(status)}`;

  return (
    <main>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-navy">Subscribers</h1>
          <p className="mt-2 text-sm text-ink/65">{rows.length} matching {rows.length === 1 ? "record" : "records"}, including consent time.</p>
        </div>
        <a className="btn" href={exportHref}>
          Export CSV
        </a>
      </div>
      <form method="get" className="mt-5 flex flex-wrap items-center gap-2">
        <select name="neighbourhood" defaultValue={neighbourhood} className="field w-auto">
          <option value="">All neighbourhoods</option>
          {NEIGHBOURHOODS.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select name="status" defaultValue={status} className="field w-auto">
          <option value="">All statuses</option>
          <option value="subscribed">Subscribed</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <button className="btn">Filter</button>
      </form>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-navy/10 bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink/45">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Neighbourhood</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Interests</th>
              <th className="px-4 py-3 font-medium">Consent</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-ink/50">
                  No subscribers yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t border-navy/5">
                  <td className="px-4 py-3 text-navy">{row.email}</td>
                  <td className="px-4 py-3">{row.neighbourhood}</td>
                  <td className="px-4 py-3">{row.status}</td>
                  <td className="px-4 py-3">{row.interests || "—"}</td>
                  <td className="px-4 py-3 text-ink/60">{formatWhen(row.consentAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
