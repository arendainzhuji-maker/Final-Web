"use client";

import { useState } from "react";

export function PasswordForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        current: form.get("current"),
        next: form.get("next"),
      }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);
    if (!response.ok) {
      setError(body?.error || "Could not update the password.");
      return;
    }
    setMessage("Password updated.");
    event.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-4 rounded-3xl border border-navy/10 bg-white p-5 shadow-card">
      <label className="block text-sm text-navy">
        Current password
        <input name="current" type="password" autoComplete="current-password" required className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={10} className="field mt-1.5" />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {message ? <p className="text-sm text-navy">{message}</p> : null}
      <button className="btn" disabled={busy}>
        {busy ? "Saving…" : "Update password"}
      </button>
    </form>
  );
}
