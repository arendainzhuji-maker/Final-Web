"use client";

import { useState } from "react";
import type { ContentItem } from "@/lib/content";
import { DELIVERY_IMAGE_HINT, DELIVERY_OPTION_SLOTS, DELIVERY_TRANSPARENCY_SLOT } from "@/lib/delivery-assets";

export function DeliveryAssets({ items }: { items: ContentItem[] }) {
  const [message, setMessage] = useState("");

  async function upsertPiece(slot: string, label: string, existing: ContentItem | undefined, file: File) {
    if (existing) {
      await replace(existing.id, file);
      return;
    }
    const response = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "showcase",
        title: label,
        subtitle: `${label} for the Delivery page`,
        published: true,
        sortOrder: 0,
        slot,
      }),
    });
    const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!response.ok || !body?.id) {
      setMessage(body?.error || `Could not save the ${label.toLowerCase()}.`);
      return;
    }
    const upload = new FormData();
    upload.set("file", file);
    const image = await fetch(`/api/admin/content/${body.id}`, { method: "POST", body: upload });
    if (!image.ok) {
      setMessage("Saved, but the image did not upload.");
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
      setMessage("Could not remove that item.");
      return;
    }
    window.location.reload();
  }

  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">Delivery Images</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Upload photographs for the two delivery option cards and an optional transparency image (GPS route report or
        delivery photo). Recommended {DELIVERY_IMAGE_HINT}. Leave a slot empty to keep the public layout balanced without
        a blank image frame.
      </p>
      {message ? <p className="mt-4 text-sm text-red-700">{message}</p> : null}

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-navy">Service card photographs</h2>
        <ul className="mt-6 space-y-3">
          {DELIVERY_OPTION_SLOTS.map((piece) => {
            const existing = items.find((item) => item.kind === "showcase" && item.meta.slot === piece.slot);
            return (
              <li key={piece.slot} className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4">
                {existing?.imagePath ? (
                  <img
                    src={`/api/media/${encodeURIComponent(existing.imagePath)}`}
                    alt=""
                    className="h-24 w-auto rounded-md bg-[#f4f1ea] object-contain"
                  />
                ) : (
                  <div className="flex h-24 w-36 items-center justify-center rounded-md bg-[#f4f1ea] text-xs text-muted">
                    No photo
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-navy">{piece.label}</p>
                  <p className="text-sm text-muted">{piece.hint}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="btn-line cursor-pointer">
                    {existing?.imagePath ? "Replace" : "Upload"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void upsertPiece(piece.slot, piece.label, existing, file);
                      }}
                    />
                  </label>
                  {existing ? (
                    <button type="button" className="text-sm text-[#255b39]" onClick={() => void remove(existing.id)}>
                      Remove
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl text-navy">Transparency section</h2>
        <p className="mt-1 text-sm text-muted">{DELIVERY_TRANSPARENCY_SLOT.hint}</p>
        <ul className="mt-6 space-y-3">
          {(() => {
            const piece = DELIVERY_TRANSPARENCY_SLOT;
            const existing = items.find((item) => item.kind === "showcase" && item.meta.slot === piece.slot);
            return (
              <li className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4">
                {existing?.imagePath ? (
                  <img
                    src={`/api/media/${encodeURIComponent(existing.imagePath)}`}
                    alt=""
                    className="h-24 w-auto rounded-md bg-[#f4f1ea] object-contain"
                  />
                ) : (
                  <div className="flex h-24 w-36 items-center justify-center rounded-md bg-[#f4f1ea] text-xs text-muted">
                    Optional
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-navy">{piece.label}</p>
                  <p className="text-sm text-muted">Shown only when an image is uploaded.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="btn-line cursor-pointer">
                    {existing?.imagePath ? "Replace" : "Upload"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void upsertPiece(piece.slot, piece.label, existing, file);
                      }}
                    />
                  </label>
                  {existing ? (
                    <button type="button" className="text-sm text-[#255b39]" onClick={() => void remove(existing.id)}>
                      Remove
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })()}
        </ul>
      </section>

    </main>
  );
}
