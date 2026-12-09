"use client";

import { useMemo, useState } from "react";
import { ImageUploadHint, ProportionWarning, useProportionCheck } from "@/components/admin/ImageUploadHint";
import type { ContentItem } from "@/lib/content";

export function TeamManager({ initial }: { initial: ContentItem[] }) {
  const [people, setPeople] = useState(initial);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const photoCheck = useProportionCheck("teamPhoto");

  const sorted = useMemo(() => [...people].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)), [people]);
  const editing = editingId ? people.find((person) => person.id === editingId) : null;

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const payload = {
      ...data,
      kind: "team",
      published: data.published === "on",
      sortOrder: Number(data.sortOrder || 0),
      id: editingId || undefined,
    };
    const response = await fetch(editingId ? `/api/admin/content/${editingId}` : "/api/admin/content", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await response.json().catch(() => null)) as { id?: string; error?: string; ok?: boolean } | null;
    if (!response.ok) {
      setBusy(false);
      setMessage(body?.error || "Could not save this team member.");
      return;
    }
    const id = editingId || body?.id;
    const file = (form.elements.namedItem("file") as HTMLInputElement | null)?.files?.[0];
    if (id && file) {
      const upload = new FormData();
      upload.set("file", file);
      const image = await fetch(`/api/admin/content/${id}`, { method: "POST", body: upload });
      if (!image.ok) {
        setBusy(false);
        setMessage("Saved the profile, but the photograph did not upload.");
        return;
      }
    }
    window.location.reload();
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this team member?")) return;
    setBusy(true);
    const response = await fetch(`/api/admin/content/${id}`, { method: "DELETE" });
    setBusy(false);
    if (!response.ok) {
      setMessage("Could not remove that team member.");
      return;
    }
    setPeople((current) => current.filter((person) => person.id !== id));
    if (editingId === id) setEditingId(null);
  }

  async function move(id: string, direction: -1 | 1) {
    const index = sorted.findIndex((person) => person.id === id);
    const swapWith = sorted[index + direction];
    if (!swapWith) return;
    setBusy(true);
    const updates = [
      { ...sorted[index], sortOrder: swapWith.sortOrder },
      { ...swapWith, sortOrder: sorted[index].sortOrder },
    ];
    for (const person of updates) {
      const response = await fetch(`/api/admin/content/${person.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "team",
          title: person.title,
          subtitle: person.subtitle,
          body: person.body,
          published: person.published,
          sortOrder: person.sortOrder,
          role: person.meta.role || "",
          social: person.meta.social || "",
          group: person.meta.group || "team",
        }),
      });
      if (!response.ok) {
        setBusy(false);
        setMessage("Could not reorder the team list.");
        return;
      }
    }
    window.location.reload();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-3">
        {sorted.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-navy/15 bg-white px-5 py-8 text-sm text-muted">
            No team profiles yet. Add a founder or team member on the right. Keep profiles unpublished until names and photographs are approved.
          </p>
        ) : (
          sorted.map((person, index) => (
            <article key={person.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
              {person.imagePath ? (
                <img src={`/api/media/${encodeURIComponent(person.imagePath)}`} alt="" className="h-20 w-20 rounded-2xl object-cover" />
              ) : (
                <div className="grid h-20 w-20 place-items-center rounded-2xl bg-[#e7eee4] text-xs text-ink/45">No photo</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-[0.12em] text-ink/45">
                  {person.meta.group === "founder" ? "Founder" : "Team"} · {person.published ? "Published" : "Draft"}
                </p>
                <h2 className="font-serif text-2xl text-navy">{person.title}</h2>
                <p className="text-sm text-[#255b39]">{person.meta.role || person.subtitle || "Role not set"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-quiet" disabled={busy || index === 0} onClick={() => void move(person.id, -1)}>
                  Up
                </button>
                <button type="button" className="btn-quiet" disabled={busy || index === sorted.length - 1} onClick={() => void move(person.id, 1)}>
                  Down
                </button>
                <button type="button" className="btn" onClick={() => setEditingId(person.id)}>
                  Edit
                </button>
                <button type="button" className="btn-quiet" disabled={busy} onClick={() => void remove(person.id)}>
                  Remove
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-5 shadow-card lg:sticky lg:top-20 lg:self-start">
        <h2 className="font-serif text-2xl text-navy">{editing ? "Edit team member" : "Add team member"}</h2>
        {message ? <p className="mt-2 text-sm text-red-700">{message}</p> : null}
        <form key={editing?.id || "new"} onSubmit={(event) => void save(event)} className="mt-4 grid gap-3">
          <label className="text-sm">
            Name
            <input name="title" required className="field mt-1" defaultValue={editing?.title || ""} />
          </label>
          <label className="text-sm">
            Job title
            <input name="role" className="field mt-1" defaultValue={editing?.meta.role || editing?.subtitle || ""} />
          </label>
          <label className="text-sm">
            Short introduction
            <textarea name="body" rows={4} className="field mt-1" defaultValue={editing?.body || ""} />
          </label>
          <label className="text-sm">
            Group
            <select name="group" className="field mt-1" defaultValue={editing?.meta.group || "team"}>
              <option value="founder">Founder</option>
              <option value="team">Team</option>
            </select>
          </label>
          <label className="text-sm">
            LinkedIn or professional link
            <input name="social" className="field mt-1" defaultValue={editing?.meta.social || ""} placeholder="https://" />
          </label>
          <label className="text-sm">
            Sort order
            <input name="sortOrder" type="number" className="field mt-1" defaultValue={editing?.sortOrder ?? sorted.length} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input name="published" type="checkbox" defaultChecked={editing?.published} />
            Publish on About page
          </label>
          <label className="text-sm">
            Profile photograph
            <ImageUploadHint kind="teamPhoto" />
            <ProportionWarning message={photoCheck.warning} />
            <input
              name="file"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="mt-1 block text-sm"
              onChange={(event) => void photoCheck.checkFile(event.target.files?.[0])}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Saving…" : editing ? "Save changes" : "Add team member"}
            </button>
            {editing ? (
              <button type="button" className="btn-quiet" onClick={() => setEditingId(null)}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>
    </div>
  );
}
