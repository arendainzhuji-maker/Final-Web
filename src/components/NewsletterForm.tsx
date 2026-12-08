"use client";

import { useState } from "react";
import { NEIGHBOURHOODS } from "@/lib/config";

export function NewsletterForm({
  campaignId,
  consentText,
  address,
  senderEmail,
  sourcePath = "site",
  initialSuccess = false,
  initialError = "",
  band = false,
}: {
  campaignId?: string;
  consentText: string;
  address: string;
  senderEmail: string;
  sourcePath?: string;
  initialSuccess?: boolean;
  initialError?: string;
  band?: boolean;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    initialSuccess ? "success" : initialError ? "error" : "idle",
  );
  const [message, setMessage] = useState(initialError);
  const [savedEmail, setSavedEmail] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSavedEmail(String(data.get("email") || ""));
    setStatus("loading");
    setMessage("");
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
    });
    const body = (await response.json().catch(() => null)) as { error?: string; emailSent?: boolean } | null;
    if (!response.ok) {
      setStatus("error");
      setMessage(body?.error || "We couldn't save that subscription. Try again.");
      return;
    }
    setStatus("success");
    setMessage(
      body?.emailSent
        ? "You're subscribed. Check your inbox for a confirmation from Last Stop Mail."
        : "You're subscribed. Your consent is saved. A confirmation email was not sent because email delivery is not connected yet.",
    );
    form.reset();
  }

  if (status === "success") {
    return (
      <div className={`mt-4 rounded-2xl px-5 py-5 text-sm leading-relaxed ${band ? "bg-white/10 text-white" : "bg-white text-navy"}`} role="status">
        <p className="font-medium">You're on the list{savedEmail ? ` for ${savedEmail}` : ""}.</p>
        <p className={`mt-2 ${band ? "text-white/80" : "text-muted"}`}>{message}</p>
      </div>
    );
  }

  return (
    <form className={`space-y-3 ${band ? "mt-4" : "mt-6 space-y-4"}`} method="post" action="/api/subscribe" onSubmit={onSubmit} noValidate>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {campaignId ? <input type="hidden" name="campaignId" value={campaignId} /> : null}
      <input type="hidden" name="sourcePath" value={sourcePath} />
      <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
        <div>
          <label htmlFor="newsletter-email" className="mb-1.5 block text-sm font-medium text-navy">
            Email address
          </label>
          <input id="newsletter-email" name="email" type="email" required autoComplete="email" className="field" placeholder="you@email.com" />
        </div>
        <div>
          <label htmlFor="newsletter-neighbourhood" className="mb-1.5 block text-sm font-medium text-navy">
            Preferred community
          </label>
          <select id="newsletter-neighbourhood" name="neighbourhood" required className="field" defaultValue="">
            <option value="" disabled>
              Choose
            </option>
            {NEIGHBOURHOODS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>
      </div>
      <label className={`flex min-h-11 items-start gap-3 text-sm leading-relaxed ${band ? "text-white/85" : "text-ink"}`}>
        <input name="consent" value="yes" type="checkbox" required className="mt-0.5 size-6 shrink-0 accent-navy" />
        <span>{consentText}</span>
      </label>
      {status === "error" ? (
        <p className="text-sm text-red-700" role="alert">
          {message}
        </p>
      ) : null}
      <button className={`${band ? "btn bg-white text-[#173d2b] hover:bg-[#f4f1ea]" : "btn"} w-full sm:w-auto`} type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : "Subscribe →"}
      </button>
      <p className={`text-sm leading-relaxed ${band ? "text-white/75" : "text-muted"}`}>
        Optional subscription. Unsubscribe anytime. Sent by Last Stop Mail, {address}. Contact {senderEmail}.
      </p>
    </form>
  );
}
