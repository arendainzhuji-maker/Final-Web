"use client";

import { useState } from "react";
import type { ContentItem, ContentKind } from "@/lib/content";

const kinds: ContentKind[] = ["price", "project", "showcase", "team", "trust"];

export function Studio({ items }: { items: ContentItem[] }) {
  const [kind, setKind] = useState<ContentKind>("price");
  const [message, setMessage] = useState("");
  const visible = items.filter((item) => item.kind === kind);

  async function onCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, kind, published: data.published === "on", sortOrder: Number(data.sortOrder || 0) }),
    });
    const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
    if (!response.ok || !body?.id) {
      setMessage(body?.error || "Could not save that item.");
      return;
    }

    const uploads: Array<{ input: string; role: string }> = [
      { input: "file", role: "front" },
      { input: "backFile", role: "back" },
      { input: "photoFile", role: "photo" },
    ];
    for (const upload of uploads) {
      const file = (form.elements.namedItem(upload.input) as HTMLInputElement | null)?.files?.[0];
      if (!file) continue;
      const payload = new FormData();
      payload.set("file", file);
      payload.set("role", upload.role);
      const image = await fetch(`/api/admin/content/${body.id}`, { method: "POST", body: payload });
      if (!image.ok) {
        setMessage("The item was saved. One of the images was not.");
        return;
      }
    }
    window.location.reload();
  }

  async function uploadFor(id: string, role: "front" | "back" | "photo", file: File) {
    const payload = new FormData();
    payload.set("file", file);
    payload.set("role", role);
    const image = await fetch(`/api/admin/content/${id}`, { method: "POST", body: payload });
    if (!image.ok) {
      setMessage("That image was not uploaded.");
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
      <h1 className="font-serif text-4xl text-navy">Studio</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Publish prices, projects, showcase images, team profiles, and trust notes. Unpublished items stay off the public
        site. Leave a price blank if you do not want a number shown.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {kinds.map((item) => (
          <button key={item} type="button" className={item === kind ? "btn" : "btn-line"} onClick={() => setKind(item)}>
            {item}
          </button>
        ))}
      </div>
      {message ? <p className="mt-4 text-sm text-red-700">{message}</p> : null}
      <form onSubmit={onCreate} className="mt-6 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2">
        <label className="text-sm">
          Title
          <input name="title" required className="field mt-1" />
        </label>
        <label className="text-sm">
          Subtitle
          <input name="subtitle" className="field mt-1" />
        </label>
        <label className="text-sm sm:col-span-2">
          Body
          <textarea name="body" rows={3} className="field mt-1" />
        </label>
        <label className="text-sm">
          Sort order
          <input name="sortOrder" type="number" defaultValue={0} className="field mt-1" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input name="published" type="checkbox" /> Publish publicly
        </label>
        {kind === "price" ? (
          <>
            <label className="text-sm">
              Service
              <select name="service" className="field mt-1" defaultValue="direct-mail">
                <option value="direct-mail">Direct mail</option>
                <option value="printing">Printing</option>
                <option value="delivery">Delivery</option>
                <option value="community">Community projects</option>
                <option value="">Any page</option>
              </select>
            </label>
            <label className="text-sm">
              Amount
              <input name="amount" className="field mt-1" placeholder="Only if you want it public" />
            </label>
            <label className="text-sm sm:col-span-2">
              Inclusions
              <input name="inclusions" className="field mt-1" />
            </label>
          </>
        ) : null}
        {kind === "project" ? (
          <>
            <label className="text-sm">
              City and neighbourhoods
              <input name="community" className="field mt-1" placeholder="St. Albert · Erin Ridge" />
            </label>
            <label className="text-sm">
              Campaign date
              <input name="date" className="field mt-1" placeholder="December 2026" />
            </label>
            <label className="text-sm">
              Household quantity
              <input name="quantity" className="field mt-1" placeholder="Only if confirmed" />
            </label>
            <label className="text-sm">
              Participating businesses
              <input name="businesses" className="field mt-1" placeholder="e.g. 6 participating businesses" />
            </label>
            <label className="text-sm">
              Delivery method
              <input name="deliveryMethod" className="field mt-1" placeholder="Neighbourhood Mail / Door-to-door" />
            </label>
            <label className="text-sm">
              Campaign status
              <select name="campaignStatus" className="field mt-1" defaultValue="In Progress">
                <option value="Upcoming">Upcoming</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>
            <label className="text-sm">
              Quantity kind
              <select name="quantityKind" className="field mt-1" defaultValue="planned">
                <option value="planned">Planned</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <label className="text-sm">
              Digital edition link
              <input name="editionLink" className="field mt-1" placeholder="/local/st-albert/december-2026" />
            </label>
            <label className="text-sm">
              Linked campaign slug
              <input name="editionSlug" className="field mt-1" placeholder="calgary-edition-01" />
            </label>
            <label className="text-sm sm:col-span-2">
              Front postcard artwork
              <input name="file" type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block text-sm" />
            </label>
            <label className="text-sm sm:col-span-2">
              Back postcard artwork
              <input name="backFile" type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block text-sm" />
            </label>
            <label className="text-sm sm:col-span-2">
              Additional campaign photograph
              <input name="photoFile" type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block text-sm" />
            </label>
          </>
        ) : null}
        {kind === "showcase" ? (
          <label className="text-sm">
            Slot
            <select name="slot" className="field mt-1" defaultValue="hero">
              <option value="hero">Homepage hero</option>
              <option value="direct-mail">Direct mail</option>
              <option value="printing-hero-flyer">Printing hero · flyer</option>
              <option value="printing-hero-postcard">Printing hero · postcard</option>
              <option value="printing-hero-hanger">Printing hero · door hanger</option>
              <option value="printing-hero-card">Printing hero · business card</option>
              <option value="printing-product">Printing product photo</option>
              <option value="printing-design-left">Printing design · left ad</option>
              <option value="printing-design-right">Printing design · right ad</option>
              <option value="printing-design-front">Printing design · front ad</option>
              <option value="printing-design">Printing design (legacy)</option>
              <option value="printing">Printing (legacy product)</option>
              <option value="printing-hero">Printing hero (legacy)</option>
              <option value="delivery">Delivery</option>
              <option value="community">Community projects</option>
            </select>
          </label>
        ) : null}
        {kind === "team" ? (
          <>
            <label className="text-sm">
              Role
              <input name="role" className="field mt-1" />
            </label>
            <label className="text-sm">
              Group
              <select name="group" className="field mt-1" defaultValue="team">
                <option value="founder">Founder</option>
                <option value="team">Team</option>
              </select>
            </label>
            <label className="text-sm sm:col-span-2">
              Social link
              <input name="social" className="field mt-1" />
            </label>
          </>
        ) : null}
        {kind === "trust" ? (
          <label className="text-sm">
            Type
            <select name="trustKind" className="field mt-1" defaultValue="testimonial">
              <option value="logo">Logo</option>
              <option value="photo">Photo</option>
              <option value="testimonial">Testimonial</option>
              <option value="achievement">Achievement</option>
            </select>
          </label>
        ) : null}
        {kind !== "project" ? (
          <label className="text-sm sm:col-span-2">
            Image
            <input name="file" type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block text-sm" />
          </label>
        ) : null}
        <button className="btn w-fit" type="submit">
          Save
        </button>
      </form>

      <ul className="mt-8 space-y-3">
        {visible.map((item) => (
          <li key={item.id} className="rounded-3xl bg-white p-5 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-navy">{item.title}</p>
                <p className="mt-1 text-muted">
                  {item.published ? "Published" : "Hidden"}
                  {item.meta.campaignStatus ? ` · ${item.meta.campaignStatus}` : ""}
                  {item.meta.community ? ` · ${item.meta.community}` : ""}
                </p>
                {kind === "project" ? (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {item.imagePath ? (
                      <img src={`/api/media/${encodeURIComponent(item.imagePath)}`} alt="" className="h-20 w-auto rounded-md bg-[#f4f1ea] object-contain" />
                    ) : null}
                    {item.meta.backImage ? (
                      <img src={`/api/media/${encodeURIComponent(item.meta.backImage)}`} alt="" className="h-20 w-auto rounded-md bg-[#f4f1ea] object-contain" />
                    ) : null}
                  </div>
                ) : item.imagePath ? (
                  <img src={`/api/media/${encodeURIComponent(item.imagePath)}`} alt="" className="mt-3 h-16 w-auto rounded-md object-contain" />
                ) : null}
              </div>
              <button type="button" className="text-[#255b39]" onClick={() => remove(item.id)}>
                Remove
              </button>
            </div>
            {kind === "project" ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <label className="btn-line cursor-pointer">
                  {item.imagePath ? "Replace front" : "Upload front"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadFor(item.id, "front", file);
                    }}
                  />
                </label>
                <label className="btn-line cursor-pointer">
                  {item.meta.backImage ? "Replace back" : "Upload back"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadFor(item.id, "back", file);
                    }}
                  />
                </label>
                <label className="btn-line cursor-pointer">
                  Add photograph
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadFor(item.id, "photo", file);
                    }}
                  />
                </label>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </main>
  );
}
