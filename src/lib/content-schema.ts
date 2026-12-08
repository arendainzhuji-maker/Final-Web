import { z } from "zod";

const flag = z
  .union([z.boolean(), z.literal("on"), z.literal("true"), z.literal("false"), z.literal("")])
  .optional()
  .transform((value) => value === true || value === "on" || value === "true");

export const contentSchema = z.object({
  id: z.string().uuid().optional(),
  kind: z.enum(["price", "project", "showcase", "team", "trust"]),
  title: z.string().trim().min(1, "Enter a title.").max(140),
  subtitle: z.string().trim().max(180).optional().default(""),
  body: z.string().trim().max(2000).optional().default(""),
  published: flag,
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
  service: z.string().trim().max(40).optional().default(""),
  amount: z.string().trim().max(80).optional().default(""),
  inclusions: z.string().trim().max(500).optional().default(""),
  community: z.string().trim().max(160).optional().default(""),
  date: z.string().trim().max(40).optional().default(""),
  services: z.string().trim().max(180).optional().default(""),
  businesses: z.string().trim().max(400).optional().default(""),
  quantity: z.string().trim().max(80).optional().default(""),
  quantityKind: z.enum(["", "planned", "completed"]).optional().default(""),
  campaignStatus: z.string().trim().max(80).optional().default(""),
  editionLink: z.string().trim().max(300).optional().default(""),
  editionSlug: z.string().trim().max(120).optional().default(""),
  backImage: z.string().trim().max(180).optional().default(""),
  deliveryMethod: z.string().trim().max(120).optional().default(""),
  photos: z.string().trim().max(1200).optional().default(""),
  testimonial: z.string().trim().max(600).optional().default(""),
  testimonialBy: z.string().trim().max(80).optional().default(""),
  engagement: z.string().trim().max(240).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  social: z.string().trim().max(200).optional().default(""),
  group: z.enum(["", "founder", "team"]).optional().default(""),
  trustKind: z.enum(["", "logo", "photo", "testimonial", "achievement"]).optional().default(""),
  slot: z.string().trim().max(40).optional().default(""),
});

export function contentMeta(input: z.infer<typeof contentSchema>) {
  return {
    service: input.service,
    amount: input.amount,
    inclusions: input.inclusions,
    community: input.community,
    date: input.date,
    services: input.services,
    businesses: input.businesses,
    quantity: input.quantity,
    quantityKind: input.quantityKind,
    campaignStatus: input.campaignStatus,
    editionLink: input.editionLink,
    editionSlug: input.editionSlug,
    backImage: input.backImage,
    deliveryMethod: input.deliveryMethod,
    photos: input.photos,
    testimonial: input.testimonial,
    testimonialBy: input.testimonialBy,
    engagement: input.engagement,
    role: input.role,
    social: input.social,
    group: input.group,
    trustKind: input.trustKind,
    slot: input.slot,
  };
}
