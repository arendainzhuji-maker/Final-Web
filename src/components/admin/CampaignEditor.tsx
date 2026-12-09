"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUploadHint, ProportionWarning, useProportionCheck } from "@/components/admin/ImageUploadHint";
import { editionHref } from "@/lib/communities";
import { CATEGORIES, POSITIONS } from "@/lib/config";
import { campaignStatusLabel } from "@/lib/format";
import { HERO_STYLES, PROFILE_CTAS } from "@/lib/profile-appearance";
import type { EditorCampaign, EditorPlacement } from "@/lib/types";

type EditorState = { campaign: EditorCampaign; placements: EditorPlacement[] };

function toSlots(placements: EditorPlacement[]) {
  const slots: (EditorPlacement | null)[] = Array.from({ length: POSITIONS }, () => null);
  for (const placement of placements) {
    if (placement.position >= 1 && placement.position <= POSITIONS) slots[placement.position - 1] = placement;
  }
  return slots;
}

export function CampaignEditor({ initial }: { initial: EditorState }) {
  const router = useRouter();
  const [campaign, setCampaign] = useState(initial.campaign);
  const [slots, setSlots] = useState(() => toSlots(initial.placements));
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  const unpublished = campaign.dirty || slots.some((slot) => slot?.dirty);
  const publicUrl = editionHref(campaign.slug, campaign.neighbourhood);
  const postcardUrl = `${publicUrl}?src=qr`;

  useEffect(() => {
    let cancel = false;
    const url = `${window.location.origin}${postcardUrl}`;
    void import("qrcode").then((QR) =>
      QR.toDataURL(url, { margin: 1, width: 280, color: { dark: "#1f5e3b", light: "#ffffff" } }).then((value) => {
        if (!cancel) setQr(value);
      }),
    );
    return () => {
      cancel = true;
    };
  }, [postcardUrl]);

  function apply(next: EditorState) {
    setCampaign(next.campaign);
    setSlots(toSlots(next.placements));
  }

  async function send(url: string, init: RequestInit) {
    setBusy(true);
    setError("");
    const response = await fetch(url, { ...init, headers: { Accept: "application/json", ...(init.headers || {}) } });
    const body = (await response.json().catch(() => null)) as (EditorState & { error?: string; disabled?: number }) | null;
    setBusy(false);
    if (!response.ok || !body?.campaign) {
      setError(body?.error || "That change could not be saved.");
      return null;
    }
    apply(body);
    router.refresh();
    return body;
  }

  async function upload(index: number, file: File) {
    const data = new FormData();
    data.set("campaignId", campaign.id);
    data.set("position", String(index + 1));
    const existing = slots[index];
    if (existing) data.set("placementId", existing.id);
    data.set("file", file);
    const saved = await send("/api/admin/upload", { method: "POST", body: data });
    if (saved) {
      setSelected(index);
      setMessage("Image saved. Add the business name and destination, then save the draft.");
    }
  }

  async function reorder(next: (EditorPlacement | null)[]) {
    const previous = slots;
    setSlots(next);
    const saved = await send("/api/admin/placements/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ campaignId: campaign.id, slots: next.map((slot) => slot?.id ?? null) }),
    });
    if (!saved) setSlots(previous);
    else setMessage("Order saved as a draft.");
  }

  async function saveDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const saved = await send(`/api/admin/campaigns/${campaign.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    if (saved) setMessage("Edition details saved as a draft.");
  }

  async function publish() {
    const saved = await send(`/api/admin/campaigns/${campaign.id}/publish`, { method: "POST" });
    if (saved) setMessage("Published. The live page now uses these advertisements.");
  }

  async function archive() {
    const saved = await send(`/api/admin/campaigns/${campaign.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "archive" }),
    });
    if (saved) setMessage("Archived. The public link still works.");
  }

  async function removeCampaign() {
    if (!window.confirm("Delete this draft campaign and its advertisements?")) return;
    setBusy(true);
    const response = await fetch(`/api/admin/campaigns/${campaign.id}`, { method: "DELETE" });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);
    if (!response.ok) {
      setError(body?.error || "Could not delete the campaign.");
      return;
    }
    router.push("/admin/campaigns");
    router.refresh();
  }

  async function disableExpired() {
    const saved = await send(`/api/admin/campaigns/${campaign.id}/expire`, { method: "POST" });
    if (saved) setMessage(saved.disabled ? `Disabled ${saved.disabled} expired advertisement${saved.disabled === 1 ? "" : "s"} on the live page.` : "No expired advertisements to disable.");
  }

  async function uploadCover(file: File) {
    setBusy(true);
    setError("");
    const data = new FormData();
    data.set("campaignId", campaign.id);
    data.set("file", file);
    const response = await fetch("/api/admin/cover", { method: "POST", body: data });
    const body = (await response.json().catch(() => null)) as (EditorState & { error?: string }) | null;
    setBusy(false);
    if (!response.ok || !body?.campaign) {
      setError(body?.error || "Could not save the cover.");
      return;
    }
    setCampaign(body.campaign);
    setMessage("Cover saved in the draft. Publish before it appears on the public edition.");
  }

  async function uploadPostcardArt(side: "front" | "back", file: File) {
    setBusy(true);
    setError("");
    const data = new FormData();
    data.set("campaignId", campaign.id);
    data.set("side", side);
    data.set("file", file);
    const response = await fetch("/api/admin/postcard-art", { method: "POST", body: data });
    const body = (await response.json().catch(() => null)) as (EditorState & { error?: string }) | null;
    setBusy(false);
    if (!response.ok || !body?.campaign) {
      setError(body?.error || "Could not save the postcard artwork.");
      return;
    }
    setCampaign(body.campaign);
    setMessage(`${side === "front" ? "Front" : "Back"} postcard artwork saved in the draft. Publish before residents see it.`);
  }

  async function copyUrl() {
    await navigator.clipboard.writeText(`${window.location.origin}${postcardUrl}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  const current = selected === null ? null : slots[selected];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink/45">{campaignStatusLabel(campaign.status)}</p>
          <h1 className="mt-1 font-serif text-3xl text-navy md:text-4xl">{campaign.name}</h1>
          <p className="mt-2 text-sm text-ink/60">
            {unpublished ? "You have unpublished changes." : "The live page matches this draft."}{" "}
            <a className="text-blue hover:underline" href={`${publicUrl}${campaign.status === "draft" ? "?preview=1" : ""}`} target="_blank" rel="noreferrer">
              {campaign.status === "draft" ? "Preview" : "Open live page"}
            </a>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a className="btn-quiet" href={`/admin/preview?campaign=${campaign.id}`}>
            Design preview
          </a>
          <a className="btn-quiet" href={`${publicUrl}?preview=1`} target="_blank" rel="noreferrer">
            Preview
          </a>
          <a className="btn-quiet" href={`${publicUrl}?preview=1`} target="_blank" rel="noreferrer" title="Open the live guide preview">
            Open guide
          </a>
          <button type="button" className="btn-quiet" onClick={copyUrl}>
            {copied ? "Copied" : "Copy URL"}
          </button>
          <button type="button" className="btn" onClick={publish} disabled={busy}>
            {busy ? "Working…" : "Publish changes"}
          </button>
        </div>
      </div>
      {message ? <p className="rounded-2xl bg-white px-4 py-3 text-sm text-navy">{message}</p> : null}
      {error ? <p className="rounded-2xl bg-white px-4 py-3 text-sm text-red-700">{error}</p> : null}

      <details className="rounded-3xl border border-navy/10 bg-white p-5 shadow-card">
        <summary className="cursor-pointer text-sm font-medium text-navy">Edition details, dates, and QR code</summary>
        <form onSubmit={saveDetails} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Campaign name" name="name" defaultValue={campaign.name} />
          <Field label="URL slug" name="slug" defaultValue={campaign.slug} readOnly={campaign.status !== "draft"} />
          <Field label="Neighbourhood" name="neighbourhood" defaultValue={campaign.neighbourhood} />
          <Field label="City" name="city" defaultValue={campaign.city} />
          <Field label="Planned household coverage" name="distributionQty" defaultValue={campaign.distributionQty} />
          <label className="block text-sm text-navy sm:col-span-2">
            Availability status
            <input name="industries" defaultValue={campaign.industries} className="field mt-1.5" placeholder="Accepting Businesses" />
            <span className="mt-1 block text-xs leading-relaxed text-muted">
              Shown on “Find an Opportunity” cards when this campaign is listed as upcoming (for example: Accepting Businesses).
            </span>
          </label>
          <Field label="Participation fee" name="participationFee" defaultValue={campaign.participationFee} />
          <label className="flex items-center gap-2 text-sm text-navy sm:col-span-2">
            <input name="showUpcoming" type="checkbox" defaultChecked={campaign.showUpcoming} className="h-4 w-4" />
            List on Find an Opportunity (community projects page)
          </label>
          <p className="text-xs leading-relaxed text-muted sm:col-span-2">Leave the fee blank to hide a price. Only list a fee you want households and businesses to see.</p>
          <Field label="Eyebrow" name="eyebrow" defaultValue={campaign.eyebrow} className="sm:col-span-2" />
          <Field label="Headline" name="headline" defaultValue={campaign.headline} className="sm:col-span-2" />
          <label className="block text-sm text-navy sm:col-span-2">
            Alternate headline <span className="text-ink/40">(optional)</span>
            <input name="headlineB" defaultValue={campaign.headlineB} className="field mt-1.5" />
            <span className="mt-1 block text-xs leading-relaxed text-muted">
              When this is published, half of visitors see each headline. Performance lists both counts and does not pick a winner.
            </span>
          </label>
          <label className="block text-sm text-navy sm:col-span-2">
            Supporting text
            <textarea name="summary" required defaultValue={campaign.summary} className="field mt-1.5" rows={3} />
          </label>
          <Field label="Communities / neighbourhoods" name="communities" defaultValue={campaign.communities} className="sm:col-span-2" />
          <Field label="Estimated distribution start" name="startsOn" type="date" defaultValue={campaign.startsOn} />
          <Field label="Estimated distribution end" name="endsOn" type="date" defaultValue={campaign.endsOn} />
          <div className="sm:col-span-2">
            <button className="btn" disabled={busy}>
              Save draft
            </button>
          </div>
        </form>
        <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-navy/10 pt-5">
          {qr ? <img src={qr} alt="" width={140} height={140} className="h-[140px] w-[140px] rounded-xl border border-navy/10" /> : null}
          <div className="text-sm text-ink/70">
            <p className="font-medium text-navy">Postcard QR destination</p>
            <p className="mt-1 break-all">{postcardUrl}</p>
            <p className="mt-2 max-w-sm">Print this address. The src=qr part marks those visits in Performance. Older /offers and community addresses still open this edition after it is archived.</p>
            {qr ? (
              <a className="mt-3 inline-block text-blue" href={qr} download={`${campaign.slug}-qr.png`}>
                Download QR code
              </a>
            ) : null}
          </div>
        </div>
        <div className="mt-5">
          <p className="text-sm font-medium text-navy">Campaign cover</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">Optional edition cover for the community selection page. Publish before it appears publicly.</p>
          {campaign.coverPath ? (
            <img
              src={`/api/media/${encodeURIComponent(campaign.coverPath)}`}
              alt=""
              width={campaign.coverWidth || undefined}
              height={campaign.coverHeight || undefined}
              className="mt-3 block h-auto max-h-48 w-auto rounded-xl"
            />
          ) : null}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
            className="mt-3 block w-full text-xs"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadCover(file);
            }}
          />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-navy">Front postcard artwork</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Upload the full physical front. Shown in the community projects portfolio after publish. Clickable regions use the default 2×3 grid unless you save custom hotspots.
            </p>
            {campaign.frontArtPath ? (
              <img src={`/api/media/${encodeURIComponent(campaign.frontArtPath)}`} alt="" className="mt-3 block h-auto max-h-40 w-auto rounded-xl" />
            ) : null}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
              className="mt-3 block w-full text-xs"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadPostcardArt("front", file);
              }}
            />
          </div>
          <div>
            <p className="text-sm font-medium text-navy">Back postcard artwork</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Upload the full physical back for the overlapping portfolio composition. Without artwork, the resident page builds a 2×3 grid from individual advertisements.
            </p>
            {campaign.backArtPath ? (
              <img src={`/api/media/${encodeURIComponent(campaign.backArtPath)}`} alt="" className="mt-3 block h-auto max-h-40 w-auto rounded-xl" />
            ) : null}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
              className="mt-3 block w-full text-xs"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadPostcardArt("back", file);
              }}
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-quiet" onClick={disableExpired} disabled={busy}>
            Disable expired
          </button>
          {campaign.status === "published" ? (
            <button type="button" className="btn-quiet" onClick={archive} disabled={busy}>
              Archive edition
            </button>
          ) : null}
          {campaign.status === "draft" ? (
            <button type="button" className="btn-quiet" onClick={removeCampaign} disabled={busy}>
              Delete draft
            </button>
          ) : null}
        </div>
      </details>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-8">
          <SlotGroup
            title="Postcard front"
            start={0}
            slots={slots}
            selected={selected}
            onSelect={setSelected}
            onUpload={upload}
            onReorder={reorder}
          />
          <SlotGroup
            title="Postcard back"
            start={POSITIONS / 2}
            slots={slots}
            selected={selected}
            onSelect={setSelected}
            onUpload={upload}
            onReorder={reorder}
          />
        </div>
        <div className="lg:sticky lg:top-20 lg:self-start">
          {selected === null ? (
            <p className="rounded-3xl border border-dashed border-navy/15 bg-white px-5 py-8 text-sm text-ink/60">
              Select a position, or drop an advertisement image onto it.
            </p>
          ) : (
            <PlacementForm
              key={`slot-${selected}`}
              campaignId={campaign.id}
              position={selected + 1}
              placement={current}
              busy={busy}
              onUpload={(file) => upload(selected, file)}
              onSaved={(next, note, nextPosition) => {
                apply(next);
                setSelected(nextPosition ? nextPosition - 1 : null);
                setMessage(note);
              }}
              onError={setError}
              onBusy={setBusy}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  className = "",
  readOnly = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  className?: string;
  readOnly?: boolean;
}) {
  return (
    <label className={`block text-sm text-navy ${className}`}>
      {label}
      <input
        name={name}
        type={type}
        required={type !== "date"}
        defaultValue={defaultValue}
        readOnly={readOnly}
        className="field mt-1.5 read-only:bg-cream"
      />
    </label>
  );
}

function SlotGroup({
  title,
  start,
  slots,
  selected,
  onSelect,
  onUpload,
  onReorder,
}: {
  title: string;
  start: number;
  slots: (EditorPlacement | null)[];
  selected: number | null;
  onSelect: (index: number) => void;
  onUpload: (index: number, file: File) => void;
  onReorder: (next: (EditorPlacement | null)[]) => void;
}) {
  const perSide = POSITIONS / 2;
  const indexes = useMemo(
    () => Array.from({ length: perSide }, (_, offset) => start + offset),
    [start, perSide],
  );
  const [over, setOver] = useState<number | null>(null);

  return (
    <section>
      <h2 className="text-sm font-medium text-navy">{title}</h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {indexes.map((index) => {
          const slot = slots[index];
          return (
            <div
              key={index}
              draggable={Boolean(slot)}
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", String(index));
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setOver(index);
              }}
              onDragLeave={() => setOver((value) => (value === index ? null : value))}
              onDrop={(event) => {
                event.preventDefault();
                setOver(null);
                const file = event.dataTransfer.files?.[0];
                if (file) {
                  onUpload(index, file);
                  return;
                }
                const from = Number(event.dataTransfer.getData("text/plain"));
                if (!Number.isInteger(from) || from === index || !slots[from]) return;
                const next = slots.slice();
                const moving = next[from];
                next[from] = next[index];
                next[index] = moving;
                onReorder(next);
              }}
              className={`rounded-2xl border bg-white p-2 shadow-card ${selected === index ? "border-blue ring-2 ring-blue/20" : "border-navy/10"} ${over === index ? "ring-2 ring-blue/40" : ""}`}
            >
              <button type="button" onClick={() => onSelect(index)} className="block w-full text-left">
                <span className="mb-2 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.12em] text-ink/45">
                  <span>
                    {index < POSITIONS / 2 ? "Front" : "Back"} {index + 1}
                  </span>
                  {slot?.dirty ? <span className="text-blue">Draft</span> : null}
                </span>
                {slot?.imagePath ? (
                  <img src={`/api/media/${encodeURIComponent(slot.imagePath)}`} alt="" draggable={false} className="block h-auto w-full rounded-xl" />
                ) : (
                  <span className="flex aspect-[25/27] items-center justify-center rounded-xl border border-dashed border-navy/15 px-4 text-center text-sm text-ink/45">
                    Drop an advertisement here
                  </span>
                )}
                <span className="mt-2 block truncate px-1 text-sm text-navy">{slot?.name || "Empty position"}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PlacementForm({
  campaignId,
  position,
  placement,
  busy,
  onUpload,
  onSaved,
  onError,
  onBusy,
}: {
  campaignId: string;
  position: number;
  placement: EditorPlacement | null;
  busy: boolean;
  onUpload: (file: File) => void;
  onSaved: (next: EditorState, note: string, position?: number) => void;
  onError: (message: string) => void;
  onBusy: (value: boolean) => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const adCheck = useProportionCheck("postcardAd");
  const logoCheck = useProportionCheck("logo");
  const coverCheck = useProportionCheck("businessCover");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onBusy(true);
    onError("");
    const response = await fetch("/api/admin/placements", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        campaignId,
        id: placement?.id,
        position: Number(form.get("position")),
        name: form.get("name"),
        category: form.get("category"),
        destinationUrl: form.get("destinationUrl"),
        active: form.get("active") === "on",
        offerExpiresOn: form.get("offerExpiresOn") || "",
        offerStartsOn: form.get("offerStartsOn") || "",
        description: form.get("description") || "",
        offerHeadline: form.get("offerHeadline") || "",
        offerDetails: form.get("offerDetails") || "",
        offerInstructions: form.get("offerInstructions") || "",
        offerCode: form.get("offerCode") || "",
        offerTerms: form.get("offerTerms") || "",
        offerCta: form.get("offerCta") || "",
        offerBookingUrl: form.get("offerBookingUrl") || "",
        offerRedemption: ["mention", "code", "instore", "external", "contact"].filter((item) => form.get(`redeem-${item}`) === "on").join(" "),
        exclusiveKind: form.get("exclusiveKind") || "",
        contactEmail: form.get("contactEmail") || "",
        phone: form.get("phone") || "",
        instagram: form.get("instagram") || "",
        facebook: form.get("facebook") || "",
        services: form.get("services") || "",
        heroStyle: form.get("heroStyle") || "default",
        heroFocalX: Number(form.get("heroFocalX") || 50),
        heroFocalY: Number(form.get("heroFocalY") || 50),
        heroOverlay: Number(form.get("heroOverlay") || 0.55),
        brandPrimary: form.get("brandPrimary") || "",
        brandSecondary: form.get("brandSecondary") || "",
        brandText: form.get("brandText") || "",
        profilePrimaryCta: form.get("profilePrimaryCta") || "",
        profileSecondaryCta: form.get("profileSecondaryCta") || "",
        profilePrimaryLabel: form.get("profilePrimaryLabel") || "",
        profileSecondaryLabel: form.get("profileSecondaryLabel") || "",
        tagline: form.get("tagline") || "",
        adUnits: Number(form.get("adUnits") || 1) === 2 ? 2 : 1,
        clearHeroImage: form.get("clearHeroImage") === "on",
      }),
    });
    const body = (await response.json().catch(() => null)) as (EditorState & { error?: string }) | null;
    onBusy(false);
    if (!response.ok || !body?.campaign) {
      onError(body?.error || "Could not save this business.");
      return;
    }
    onSaved(body, "Draft saved. Publish when you want it on the live page.", Number(form.get("position")));
  }

  async function remove() {
    if (!placement || !window.confirm(`Remove ${placement.name} from this campaign?`)) return;
    onBusy(true);
    const response = await fetch(`/api/admin/placements/${placement.id}`, { method: "DELETE" });
    const body = (await response.json().catch(() => null)) as (EditorState & { error?: string }) | null;
    onBusy(false);
    if (!response.ok || !body?.campaign) {
      onError(body?.error || "Could not remove this business.");
      return;
    }
    onSaved(body, "Advertisement removed.");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-3xl border border-navy/10 bg-white p-4 shadow-card">
      <p className="text-sm font-medium text-navy">{placement ? "Edit advertisement" : "Add a business"}</p>
      <label
        className={`block rounded-2xl border border-dashed px-3 py-4 text-center text-sm text-ink/60 ${dragOver ? "border-blue bg-mist" : "border-navy/15"}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          const file = event.dataTransfer.files?.[0];
          if (file) {
            void adCheck.checkFile(file);
            onUpload(file);
          }
        }}
      >
        {placement?.imagePath ? (
          <img src={`/api/media/${encodeURIComponent(placement.imagePath)}`} alt="Advertisement preview" className="mx-auto mb-3 block h-auto w-full rounded-xl object-contain" />
        ) : null}
        <span className="block">{placement?.imagePath ? "Replace the advertisement" : "Drag an image here"}</span>
        <ImageUploadHint kind="postcardAd" />
        <ProportionWarning message={adCheck.warning} />
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf,.png,.jpg,.jpeg,.webp,.pdf"
          className="mt-3 block w-full text-xs"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void adCheck.checkFile(file);
              onUpload(file);
            }
          }}
        />
      </label>
      <label className="block text-sm text-navy">
        Business name
        <input name="name" required defaultValue={placement?.name === "Untitled business" ? "" : placement?.name || ""} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Destination website URL <span className="text-ink/40">(optional)</span>
        <input name="destinationUrl" type="url" defaultValue={placement?.destinationUrl || ""} placeholder="https://" className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Category
        <select name="category" required defaultValue={placement?.category || ""} className="field mt-1.5">
          <option value="" disabled>
            Choose
          </option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-navy">
        Advertisement position
        <select name="position" defaultValue={String(placement?.position || position)} className="field mt-1.5">
          {Array.from({ length: POSITIONS }, (_, index) => (
            <option key={index + 1} value={index + 1}>
              {index < POSITIONS / 2 ? "Front" : "Back"} {index + 1}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-navy">
        Purchased advertisement size
        <select name="adUnits" defaultValue={String(placement?.adUnits === 2 ? 2 : 1)} className="field mt-1.5">
          <option value="1">Single space</option>
          <option value="2">Double space</option>
        </select>
      </label>
      <p className="text-xs text-ink/50">{(placement?.position || position) <= 6 ? "Postcard front" : "Postcard back"}</p>
      <label className="block text-sm text-navy">
        Profile headline / tagline <span className="text-ink/40">(optional)</span>
        <input name="tagline" defaultValue={placement?.tagline || ""} className="field mt-1.5" />
      </label>
      <label className="flex items-center gap-2 text-sm text-navy">
        <input name="active" type="checkbox" defaultChecked={placement?.active ?? true} className="h-4 w-4" />
        Active
      </label>
      <label className="block text-sm text-navy">
        Offer start <span className="text-ink/40">(optional)</span>
        <input name="offerStartsOn" type="date" defaultValue={placement?.offerStartsOn || ""} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Offer expiration <span className="text-ink/40">(optional)</span>
        <input name="offerExpiresOn" type="date" defaultValue={placement?.offerExpiresOn || ""} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Approved offer headline <span className="text-ink/40">(optional)</span>
        <input name="offerHeadline" defaultValue={placement?.offerHeadline || ""} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Offer description <span className="text-ink/40">(optional)</span>
        <textarea name="offerDetails" defaultValue={placement?.offerDetails || ""} rows={2} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Redemption instructions <span className="text-ink/40">(optional)</span>
        <textarea name="offerInstructions" defaultValue={placement?.offerInstructions || ""} rows={2} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Promotional code <span className="text-ink/40">(optional)</span>
        <input name="offerCode" defaultValue={placement?.offerCode || ""} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Primary action
        <select name="offerCta" defaultValue={placement?.offerCta || ""} className="field mt-1.5">
          <option value="">Choose when the details are ready</option>
          <option value="claim">Claim Offer</option>
          <option value="call">Call Business</option>
          <option value="quote">Request a Quote</option>
          <option value="book">Book Now</option>
          <option value="website">Visit Website</option>
          <option value="shop">Shop Now</option>
          <option value="tickets">Get Tickets</option>
          <option value="code">Copy Coupon Code</option>
        </select>
        <span className="mt-1 block text-xs leading-relaxed text-muted">The button appears only when the phone, website, booking link, or code for that action is saved.</span>
      </label>
      <label className="block text-sm text-navy">
        Booking or checkout URL <span className="text-ink/40">(optional)</span>
        <input name="offerBookingUrl" type="url" defaultValue={placement?.offerBookingUrl || ""} placeholder="https://" className="field mt-1.5" />
      </label>
      <fieldset className="text-sm text-navy">
        <legend>Redemption methods</legend>
        {[
          ["mention", "Mention Last Stop Mail"],
          ["code", "Copy a promotional code"],
          ["instore", "Show this offer in store"],
          ["external", "Open a booking or checkout page"],
          ["contact", "Contact the business"],
        ].map(([value, label]) => (
          <label key={value} className="mt-2 flex items-center gap-2">
            <input name={`redeem-${value}`} type="checkbox" defaultChecked={(placement?.offerRedemption || "").split(" ").includes(value)} className="h-4 w-4" />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="block text-sm text-navy">
        Offer terms <span className="text-ink/40">(optional)</span>
        <textarea name="offerTerms" defaultValue={placement?.offerTerms || ""} rows={3} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Exclusivity
        <select name="exclusiveKind" defaultValue={placement?.exclusiveKind || ""} className="field mt-1.5">
          <option value="">Not exclusive</option>
          <option value="edition">Edition offer, written for this campaign</option>
          <option value="resident">Resident offer, limited by the business</option>
        </select>
        <span className="mt-1 block text-xs leading-relaxed text-muted">
          Leave this as not exclusive for a public promotion. An edition offer and a resident offer are different, and both need the approved terms. Last Stop Mail does not verify an address.
        </span>
      </label>
      <label className="block text-sm text-navy">
        Short description <span className="text-ink/40">(optional, not shown as an offer)</span>
        <textarea name="description" defaultValue={placement?.description || ""} rows={2} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Contact email <span className="text-ink/40">(optional)</span>
        <input name="contactEmail" type="email" defaultValue={placement?.contactEmail || ""} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Phone number <span className="text-ink/40">(optional)</span>
        <input name="phone" type="tel" defaultValue={placement?.phone || ""} className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Instagram URL <span className="text-ink/40">(optional)</span>
        <input name="instagram" type="url" defaultValue={placement?.instagram || ""} placeholder="https://" className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Facebook URL <span className="text-ink/40">(optional)</span>
        <input name="facebook" type="url" defaultValue={placement?.facebook || ""} placeholder="https://" className="field mt-1.5" />
      </label>
      <label className="block text-sm text-navy">
        Services offered <span className="text-ink/40">(optional)</span>
        <textarea
          name="services"
          defaultValue={placement?.services || ""}
          rows={2}
          placeholder="One service per line, or leave blank to use the category"
          className="field mt-1.5"
        />
      </label>
      {placement ? (
        <label className="block text-sm text-navy">
          Logo <span className="text-ink/40">(optional)</span>
          <ImageUploadHint kind="logo" />
          {placement.logoPath ? <img src={`/api/media/${encodeURIComponent(placement.logoPath)}`} alt="" className="mt-2 h-16 w-16 rounded-xl object-contain bg-mist p-2" /> : null}
          <ProportionWarning message={logoCheck.warning} />
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
            className="mt-2 block w-full text-xs"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void logoCheck.checkFile(file);
              const data = new FormData();
              data.set("placementId", placement.id);
              data.set("file", file);
              onBusy(true);
              void fetch("/api/admin/logo", { method: "POST", body: data })
                .then(async (response) => {
                  const body = (await response.json().catch(() => null)) as (EditorState & { error?: string }) | null;
                  onBusy(false);
                  if (!response.ok || !body?.campaign) {
                    onError(body?.error || "Could not save the logo.");
                    return;
                  }
                  onSaved(body, "Logo saved in the draft. Publish before it appears on the public page.");
                })
                .catch(() => {
                  onBusy(false);
                  onError("Could not save the logo.");
                });
            }}
          />
        </label>
      ) : (
        <p className="text-xs text-muted">Save the business once, then you can add a logo and profile appearance.</p>
      )}
      {placement ? (
        <fieldset className="space-y-3 rounded-2xl border border-navy/10 bg-mist/40 p-3">
          <legend className="px-1 text-sm font-medium text-navy">Profile Appearance</legend>
          <p className="text-xs leading-relaxed text-muted">
            Design the public business profile hero. Defaults keep a polished Last Stop Mail look without extra setup.
          </p>
          <label className="block text-sm text-navy">
            Hero background style
            <select name="heroStyle" defaultValue={placement.heroStyle || "default"} className="field mt-1.5">
              {HERO_STYLES.map((style) => (
                <option key={style.value} value={style.value}>
                  {style.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-navy">
            Cover photograph <span className="text-ink/40">(directory card + profile)</span>
            <ImageUploadHint kind="businessCover" />
            <p className="mt-1 text-xs text-muted">Profile banners prefer 1800 × 600px (3:1). Controlled cropping uses the focal point below — artwork is never stretched.</p>
            {placement.heroImagePath ? (
              <img src={`/api/media/${encodeURIComponent(placement.heroImagePath)}`} alt="" className="mt-2 h-28 w-full rounded-xl object-cover" />
            ) : null}
            <ProportionWarning message={coverCheck.warning} />
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
              className="mt-2 block w-full text-xs"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                void coverCheck.checkFile(file);
                const data = new FormData();
                data.set("placementId", placement.id);
                data.set("file", file);
                onBusy(true);
                void fetch("/api/admin/hero", { method: "POST", body: data })
                  .then(async (response) => {
                    const body = (await response.json().catch(() => null)) as (EditorState & { error?: string }) | null;
                    onBusy(false);
                    if (!response.ok || !body?.campaign) {
                      onError(body?.error || "Could not save the cover photograph.");
                      return;
                    }
                    onSaved(body, "Cover photograph saved in the draft. Publish before it appears publicly.");
                  })
                  .catch(() => {
                    onBusy(false);
                    onError("Could not save the cover photograph.");
                  });
              }}
            />
          </label>
          {placement.heroImagePath ? (
            <label className="flex items-center gap-2 text-sm text-navy">
              <input name="clearHeroImage" type="checkbox" className="h-4 w-4" />
              Remove cover photograph on save
            </label>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm text-navy">
              Focal point X ({placement.heroFocalX ?? 50}%)
              <input name="heroFocalX" type="range" min={0} max={100} defaultValue={placement.heroFocalX ?? 50} className="mt-2 w-full" />
            </label>
            <label className="block text-sm text-navy">
              Focal point Y ({placement.heroFocalY ?? 50}%)
              <input name="heroFocalY" type="range" min={0} max={100} defaultValue={placement.heroFocalY ?? 50} className="mt-2 w-full" />
            </label>
          </div>
          <label className="block text-sm text-navy">
            Overlay intensity
            <input name="heroOverlay" type="range" min={0.2} max={0.85} step={0.05} defaultValue={placement.heroOverlay ?? 0.55} className="mt-2 w-full" />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm text-navy">
              Primary colour
              <input name="brandPrimary" type="text" defaultValue={placement.brandPrimary || ""} placeholder="#173d2b" className="field mt-1.5" />
            </label>
            <label className="block text-sm text-navy">
              Secondary colour
              <input name="brandSecondary" type="text" defaultValue={placement.brandSecondary || ""} placeholder="#255b39" className="field mt-1.5" />
            </label>
            <label className="block text-sm text-navy">
              Text colour
              <input name="brandText" type="text" defaultValue={placement.brandText || ""} placeholder="#f7f1df" className="field mt-1.5" />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm text-navy">
              Primary contact action
              <select name="profilePrimaryCta" defaultValue={placement.profilePrimaryCta || ""} className="field mt-1.5">
                {PROFILE_CTAS.map((cta) => (
                  <option key={`p-${cta.value || "auto"}`} value={cta.value}>
                    {cta.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-navy">
              Secondary contact action
              <select name="profileSecondaryCta" defaultValue={placement.profileSecondaryCta || ""} className="field mt-1.5">
                {PROFILE_CTAS.map((cta) => (
                  <option key={`s-${cta.value || "auto"}`} value={cta.value}>
                    {cta.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-navy">
              Primary button label <span className="text-ink/40">(optional override)</span>
              <input name="profilePrimaryLabel" defaultValue={placement.profilePrimaryLabel || ""} className="field mt-1.5" />
            </label>
            <label className="block text-sm text-navy">
              Secondary button label <span className="text-ink/40">(optional override)</span>
              <input name="profileSecondaryLabel" defaultValue={placement.profileSecondaryLabel || ""} className="field mt-1.5" />
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-navy/10 bg-[#173d2b] p-4 text-center text-[#f7f1df]">
              <p className="text-[0.65rem] uppercase tracking-[0.14em] opacity-80">Desktop preview</p>
              <p className="mt-3 font-serif text-2xl leading-tight">{placement.name}</p>
              <p className="mt-2 text-xs opacity-80">Proudly Serving Your Community</p>
            </div>
            <div className="mx-auto w-full max-w-[220px] overflow-hidden rounded-[1.5rem] border border-navy/10 bg-[#214833] p-4 text-center text-[#f7f1df]">
              <p className="text-[0.6rem] uppercase tracking-[0.14em] opacity-80">Mobile preview</p>
              <p className="mt-3 font-serif text-xl leading-tight">{placement.name}</p>
              <p className="mt-2 text-[0.65rem] opacity-80">Proudly Serving Your Community</p>
            </div>
          </div>
          {placement.id ? (
            <a className="inline-flex text-sm text-blue" href={`/local/business/${placement.id}?preview=1`} target="_blank" rel="noreferrer">
              Open live profile preview
            </a>
          ) : null}
        </fieldset>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-1">
        <button className="btn" disabled={busy}>
          {busy ? "Saving…" : "Save draft"}
        </button>
        {placement ? (
          <button type="button" className="btn-quiet" onClick={remove} disabled={busy}>
            Remove
          </button>
        ) : null}
      </div>
      {placement?.destinationUrl ? (
        <a className="block text-sm text-blue" href={placement.destinationUrl} target="_blank" rel="noreferrer">
          Open destination
        </a>
      ) : null}
    </form>
  );
}
