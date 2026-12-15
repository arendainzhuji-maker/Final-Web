"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/config";
import { track } from "./TrackedLink";

const services = [
  "Direct mail consulting",
  "Design services",
  "Printing services",
  "Delivery",
  "Full-service direct mail campaign",
  "Printing & design",
  "Local business awareness project",
  "Not sure yet",
];

const cities = [
  "Edmonton",
  "Calgary",
  "St. Albert",
  "Sherwood Park",
  "Spruce Grove",
  "Stony Plain",
  "Leduc",
  "Fort Saskatchewan",
  "Airdrie",
  "Cochrane",
  "Okotoks",
  "Chestermere",
  "Other Alberta community",
];

const products = ["Flyers", "Postcards", "Door hangers", "Business cards", "Brochures", "Custom marketing materials", "I'm not sure yet"];
const printingProducts = [
  "Flyers",
  "Postcards",
  "Door hangers",
  "Business cards",
  "Brochures",
  "Custom marketing materials",
  "I'm not sure yet",
];
const paperFinish = ["Matte", "Gloss", "Cardstock — matte", "Cardstock — gloss", "I'm not sure yet"];
const printingQuantities = ["Under 250", "250–1,000", "1,000–5,000", "5,000–20,000", "More than 20,000", "I'm not sure yet"];
const printingSizes = ["4 × 6 in", "5 × 7 in", "8.5 × 11 in", "Door hanger", "Business card", "Custom / other", "I'm not sure yet"];

function matchProduct(value: string) {
  if (!value) return "";
  const found = [...printingProducts, ...products].find((option) => option.toLowerCase() === value.toLowerCase());
  return found || value;
}

const deliveryMethods = ["Canada Post Neighbourhood Mail", "Door-to-door delivery", "Not sure yet"];
const deliveryMaterials = ["Flyers", "Postcards", "Door hangers", "Already printed pieces", "Not sure yet"];
const deliveryQuantities = ["Under 1,000", "1,000–5,000", "5,000–20,000", "More than 20,000", "Not sure yet"];
const deliveryPrintHelp = [
  "Printing and design assistance",
  "Printing only",
  "Design assistance only",
  "I already have printed materials",
  "Not sure yet",
];

function matchDeliveryMethod(value: string) {
  if (!value) return "";
  const found = deliveryMethods.find((option) => option.toLowerCase() === value.toLowerCase());
  if (found) return found;
  const lower = value.toLowerCase();
  if (lower.includes("neighbourhood") || lower.includes("neighborhood") || lower.includes("canada post")) {
    return "Canada Post Neighbourhood Mail";
  }
  if (lower.includes("door") || lower.includes("foot") || lower.includes("on-foot")) {
    return "Door-to-door delivery";
  }
  return value;
}

