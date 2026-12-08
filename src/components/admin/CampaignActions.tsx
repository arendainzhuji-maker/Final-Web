"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CampaignActions({ id }: { id: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function duplicate() {
    setBusy(true);
    setError("");
    const response = await fetch(`/api/admin/campaigns/${id}/duplicate`, { method: "POST" });
    const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    setBusy(false);
    if (!response.ok || !body?.id) {
      setError(body?.error || "Could not duplicate the campaign.");
      return;
    }
    router.push(`/admin/campaigns/${body.id}`);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button type="button" className="btn-quiet" onClick={duplicate} disabled={busy}>
        {busy ? "Duplicating…" : "Duplicate"}
      </button>
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
