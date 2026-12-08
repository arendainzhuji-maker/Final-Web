import type { Metadata } from "next";
import { site } from "@/lib/config";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy | Last Stop Mail",
  description:
    "How Last Stop Mail collects and uses inquiry, newsletter, and website analytics information for our Edmonton-based direct mail marketing business.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-sm leading-relaxed text-ink/80">
      <h1 className="font-serif text-4xl text-navy">Privacy Policy</h1>
      <p className="mt-4">
        Last Stop Mail, {site.mailingAddress}, publishes neighbourhood advertisements. Contact {site.inquiriesEmail} or{" "}
        {site.phoneDisplay} with privacy questions.
      </p>
      <h2 className="mt-8 font-serif text-2xl text-navy">What we collect</h2>
      <p className="mt-2">
        If you subscribe, we store your email, preferred community, any categories you choose, the consent wording you
        agreed to, and the time of that consent. Every newsletter includes an unsubscribe link, and the confirmation page
        asks you to confirm before a subscription is removed. If you request a quote, we store the project details you
        submit and email them to {site.inquiriesEmail} when email delivery is connected. We do not create a homeowner
        account, and scanning a QR code does not subscribe you.
      </p>
      <h2 className="mt-8 font-serif text-2xl text-navy">How we use it</h2>
      <p className="mt-2">
        Subscriber details are used to send neighbourhood notes and to honour unsubscribe requests. Inquiry details are
        used to reply about a campaign, a print job, or delivery. We record page visits, QR visits, unique and returning
        visitors, business profile views, offer views, saved-offer clicks, outbound website clicks, quote-button clicks,
        and phone or email clicks. Saved offers stay in the browser on that device. Those counts are interactions, not
        sales or completed redemptions. We do not sell personal information. If Google Analytics is enabled for this
        site, that service receives the page measurement configured in the site settings.
      </p>
      <h2 className="mt-8 font-serif text-2xl text-navy">Cookies</h2>
      <p className="mt-2">
        When you visit the site, it sets a first-party cookie named lsm_vid. It stores a random identifier for 30 days so
        we can count unique visits and unique advertisement opens. If an edition is testing two headlines, the same
        identifier decides which headline you see. It does not identify you, build an advertising profile, or follow you
        on other websites. A separate session cookie is used only after an administrator signs in. The same browser tab
        also uses session storage so a refresh is not counted as another visit.
      </p>
      <h2 className="mt-8 font-serif text-2xl text-navy">Your choices</h2>
      <p className="mt-2">
        Every newsletter includes a way to unsubscribe, and you can use the link in your confirmation when email delivery
        is connected. To access or delete your information, email {site.inquiriesEmail}.
      </p>
    </main>
  );
}