export function QuoteForm({
  variant,
  sourcePath,
  defaultService = "",
  defaultCity = "",
  defaultProduct = "",
  defaultDeliveryMethod = "",
}: {
  variant: "general" | "printing" | "delivery" | "campaign" | "community";
  sourcePath: string;
  defaultService?: string;
  defaultCity?: string;
  defaultProduct?: string;
  defaultDeliveryMethod?: string;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [emailed, setEmailed] = useState(false);
  const [started, setStarted] = useState("");
  const [serviceChoice, setServiceChoice] = useState(defaultService);
  const [productChoice, setProductChoice] = useState(matchProduct(defaultProduct));
  const [deliveryMethodChoice, setDeliveryMethodChoice] = useState(matchDeliveryMethod(defaultDeliveryMethod));
  const startedTrack = useRef(false);

  useEffect(() => {
    setProductChoice(matchProduct(defaultProduct));
  }, [defaultProduct]);

  useEffect(() => {
    setDeliveryMethodChoice(matchDeliveryMethod(defaultDeliveryMethod));
  }, [defaultDeliveryMethod]);

  useEffect(() => {
    setStarted(String(Date.now()));
  }, []);

  function noteStart() {
    if (startedTrack.current) return;
    startedTrack.current = true;
    track("form_start", sourcePath);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("loading");
    setMessage("");
    const response = await fetch("/api/inquire", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; emailed?: boolean } | null;
    if (!response.ok) {
      setStatus("error");
      setMessage(body?.error || "We could not send that request. Check the form and try again.");
      return;
    }
    setEmailed(Boolean(body?.emailed));
    setStatus("success");
    form.reset();
  }

  if (status === "success") {
    return (
      <div className="soft-in rounded-3xl border border-[#d7e4db] bg-white p-6 text-sm leading-relaxed text-navy" role="status">
        <p className="font-medium">We received your request.</p>
        <p className="mt-2 text-muted">
          {emailed
            ? "We will reply at the email you provided. Delivery dates and final pricing are confirmed with your quote."
            : "Your request is saved. Email delivery is not connected on this server yet, so call or email us and we can pick it up today."}
        </p>
        <p className="mt-4">
          <a className="text-[#255b39]" href={`tel:${site.phoneTel}`}>
            {site.phoneDisplay}
          </a>
          <span className="text-muted"> · </span>
          <a className="text-[#255b39]" href={`mailto:${site.inquiriesEmail}`}>
            {site.inquiriesEmail}
          </a>
        </p>
      </div>
    );
  }

  const serviceValue =
    variant === "printing"
      ? "Printing & design"
      : variant === "delivery"
        ? "Delivery"
        : variant === "campaign"
          ? "Full-service direct mail campaign"
          : variant === "community"
            ? "Local business awareness project"
            : serviceChoice;
  const chosen =
    serviceValue === "Direct mail consulting"
      ? "consulting"
      : serviceValue === "Design services"
        ? "design"
        : serviceValue === "Printing services" || serviceValue === "Printing & design"
      ? "printing"
      : serviceValue === "Delivery"
        ? "delivery"
        : serviceValue === "Full-service direct mail campaign"
          ? "campaign"
          : serviceValue === "Local business awareness project"
            ? "community"
            : serviceValue
              ? "unsure"
              : "";
  const showProduct = chosen === "printing" || chosen === "design" || chosen === "campaign" || chosen === "unsure";
  const showDelivery = chosen === "delivery" || chosen === "campaign" || chosen === "unsure";

  if (variant === "printing") {
    return (
      <form className="space-y-4" method="post" action="/api/inquire" onSubmit={onSubmit} onFocus={noteStart} noValidate>
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor={`${sourcePath}-company`}>Company website</label>
          <input id={`${sourcePath}-company`} name="company" tabIndex={-1} autoComplete="off" />
        </div>
        <input type="hidden" name="sourcePath" value={sourcePath} />
        <input type="hidden" name="started" value={started} />
        <input type="hidden" name="service" value="Printing & design" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="productType"
            name="productType"
            label="Product"
            defaultValue={productChoice}
            options={
              productChoice && !printingProducts.some((option) => option.toLowerCase() === productChoice.toLowerCase())
                ? [productChoice, ...printingProducts]
                : printingProducts
            }
            required
            onChange={setProductChoice}
          />
          <Select id="quantity" name="quantity" label="Preferred quantity" options={printingQuantities} />
          <Select id="dimensions" name="dimensions" label="Preferred dimensions" options={printingSizes} />
          <Select id="paperFinish" name="paperFinish" label="Paper and finish" options={paperFinish} />
          <Select
            id="designNeeds"
            name="designNeeds"
            label="Design assistance"
            options={["I need design help", "I have print-ready files", "Help preparing my artwork", "I'm not sure yet"]}
          />
          <Field id="completionDate" name="completionDate" label="Preferred completion date" type="date" hint="Optional" />
          <Field id="contactName" name="contactName" label="Name" autoComplete="name" required />
          <Field id="businessName" name="businessName" label="Business name" autoComplete="organization" required />
          <Field id="email" name="email" label="Email" type="email" autoComplete="email" required />
          <Field id="phone" name="phone" label="Phone" type="tel" autoComplete="tel" hint="Optional" />
          <Select id="city" name="city" label="City" defaultValue={defaultCity} options={cities} required />
          <div className="sm:col-span-2">
            <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-navy">
              Project notes <span className="font-normal text-muted">optional</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={3}
              className="field resize-y"
              placeholder="Anything else about the piece, brand colours, or how it will be used."
            />
          </div>
        </div>
        {status === "error" ? (
          <p className="text-sm text-red-700" role="alert">
            {message}
          </p>
        ) : null}
        <button className="btn" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Sending…" : "Get a free quote"}
        </button>
        <p className="text-xs leading-relaxed text-muted">
          Prefer to talk? Call{" "}
          <a className="text-[#255b39]" href={`tel:${site.phoneTel}`}>
            {site.phoneDisplay}
          </a>{" "}
          or email{" "}
          <a className="text-[#255b39]" href={`mailto:${site.inquiriesEmail}`}>
            {site.inquiriesEmail}
          </a>
          . Delivery dates and final pricing are confirmed with your quote.
        </p>
      </form>
    );
  }

  if (variant === "delivery") {
    return (
      <form className="space-y-4" method="post" action="/api/inquire" onSubmit={onSubmit} onFocus={noteStart} noValidate>
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor={`${sourcePath}-company`}>Company website</label>
          <input id={`${sourcePath}-company`} name="company" tabIndex={-1} autoComplete="off" />
        </div>
        <input type="hidden" name="sourcePath" value={sourcePath} />
        <input type="hidden" name="started" value={started} />
        <input type="hidden" name="service" value="Delivery" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="deliveryMethod"
            name="deliveryMethod"
            label="Preferred delivery method"
            defaultValue={deliveryMethodChoice}
            options={
              deliveryMethodChoice && !deliveryMethods.some((option) => option.toLowerCase() === deliveryMethodChoice.toLowerCase())
                ? [deliveryMethodChoice, ...deliveryMethods]
                : deliveryMethods
            }
            required
            onChange={setDeliveryMethodChoice}
          />
          <Select id="city" name="city" label="City" defaultValue={defaultCity} options={cities} required />
          <Field
            id="neighbourhoods"
            name="neighbourhoods"
            label="Target neighbourhoods"
            hint="if known"
            className="sm:col-span-2"
          />
          <Select id="material" name="material" label="Type of marketing material" options={deliveryMaterials} />
          <Select id="quantity" name="quantity" label="Estimated distribution quantity" options={deliveryQuantities} />
          <Field id="deliveryDate" name="deliveryDate" label="Preferred delivery date" type="date" hint="Optional" />
          <Select id="printingRequired" name="printingRequired" label="Printing or design assistance" options={deliveryPrintHelp} />
          <Field id="contactName" name="contactName" label="Name" autoComplete="name" required />
          <Field id="businessName" name="businessName" label="Business name" autoComplete="organization" required />
          <Field id="email" name="email" label="Email" type="email" autoComplete="email" required />
          <Field id="phone" name="phone" label="Phone" type="tel" autoComplete="tel" hint="Optional" />
          <div className="sm:col-span-2">
            <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-navy">
              Additional project details <span className="font-normal text-muted">optional</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={3}
              className="field resize-y"
              placeholder="Timing, coverage notes, or anything else that would help with your quote."
            />
          </div>
        </div>
        {status === "error" ? (
          <p className="text-sm text-red-700" role="alert">
            {message}
          </p>
        ) : null}
        <button className="btn" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Sending…" : "Get a free quote"}
        </button>
        <p className="text-xs leading-relaxed text-muted">
          Prefer to talk? Call{" "}
          <a className="text-[#255b39]" href={`tel:${site.phoneTel}`}>
            {site.phoneDisplay}
          </a>{" "}
          or email{" "}
          <a className="text-[#255b39]" href={`mailto:${site.inquiriesEmail}`}>
            {site.inquiriesEmail}
          </a>
          . Delivery dates and final pricing are confirmed with your quote.
        </p>
      </form>
    );
  }

  return (
    <form className="space-y-4" method="post" action="/api/inquire" onSubmit={onSubmit} onFocus={noteStart} noValidate>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${sourcePath}-company`}>Company website</label>
        <input id={`${sourcePath}-company`} name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="sourcePath" value={sourcePath} />
      <input type="hidden" name="started" value={started} />
      {variant !== "general" ? <input type="hidden" name="service" value={serviceValue} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contactName" name="contactName" label="Name" autoComplete="name" required />
        <Field id="businessName" name="businessName" label="Business name" autoComplete="organization" required />
        <Field id="email" name="email" label="Email" type="email" autoComplete="email" required />
        <Field id="phone" name="phone" label="Phone" type="tel" autoComplete="tel" hint="Optional" />
        <Select id="city" name="city" label="City" defaultValue={defaultCity} options={cities} required />
        {variant === "general" ? (
          <Select id="service" name="service" label="Service" defaultValue={defaultService} options={services} required onChange={setServiceChoice} />
        ) : null}
        <div className="sm:col-span-2">
          <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-navy">
            Project notes <span className="font-normal text-muted">optional</span>
          </label>
          <textarea id="message" name="message" rows={3} className="field resize-y" placeholder="Tell us your goal, target area, preferred timing or what you already have. It’s fine if you’re not sure yet." />
        </div>
      </div>
      {chosen ? <details className="rounded-2xl bg-[#f4f1ea] px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-navy">Add details if you already know them</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {showProduct ? <Select id="productType" name="productType" label="Product" defaultValue={defaultProduct} options={products} /> : null}
          {showDelivery ? (
            <Select id="material" name="material" label="Material" options={["Flyers", "Postcards", "Door hangers", "Already printed pieces", "I'm not sure yet"]} />
          ) : null}
          {chosen !== "community" ? <Select id="quantity" name="quantity" label="Quantity" options={["Under 1,000", "1,000–5,000", "5,000–20,000", "More than 20,000", "I'm not sure yet"]} /> : null}
          {showProduct || showDelivery ? (
            <Select id="dimensions" name="dimensions" label="Size" options={["4 × 6 in", "5 × 7 in", "8.5 × 11 in", "Door hanger", "I'm not sure yet"]} />
          ) : null}
          {showDelivery ? (
            <Select
              id="deliveryMethod"
              name="deliveryMethod"
              label="Delivery"
              defaultValue={deliveryMethodChoice}
              options={deliveryMethods}
              onChange={setDeliveryMethodChoice}
            />
          ) : null}
          {showProduct ? <Select id="designNeeds" name="designNeeds" label="Artwork" options={["I need design help", "I have print-ready files", "I'm not sure yet"]} /> : null}
          {chosen === "community" ? <Field id="industry" name="industry" label="Industry" hint="Optional" /> : null}
          {showDelivery || chosen === "consulting" ? <Field id="neighbourhoods" name="neighbourhoods" label="Neighbourhoods" hint="Optional" className="sm:col-span-2" /> : null}
        </div>
      </details> : null}
      {status === "error" ? (
        <p className="text-sm text-red-700" role="alert">
          {message}
        </p>
      ) : null}
      <button className="btn" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : "Get a free quote"}
      </button>
      <p className="text-xs leading-relaxed text-muted">
        Prefer to talk? Call{" "}
        <a className="text-[#255b39]" href={`tel:${site.phoneTel}`}>
          {site.phoneDisplay}
        </a>{" "}
        or email{" "}
        <a className="text-[#255b39]" href={`mailto:${site.inquiriesEmail}`}>
          {site.inquiriesEmail}
        </a>
        . Delivery dates and final pricing are confirmed with your quote.
      </p>
    </form>
  );
}

function Field({
  id,
  name,
  label,
  type = "text",
  required = false,
  autoComplete,
  hint,
  className = "",
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy">
        {label} {hint ? <span className="font-normal text-muted">{hint}</span> : null}
      </label>
      <input id={id} name={name} type={type} required={required} autoComplete={autoComplete} className="field" />
    </div>
  );
}

function Select({
  id,
  name,
  label,
  options,
  defaultValue = "",
  required = false,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  options: string[];
  defaultValue?: string;
  required?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy">
        {label}
      </label>
      <select id={id} name={name} required={required} defaultValue={defaultValue} className="field" onChange={(event) => onChange?.(event.target.value)}>
        <option value="">Choose</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}
