import { listInquiries } from "@/lib/db";
import { site } from "@/lib/config";
import { formatWhen } from "@/lib/format";

export const dynamic = "force-dynamic";

const noticeLabel = {
  sent: "Notification sent",
  pending: "Notification pending",
  failed: "Notification failed",
};

export default async function InquiriesPage() {
  const inquiries = (await listInquiries());
  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">Inquiries</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/65">
        Saved advertising inquiries. Email notifications go to {site.inquiriesEmail} when SMTP is configured. A saved inquiry is not a newsletter subscription.
      </p>
      <div className="mt-6 space-y-3">
        {inquiries.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-navy/15 bg-white px-5 py-8 text-sm text-ink/55">No inquiries yet.</p>
        ) : (
          inquiries.map((inquiry) => (
            <article key={inquiry.id} className="rounded-2xl border border-navy/10 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-2xl text-navy">{inquiry.businessName}</h2>
                <p className="text-xs text-ink/45">{formatWhen(inquiry.createdAt)}</p>
              </div>
              <p className="mt-2 text-sm text-ink/70">
                {inquiry.contactName}
                {inquiry.neighbourhood ? ` · ${inquiry.neighbourhood}` : ""}
                {inquiry.sourcePath ? ` · ${inquiry.sourcePath}` : ""}
              </p>
              <p className="mt-1 text-sm">
                <a className="text-blue" href={`mailto:${inquiry.email}`}>
                  {inquiry.email}
                </a>
                {inquiry.phone ? (
                  <>
                    <span className="text-ink/40"> · </span>
                    <a className="text-navy" href={`tel:${inquiry.phone}`}>
                      {inquiry.phone}
                    </a>
                  </>
                ) : null}
              </p>
              {inquiry.service || inquiry.city || inquiry.quantity ? (
                <p className="mt-2 text-sm text-navy">
                  {[inquiry.service, inquiry.city, inquiry.quantity].filter(Boolean).join(" · ")}
                </p>
              ) : null}
              {inquiry.details ? <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/75">{inquiry.details}</p> : null}
              {inquiry.message ? <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/75">{inquiry.message}</p> : null}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <p className="text-sm text-navy">{noticeLabel[inquiry.notifyStatus]}</p>
                {inquiry.notifyStatus !== "sent" ? (
                  <form action={`/api/admin/inquiries/${inquiry.id}`} method="post">
                    <button className="btn-quiet" type="submit">
                      Retry notification
                    </button>
                  </form>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
