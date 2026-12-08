"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function NewCampaignForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        neighbourhood: form.get("neighbourhood"),
        startsOn: form.get("startsOn"),
        endsOn: form.get("endsOn"),
      }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; id?: string } | null;
    setBusy(false);
    if (!response.ok || !body?.id) {
      setError(body?.error || "Could not create the campaign.");
      return;
    }
    router.push(`/admin/campaigns/${body.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-navy/10 bg-white p-5 shadow-card">
      <h2 className="font-serif text-2xl text-navy">New campaign</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm text-navy sm:col-span-2">
          Campaign name
          <input name="name" required className="field mt-1.5" placeholder="St. Albert — January 2027" />
        </label>
        <label className="block text-sm text-navy sm:col-span-2">
          Neighbourhood
          <input name="neighbourhood" required className="field mt-1.5" defaultValue="St. Albert" />
        </label>
        <label className="block text-sm text-navy">
          Start date
          <input name="startsOn" type="date" className="field mt-1.5" />
        </label>
        <label className="block text-sm text-navy">
          End date
          <input name="endsOn" type="date" className="field mt-1.5" />
        </label>
      </div>
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      <button className="btn mt-4" disabled={busy}>
        {busy ? "Creating…" : "Create campaign"}
      </button>
    </form>
  );
}
