import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { subscriberByToken } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Unsubscribe | Last Stop Mail",
  description: "Stop receiving Last Stop Mail neighbourhood emails.",
  path: "/unsubscribe",
  noindex: true,
});

export default async function UnsubscribePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ done?: string }>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const subscriber = (await subscriberByToken(token));
  if (!subscriber) notFound();
  const done = query.done === "1" || subscriber.status === "unsubscribed";

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-navy">Unsubscribe</h1>
      {done ? (
        <p className="mt-4 text-sm leading-relaxed text-ink/75">
          {subscriber.email} will no longer receive Last Stop Mail neighbourhood emails.
        </p>
      ) : (
        <>
          <p className="mt-4 text-sm leading-relaxed text-ink/75">
            This stops neighbourhood emails to {subscriber.email}. It does not affect any business you already visited.
          </p>
          <form method="post" action="/api/unsubscribe" className="mt-6">
            <input type="hidden" name="token" value={token} />
            <button className="btn" type="submit">
              Unsubscribe
            </button>
          </form>
        </>
      )}
    </main>
  );
}
