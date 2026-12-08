import { z } from "zod";
import { isSafeHttpUrl } from "./http";

const dateField = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Use a valid date.");

export const campaignSchema = z
  .object({
    name: z.string().trim().min(1, "Enter a campaign name.").max(120),
    slug: z
      .string()
      .trim()
      .min(1, "Enter a URL slug.")
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
    neighbourhood: z.string().trim().min(1, "Enter a neighbourhood.").max(120),
    eyebrow: z.string().trim().min(1, "Enter the eyebrow text.").max(140),
    headline: z.string().trim().min(1, "Enter a headline.").max(180),
    summary: z.string().trim().min(1, "Enter the supporting text.").max(400),
    communities: z.string().trim().min(1, "Enter the neighbourhood note.").max(240),
    startsOn: dateField,
    endsOn: dateField,
    headlineB: z.string().trim().max(180).optional().default(""),
    city: z.string().trim().max(80).optional().default(""),
    distributionQty: z.string().trim().max(80).optional().default(""),
    industries: z.string().trim().max(400).optional().default(""),
    participationFee: z.string().trim().max(80).optional().default(""),
    showUpcoming: z
      .union([z.boolean(), z.literal("on"), z.literal("true"), z.literal("false"), z.literal("")])
      .optional()
      .transform((value) => value === true || value === "on" || value === "true"),
  })
  .refine((value) => !value.startsOn || !value.endsOn || value.endsOn >= value.startsOn, {
    message: "The end date must be on or after the start date.",
    path: ["endsOn"],
  });

