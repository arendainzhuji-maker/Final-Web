"use client";

import { useState } from "react";
import type { ContentItem } from "@/lib/content";

export function HeroShowcase({ items }: { items: ContentItem[] }) {
  const [message, setMessage] = useState("");
  const cards = items.filter((item) => item.kind === "showcase" && item.meta.slot === "hero");

  async function save(item: ContentItem, sortOrder: number) {
    const response = await fetch(`/api/admin/content/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "showcase",
        title: item.title,
        subtitle: item.subtitle,
        body: item.body,
        published: true,
        sortOrder,
        slot: "hero",
      }),
    });
    if (!response.ok) throw new Error("Could not update that postcard.");
  }

  async function onCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || file.size === 0) {
      setMessage("Choose an image of a printed piece.");
      return;
    }
    const response = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "showcase",
        title: String(data.get("title") || "Postcard"),
        subtitle: String(data.get("subtitle") || ""),
        published: true,
        sortOrder: cards.length,
        slot: "hero",
      }),
    });
    const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!response.ok || !body?.id) {
      setMessage(body?.error || "Could not add that postcard.");
      return;
    }
    const upload = new FormData();
    upload.set("file", file);
    const image = await fetch(`/api/admin/content/${body.id}`, { method: "POST", body: upload });
    if (!image.ok) {
      setMessage("The postcard was created, but the image did not upload.");
      return;
    }
    window.location.reload();
  }

  async function replace(id: string, file: File) {
    const upload = new FormData();
    upload.set("file", file);
    const image = await fetch(`/api/admin/content/${id}`, { method: "POST", body: upload });
    if (!image.ok) {
      setMessage("That image was not replaced.");
      return;
    }
    window.location.reload();
  }

  async function remove(id: string) {
    const response = await fetch(`/api/admin/content/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setMessage("Could not remove that postcard.");
      return;
    }
    window.location.reload();
  }

  async function move(index: number, direction: -1 | 1) {
    const next = [...cards];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    try {
      await Promise.all(next.map((item, order) => save(item, order)));
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not reorder the postcards.");
    }
  }

  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">Hero Showcase</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Upload the printed postcards, flyers, and door hangers that should float on the homepage. The site keeps each image at its original proportions. Up to five appear, in the order you set. Remove them all and the homepage returns to labeled sample layouts, which are not client work.
      </p>
      {message ? <p className="mt-4 text-sm text-red-700">{message}</p> : null}
      <form onSubmit={onCreate} className="mt-6 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2">
        <label className="text-sm">
          Name
          <input name="title" className="field mt-1" placeholder="Summer postcard" />
        </label>
        <label className="text-sm">
          Alt text
          <input name="subtitle" className="field mt-1" placeholder="Postcard for a west Edmonton mailing" />
        </label>
        <label className="text-sm sm:col-span-2">
          Image
          <input name="file" type="file" accept="image/png,image/jpeg,image/webp" required className="mt-1 block text-sm" />
        </label>
        <button className="btn w-fit" type="submit">
          Add to the hero
        </button>
      </form>
      <ul className="mt-8 space-y-3">
        {cards.map((item, index) => (
          <li key={item.id} className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4">
            {item.imagePath ? (
              <img src={`/api/media/${encodeURIComponent(item.imagePath)}`} alt="" className="h-24 w-auto rounded-md bg-[#f4f1ea] object-contain" />
            ) : (
              <p className="text-sm text-muted">No image yet</p>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium text-navy">{item.title}</p>
              <p className="text-sm text-muted">{item.subtitle || "No alt text"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-line" onClick={() => move(index, -1)} disabled={index === 0}>
                Earlier
              </button>
              <button type="button" className="btn-line" onClick={() => move(index, 1)} disabled={index === cards.length - 1}>
                Later
              </button>
              <label className="btn-line cursor-pointer">
                Replace
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void replace(item.id, file);
                  }}
                />
              </label>
              <button type="button" className="text-sm text-[#255b39]" onClick={() => remove(item.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
