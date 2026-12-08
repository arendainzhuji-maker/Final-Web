"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CommunityRecord } from "@/lib/types";

export function CommunitiesManager({ communities }: { communities: CommunityRecord[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      slug: form.get("slug"),
      city: form.get("city"),
      summary: form.get("summary") || "",
      neighbourhoods: form.get("neighbourhoods") || "",
      active: form.get("active") === "on",
    };
    const response = await fetch(id ? `/api/admin/communities/${id}` : "/api/admin/communities", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setError(body?.error || "Could not save that community.");
      return;
    }
    router.refresh();
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`Remove ${name} from the community list? Published campaigns stay online.`)) return;
    setError("");
    const response = await fetch(`/api/admin/communities/${id}`, { method: "DELETE" });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setError(body?.error || "Could not remove that community.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        {communities.map((community) => (
          <form key={community.id} onSubmit={(event) => save(event, community.id)} className="space-y-3 rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
            <p className="text-xs uppercase tracking-[0.12em] text-ink/45">{community.active ? "Visible" : "Hidden"}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm text-navy">
                Name
                <input name="name" required defaultValue={community.name} className="field mt-1.5" />
              </label>
              <label className="text-sm text-navy">
                URL slug
                <input name="slug" required defaultValue={community.slug} className="field mt-1.5" />
              </label>
              <label className="text-sm text-navy">
                City
                <input name="city" required defaultValue={community.city} className="field mt-1.5" />
              </label>
              <label className="text-sm text-navy">
                Neighbourhoods
                <input name="neighbourhoods" defaultValue={community.neighbourhoods} className="field mt-1.5" />
              </label>
              <label className="text-sm text-navy sm:col-span-2">
                Summary
                <textarea name="summary" defaultValue={community.summary} rows={2} className="field mt-1.5" />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm text-navy">
              <input name="active" type="checkbox" defaultChecked={community.active} className="h-4 w-4" />
              Show in the public community list
            </label>
            <div className="flex gap-2">
              <button className="btn" type="submit">
                Save
              </button>
              <button className="btn-quiet" type="button" onClick={() => remove(community.id, community.name)}>
                Remove
              </button>
            </div>
          </form>
        ))}
      </div>
      <form onSubmit={(event) => save(event)} className="h-fit space-y-3 rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
        <h2 className="font-serif text-2xl text-navy">Add a community</h2>
        <label className="block text-sm text-navy">
          Name
          <input name="name" required className="field mt-1.5" />
        </label>
        <label className="block text-sm text-navy">
          URL slug
          <input name="slug" required placeholder="sherwood-park" className="field mt-1.5" />
        </label>
        <label className="block text-sm text-navy">
          City
          <input name="city" required className="field mt-1.5" />
        </label>
        <label className="block text-sm text-navy">
          Neighbourhoods
          <input name="neighbourhoods" className="field mt-1.5" />
        </label>
        <label className="block text-sm text-navy">
          Summary
          <textarea name="summary" rows={3} className="field mt-1.5" />
        </label>
        <label className="flex items-center gap-2 text-sm text-navy">
          <input name="active" type="checkbox" defaultChecked className="h-4 w-4" />
          Show publicly
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn" type="submit">
          Add community
        </button>
      </form>
    </div>
  );
}