export const placementSchema = z.object({
  campaignId: z.string().uuid(),
  id: z.string().uuid().optional(),
  position: z.coerce.number().int().min(1).max(16),
  name: z.string().trim().min(1, "Enter the business name.").max(120),
  category: z.string().trim().min(1, "Choose a category.").max(80),
  destinationUrl: z
    .string()
    .trim()
    .max(2000)
    .refine((value) => value === "" || isSafeHttpUrl(value), "Enter a valid http or https URL.")
    .optional()
    .default(""),
  active: z.boolean(),
  offerExpiresOn: dateField,
  description: z.string().trim().max(2500).optional().default(""),
  tagline: z.string().trim().max(160).optional().default(""),
  adUnits: z.coerce.number().int().refine((value) => value === 1 || value === 2, "Advertisement size must be 1 or 2.").optional().default(1),
  offerHeadline: z.string().trim().max(160).optional().default(""),
  offerDetails: z.string().trim().max(400).optional().default(""),
  offerInstructions: z.string().trim().max(800).optional().default(""),
  offerCode: z.string().trim().max(40).optional().default(""),
  offerTerms: z.string().trim().max(800).optional().default(""),
  offerCta: z.enum(["", "claim", "call", "quote", "book", "website", "shop", "tickets", "code"]).optional().default(""),
  offerBookingUrl: z
    .string()
    .trim()
    .max(2000)
    .refine((value) => value === "" || isSafeHttpUrl(value), "Enter a valid booking or checkout URL.")
    .optional()
    .default(""),
  offerRedemption: z.string().trim().max(80).optional().default(""),
  exclusiveKind: z.enum(["", "edition", "resident"]).optional().default(""),
  contactEmail: z
    .string()
    .trim()
    .max(200)
    .refine((value) => value === "" || z.string().email().safeParse(value).success, "Enter a valid email."),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine((value) => value === "" || value.replace(/\D/g, "").length >= 10, "Enter a valid phone number."),
  offerStartsOn: dateField.optional().default(""),
  instagram: z
    .string()
    .trim()
    .max(200)
    .refine((value) => value === "" || isSafeHttpUrl(value), "Enter a valid Instagram URL.")
    .optional()
    .default(""),
  facebook: z
    .string()
    .trim()
    .max(200)
    .refine((value) => value === "" || isSafeHttpUrl(value), "Enter a valid Facebook URL.")
    .optional()
    .default(""),
  services: z.string().trim().max(1200).optional().default(""),
  heroStyle: z.enum(["default", "branded", "photo"]).optional().default("default"),
  heroFocalX: z.coerce.number().min(0).max(100).optional().default(50),
  heroFocalY: z.coerce.number().min(0).max(100).optional().default(50),
  heroOverlay: z.coerce.number().min(0.2).max(0.85).optional().default(0.55),
  brandPrimary: z
    .string()
    .trim()
    .max(7)
    .refine((value) => value === "" || /^#[0-9A-Fa-f]{6}$/.test(value), "Use a hex colour like #173d2b.")
    .optional()
    .default(""),
  brandSecondary: z
    .string()
    .trim()
    .max(7)
    .refine((value) => value === "" || /^#[0-9A-Fa-f]{6}$/.test(value), "Use a hex colour like #255b39.")
    .optional()
    .default(""),
  brandText: z
    .string()
    .trim()
    .max(7)
    .refine((value) => value === "" || /^#[0-9A-Fa-f]{6}$/.test(value), "Use a hex colour like #f7f1df.")
    .optional()
    .default(""),
  profilePrimaryCta: z.enum(["", "call", "website", "quote", "book", "tickets", "shop", "contact"]).optional().default(""),
  profileSecondaryCta: z.enum(["", "call", "website", "quote", "book", "tickets", "shop", "contact"]).optional().default(""),
  profilePrimaryLabel: z.string().trim().max(60).optional().default(""),
  profileSecondaryLabel: z.string().trim().max(60).optional().default(""),
  clearHeroImage: z.boolean().optional().default(false),
}).refine((value) => !value.offerStartsOn || !value.offerExpiresOn || value.offerExpiresOn >= value.offerStartsOn, {
  message: "The offer end date must be on or after the start date.",
  path: ["offerExpiresOn"],
}).refine((value) => !value.exclusiveKind || value.offerTerms.trim().length > 0, {
  message: "Add the approved terms before marking an offer exclusive.",
  path: ["offerTerms"],
});

export const subscribeSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(200),
  neighbourhood: z.string().trim().min(1, "Choose a neighbourhood.").max(80),
  consent: z.literal("yes", { errorMap: () => ({ message: "Consent is required before we can email you." }) }),
  company: z.string().optional().default(""),
  campaignId: z.string().uuid().optional().or(z.literal("")),
  sourcePath: z.string().max(200).optional().default(""),
  interests: z.string().trim().max(300).optional().default(""),
});

const optionalText = (max: number) => z.string().trim().max(max).optional().default("");

export const inquirySchema = z
  .object({
    businessName: z.string().trim().min(1, "Enter the business name.").max(120),
    contactName: z.string().trim().min(1, "Enter a contact name.").max(120),
    email: z.string().trim().email("Enter a valid email address.").max(200),
    phone: optionalText(40),
    industry: optionalText(80),
    neighbourhood: optionalText(120),
    message: optionalText(2000),
    company: z.string().optional().default(""),
    campaignId: z.string().uuid().optional().or(z.literal("")),
    sourcePath: z.string().max(200).optional().default(""),
    service: optionalText(80),
    city: optionalText(80),
    quantity: optionalText(80),
    details: optionalText(4000),
    started: optionalText(20),
  })
  .refine((value) => value.message.trim().length > 0 || value.service.trim().length > 0 || value.details.trim().length > 0, {
    message: "Choose a service so we know how to help.",
    path: ["service"],
  })
  .refine((value) => !value.service || value.city.trim().length > 0, {
    message: "Enter the city.",
    path: ["city"],
  })
  .refine((value) => !value.phone || value.phone.replace(/\D/g, "").length >= 10, {
    message: "Enter a valid phone number.",
    path: ["phone"],
  });

export const communitySchema = z.object({
  name: z.string().trim().min(1, "Enter the community name.").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "Enter a URL slug.")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens.")
    .refine((value) => !["business", "admin", "api", "local", "quote", "saved", "offer"].includes(value), "Choose a different URL slug."),
  city: z.string().trim().min(1, "Enter the city.").max(80),
  summary: z.string().trim().max(400).optional().default(""),
  neighbourhoods: z.string().trim().max(400).optional().default(""),
  active: z
    .union([z.boolean(), z.literal("on"), z.literal("true"), z.literal("false"), z.literal("")])
    .optional()
    .transform((value) => value === true || value === "on" || value === "true"),
});

export function firstZodError(error: z.ZodError) {
  return error.issues[0]?.message || "Check the form and try again.";
}
