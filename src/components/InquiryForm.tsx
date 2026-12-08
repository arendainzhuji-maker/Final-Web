"use client";

import { useState } from "react";
import { NEIGHBOURHOODS } from "@/lib/config";

export function InquiryForm({
  campaignId,
  sourcePath = "/",
  initialSuccess = false,
  initialError = "",
}: {
  campaignId?: string;
  sourcePath?: string;
  initialSuccess?: boolean;
  initialError?: string;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    initialSuccess ? "success" : initialError ? "error" : "idle",
  );
  const [message, setMessage] = useState(initialError);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("loading");
    setMessage("");
    const response = await fetch("/api/inquire", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setStatus("error");
      setMessage(body?.error || "We couldn't save that inquiry. Try again.");
      return;
    }
    setStatus("success");
    form.reset();
  }

  if (status === "success") {
    return (
      <div className="text-sm leading-relaxed text-navy" role="status">
        <p className="font-medium">We received your inquiry.</p>
        <p className="mt-2 text-muted">It is saved for Last Stop Mail to review. This is not a booking and does not guarantee placement.</p>
      </div>
    );
  }

  return (
    <form className="space-y-4" method="post" action="/api/inquire" onSubmit={onSubmit} noValidate>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="inquiry-company">Company website</label>
        <input id="inquiry-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {campaignId ? <input type="hidden" name="campaignId" value={campaignId} /> : null}
      <input type="hidden" name="sourcePath" value={sourcePath} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contactName" className="mb-1.5 block text-sm font-medium text-navy">
            Name
          </label>
          <input id="contactName" name="contactName" required autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="businessName" className="mb-1.5 block text-sm font-medium text-navy">
            Business name
          </label>
          <input id="businessName" name="businessName" required autoComplete="organization" className="field" />
        </div>
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-navy">
            Phone number <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="field" />
        </div>
        <div>
          <label htmlFor="preferred-neighbourhood" className="mb-1.5 block text-sm font-medium text-navy">
            Preferred community <span className="font-normal text-muted">(optional)</span>
          </label>
          <select id="preferred-neighbourhood" name="neighbourhood" className="field" defaultValue="">
            <option value="">No preference</option>
            {NEIGHBOURHOODS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="inquiry-message" className="mb-1.5 block text-sm font-medium text-navy">
            Message
          </label>
          <textarea id="inquiry-message" name="message" required rows={4} className="field resize-y" />
        </div>
      </div>
      {status === "error" ? (
        <p className="text-sm text-red-700" role="alert">
          {message}
        </p>
      ) : null}
      <button className="btn w-full sm:w-auto" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
