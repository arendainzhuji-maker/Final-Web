import type { Metadata } from "next";
import { site } from "@/lib/config";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Terms of Use | Last Stop Mail",
  description:
    "Terms for using the Last Stop Mail website, neighbourhood editions, and advertising inquiry forms.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-sm leading-relaxed text-ink/80">
      <h1 className="font-serif text-4xl text-navy">Terms</h1>
      <p className="mt-4">
        Last Stop Mail shows advertisements for local businesses. Clicking an advertisement takes you to a website chosen
        by that business. We do not control those websites, and an advertisement click is not a sale, booking, or
        endorsement of a result.
      </p>
      <p className="mt-3">
        Advertising inquiries are requests for information about a future edition. Submitting one does not reserve a spot
        or promise leads, customers, or revenue.
      </p>
      <p className="mt-3">
        Newsletter email is sent only after you give express consent. You can withdraw that consent at any time. Messages
        identify Last Stop Mail, {site.mailingAddress}, and {site.inquiriesEmail}.
      </p>
      <p className="mt-3">
        Questions: {site.inquiriesEmail} or {site.phoneDisplay}.
      </p>
    </main>
  );
}
