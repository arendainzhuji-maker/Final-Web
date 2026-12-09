"use client";

import { useState } from "react";
import type { ContentItem } from "@/lib/content";
import { defaultPrintingProducts, DESIGN_AD_SLOTS, HERO_PIECE_SLOTS, PRODUCT_IMAGE_HINT } from "@/lib/printing-products";

export function PrintingAssets({ items }: { items: ContentItem[] }) {
  const [message, setMessage] = useState("");
  const products = items.filter(
    (item) => item.kind === "showcase" && (item.meta.slot === "printing" || item.meta.slot === "printing-product"),
  );

  async function create(slot: string, form: HTMLFormElement, defaults?: { title?: string; subtitle?: string; body?: string }) {
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || file.size === 0) {
      setMessage("Choose an image to upload.");
      return;
    }
    const response = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "showcase",
        title: String(data.get("title") || defaults?.title || "Print piece"),
        subtitle: String(data.get("subtitle") || defaults?.subtitle || ""),
        body: String(data.get("body") || defaults?.body || ""),
        published: true,
        sortOrder: Number(data.get("sortOrder") || 0),
        slot,
      }),
    });
    const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!response.ok || !body?.id) {
      setMessage(body?.error || "Could not save that item.");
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
        subtitle: `${label} artwork for the Printing & Design hero`,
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
      <h1 className="font-serif text-4xl text-navy">Printing &amp; Design Images</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Manage the floating hero pieces, product photographs (recommended {PRODUCT_IMAGE_HINT}), and advertisement designs
        for the No Design section. Artwork keeps its proportions on the public page.
      </p>
      {message ? <p className="mt-4 text-sm text-red-700">{message}</p> : null}

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-navy">Hero showcase pieces</h2>
        <p className="mt-1 text-sm text-muted">
          Replace the artwork on each floating piece. Leave a piece empty to keep the branded sample layout for that shape.
        </p>
        <ul className="mt-6 space-y-3">
          {HERO_PIECE_SLOTS.map((piece) => {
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
                  <div className="flex h-24 w-20 items-center justify-center rounded-md bg-[#f4f1ea] text-xs text-muted">
                    Sample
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
        <h2 className="font-serif text-2xl text-navy">Product photographs</h2>
        <p className="mt-1 text-sm text-muted">
          Use {PRODUCT_IMAGE_HINT}. Match the product name so the photo lands on the right card. Add Brochures or another
          product with a new title when you are ready.
        </p>
        <form
          className="mt-4 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            void create("printing-product", event.currentTarget);
          }}
        >
          <label className="text-sm">
            Product name
            <input name="title" required className="field mt-1" placeholder="Flyers" list="printing-product-names" />
            <datalist id="printing-product-names">
              {defaultPrintingProducts.map((item) => (
                <option key={item.name} value={item.name} />
              ))}
            </datalist>
          </label>
          <label className="text-sm">
            Quote form value
            <input name="subtitle" className="field mt-1" placeholder="Optional — defaults to the product name" />
          </label>
          <label className="text-sm sm:col-span-2">
            Short description
            <input name="body" className="field mt-1" placeholder="Optional override for the card copy" />
          </label>
          <label className="text-sm sm:col-span-2">
            Image ({PRODUCT_IMAGE_HINT})
            <input name="file" type="file" accept="image/png,image/jpeg,image/webp" required className="mt-1 block text-sm" />
          </label>
          <button className="btn w-fit" type="submit">
            Add product photo
          </button>
        </form>
        <AssetList items={products} onReplace={replace} onRemove={remove} />
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl text-navy">No Design? No Problem. advertisements</h2>
        <p className="mt-1 text-sm text-muted">
          Replace each floating advertisement independently. Positions, proportions and motion stay the same. Uploaded
          artwork is shown in full without cropping or stretching. Remove a slot to restore the sample design for that
          position.
        </p>
        <ul className="mt-6 space-y-3">
          {DESIGN_AD_SLOTS.map((piece) => {
            const existing = items.find((item) => item.kind === "showcase" && item.meta.slot === piece.slot);
            return (
              <li key={piece.slot} className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4">
                {existing?.imagePath ? (
                  <img
                    src={`/api/media/${encodeURIComponent(existing.imagePath)}`}
                    alt=""
                    className="h-28 w-auto rounded-md bg-[#f4f1ea] object-contain"
                  />
                ) : (
                  <div className="flex h-28 w-20 items-center justify-center rounded-md bg-[#f4f1ea] text-xs text-muted">
                    Sample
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
    </main>
  );
}

function AssetList({
  items,
  onReplace,
  onRemove,
}: {
  items: ContentItem[];
  onReplace: (id: string, file: File) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}) {
  if (items.length === 0) {
    return <p className="mt-4 text-sm text-muted">Nothing uploaded yet.</p>;
  }
  return (
    <ul className="mt-6 space-y-3">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4">
          {item.imagePath ? (
            <img src={`/api/media/${encodeURIComponent(item.imagePath)}`} alt="" className="h-24 w-auto rounded-md bg-[#f4f1ea] object-contain" />
          ) : (
            <p className="text-sm text-muted">No image</p>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium text-navy">{item.title}</p>
            <p className="text-sm text-muted">{item.subtitle || item.body || "No caption"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="btn-line cursor-pointer">
              Replace
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void onReplace(item.id, file);
                }}
              />
            </label>
            <button type="button" className="text-sm text-[#255b39]" onClick={() => void onRemove(item.id)}>
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
