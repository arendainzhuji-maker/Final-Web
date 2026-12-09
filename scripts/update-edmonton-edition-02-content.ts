/**
 * Add three new Edition 02 businesses and apply approved offers.
 * Publishes afterward so public pages update. Does not create Eddie's Plumbing
 * (offer only — no full profile was supplied).
 */
import { getEditor, publishCampaign, savePlacement, type PlacementInput } from "../src/lib/db";
import type { EditorPlacement } from "../src/lib/types";

const CAMPAIGN_ID = "16dda27b-7614-412b-9edb-6ce2e56c4a4c";

function about(parts: string[]) {
  return parts.map((part) => part.trim()).filter(Boolean).join("\n\n");
}

function fromExisting(placement: EditorPlacement, patch: Partial<PlacementInput>): PlacementInput {
  return {
    campaignId: CAMPAIGN_ID,
    id: placement.id,
    position: placement.position,
    name: placement.name,
    category: placement.category,
    destinationUrl: placement.destinationUrl,
    active: placement.active,
    offerExpiresOn: placement.offerExpiresOn,
    offerStartsOn: placement.offerStartsOn,
    description: placement.description,
    offerHeadline: placement.offerHeadline,
    offerDetails: placement.offerDetails,
    offerInstructions: placement.offerInstructions,
    offerCode: placement.offerCode,
    offerTerms: placement.offerTerms,
    offerCta: placement.offerCta,
    offerBookingUrl: placement.offerBookingUrl,
    offerRedemption: placement.offerRedemption,
    exclusiveKind: placement.exclusiveKind,
    contactEmail: placement.contactEmail,
    phone: placement.phone,
    instagram: placement.instagram,
    facebook: placement.facebook,
    services: placement.services,
    heroStyle: placement.heroStyle,
    heroFocalX: placement.heroFocalX,
    heroFocalY: placement.heroFocalY,
    heroOverlay: placement.heroOverlay,
    brandPrimary: placement.brandPrimary,
    brandSecondary: placement.brandSecondary,
    brandText: placement.brandText,
    profilePrimaryCta: placement.profilePrimaryCta,
    profileSecondaryCta: placement.profileSecondaryCta,
    profilePrimaryLabel: placement.profilePrimaryLabel,
    profileSecondaryLabel: placement.profileSecondaryLabel,
    tagline: placement.tagline,
    adUnits: placement.adUnits,
    ...patch,
  };
}

const newBusinesses: PlacementInput[] = [
  {
    campaignId: CAMPAIGN_ID,
    position: 11,
    name: "BalaiCare Inc.",
    category: "Home Care & Assisted Living",
    tagline: "Compassionate Care That Feels Like Family.",
    description: about([
      "Personalized, nurse-led home care, respite care and supported living services for seniors, individuals with disabilities and families across Alberta.",
      "BalaiCare is a nurse-owned, Filipino-owned care provider dedicated to helping individuals live with dignity, comfort and independence.",
      "Their team works closely with families to develop personalized care plans that respect each individual's needs, routines, cultural background and preferences.",
      "Through home care, caregiver relief, disability support and their Edmonton supported living home, Balai Uno, BalaiCare helps families find the right support for their loved ones at different stages of life.",
      "Areas served: Edmonton and communities across Alberta, including Medicine Hat, Taber and Oyen.",
      "Edmonton location: 9107 138 Avenue NW, Edmonton, AB T5E 2B1",
      "Additional contact: 780-777-2388",
    ]),
    services: [
      "Personalized home care",
      "Senior care and companionship",
      "Respite care",
      "Personal care and daily living assistance",
      "Children and adult disability support",
      "Supported living accommodations",
      "Community participation and life skills support",
    ].join("\n"),
    destinationUrl: "https://balaicare.ca/",
    offerBookingUrl: "https://balaicare.ca/book",
    contactEmail: "info@balaicare.ca",
    phone: "1-866-535-2066",
    instagram: "",
    facebook: "https://www.facebook.com/BalaiCareInc/",
    active: true,
    offerExpiresOn: "",
    offerStartsOn: "",
    offerHeadline: "Free Care Consultation",
    offerDetails:
      "Connect with BalaiCare's nurse-led team to discuss your family's needs and explore personalized care options through a complimentary, no-obligation consultation.",
    offerInstructions: "",
    offerCode: "",
    offerTerms: "",
    offerCta: "book",
    offerRedemption: "contact",
    exclusiveKind: "",
    profilePrimaryCta: "book",
    profileSecondaryCta: "call",
    profilePrimaryLabel: "Book a Free Consultation",
    profileSecondaryLabel: "Call Business",
    brandPrimary: "#315c50",
    brandSecondary: "#a8c3b0",
    brandText: "#f5f0e6",
    heroStyle: "branded",
    heroFocalX: 50,
    heroFocalY: 50,
    heroOverlay: 0.55,
    adUnits: 1,
  },
  {
    campaignId: CAMPAIGN_ID,
    position: 12,
    name: "Mighty Clean Ducts Ltd.",
    category: "Furnace & Duct Cleaning",
    tagline: "A Cleaner Home Starts With Your Air Ducts.",
    description: about([
      "Professional furnace, air duct and dryer vent cleaning services for residential and commercial properties in Edmonton.",
      "Mighty Clean Ducts is an Edmonton-based cleaning company specializing in residential heating and ventilation system cleaning since 2002.",
      "Their team uses professional equipment and specialized cleaning techniques to remove accumulated dust and debris from furnaces, air ducts and ventilation systems.",
      "With an emphasis on honest, upfront pricing, Mighty Clean Ducts provides cleaning services tailored to the needs of homeowners, businesses and commercial facilities.",
      "Areas served: Edmonton",
      "Address: 15542 131 Avenue NW, Edmonton, AB T5V 1S8",
      "Business hours: Monday–Friday, 8:00 AM–5:00 PM",
    ]),
    services: [
      "Residential air duct cleaning",
      "Furnace cleaning",
      "Dryer vent cleaning",
      "Air conditioning unit cleaning",
      "Duct sanitization",
      "Rotary brush cleaning",
      "Whip cleaning",
      "Commercial and industrial duct cleaning",
      "Water heater care",
    ].join("\n"),
    destinationUrl: "https://www.mightycleanducts.com/contact",
    offerBookingUrl: "",
    contactEmail: "info@mightycleanducts.com",
    phone: "780-488-0692",
    instagram: "",
    facebook: "",
    active: true,
    offerExpiresOn: "",
    offerStartsOn: "",
    offerHeadline: "10% OFF Any Duct Cleaning Service",
    offerDetails:
      "Give your home a fresh start and enjoy 10% off any professional duct cleaning service from Mighty Clean Ducts.",
    offerInstructions: "",
    offerCode: "",
    offerTerms: "",
    offerCta: "quote",
    offerRedemption: "mention",
    exclusiveKind: "",
    profilePrimaryCta: "quote",
    profileSecondaryCta: "call",
    profilePrimaryLabel: "Request a Quote",
    profileSecondaryLabel: "Call Business",
    brandPrimary: "#16466c",
    brandSecondary: "#62a9d1",
    brandText: "#f0f5f8",
    heroStyle: "branded",
    heroFocalX: 50,
    heroFocalY: 50,
    heroOverlay: 0.55,
    adUnits: 1,
  },
  {
    campaignId: CAMPAIGN_ID,
    position: 13,
    name: "Elevate Perspectives",
    category: "Photography & Videography",
    tagline: "Capturing Life From a Different Perspective.",
    description: about([
      "Creative photography, videography and digital content services for special occasions, live events, businesses and personal projects.",
      "Elevate Perspectives is a creative media business passionate about storytelling and capturing meaningful moments through the camera.",
      "From weddings and live events to business photography and website content, their team helps individuals and businesses bring their stories to life through visual media.",
      "Their creative work also extends to entertainment, comedy and original video content, bringing a personal perspective to every project.",
      "Additional phone: 778-222-1940",
    ]),
    services: [
      "Wedding photography and videography inquiries",
      "Live event coverage",
      "Business photography",
      "Website photography and visual content",
      "Creative video production",
      "Entertainment and storytelling content",
      "Customized media projects",
    ].join("\n"),
    destinationUrl: "https://elevateperspectives.com/",
    offerBookingUrl: "",
    contactEmail: "",
    phone: "250-230-5091",
    instagram: "",
    facebook: "",
    active: true,
    offerExpiresOn: "",
    offerStartsOn: "",
    offerHeadline: "$50 OFF Any Event",
    offerDetails: "Capture the moments that matter and receive $50 off any event with Elevate Perspectives.",
    offerInstructions: "",
    offerCode: "",
    offerTerms: "",
    offerCta: "quote",
    offerRedemption: "mention",
    exclusiveKind: "",
    profilePrimaryCta: "website",
    profileSecondaryCta: "call",
    profilePrimaryLabel: "Discuss Your Project",
    profileSecondaryLabel: "Call Business",
    brandPrimary: "#20252d",
    brandSecondary: "#b19a72",
    brandText: "#f1eee8",
    heroStyle: "branded",
    heroFocalX: 50,
    heroFocalY: 50,
    heroOverlay: 0.55,
    adUnits: 1,
  },
];

const offerPatches: { match: RegExp; patch: Partial<PlacementInput> }[] = [
  {
    match: /UPS Store/i,
    patch: {
      offerHeadline: "10% OFF All Services",
      offerDetails:
        "Enjoy 10% off all services at The UPS Store #618 in Edgemont, including your everyday printing, shipping and business service needs.",
      offerCta: "claim",
      offerRedemption: "mention",
      exclusiveKind: "",
    },
  },
  {
    match: /Galaxy Painting/i,
    patch: {
      offerHeadline: "$100 OFF + Free Estimate",
      offerDetails:
        "Refresh your space with professional painting services. Enjoy $100 off and a complimentary estimate from Galaxy Painting Ltd.",
      offerCta: "quote",
      offerRedemption: "mention",
      exclusiveKind: "",
    },
  },
  {
    match: /Crack Buster/i,
    patch: {
      offerHeadline: "$75 OFF Foundation Crack Repair",
      offerDetails: "Protect your home and save $75 on foundation crack repair services with Crack Buster Concrete Inc.",
      offerCta: "quote",
      offerRedemption: "mention",
      exclusiveKind: "",
      profilePrimaryLabel: "Get a Free Estimate",
    },
  },
  {
    match: /Surface Society/i,
    patch: {
      offerHeadline: "$200 OFF + Free Estimate",
      offerDetails:
        "Transform your floors with professional epoxy coatings. Receive $200 off and a complimentary estimate from Surface Society.",
      offerCta: "quote",
      offerRedemption: "mention",
      exclusiveKind: "",
    },
  },
  {
    match: /Paradise Heating/i,
    patch: {
      offerHeadline: "$97 Furnace Tune-Up",
      offerDetails: "Keep your home comfortable with a professional furnace tune-up for just $97. Regular price: $149.99. Total savings: $52.99.",
      offerCta: "book",
      offerRedemption: "mention",
      exclusiveKind: "",
    },
  },
  {
    match: /Horizon Exterior/i,
    patch: {
      offerHeadline: "$250 OFF Your Installation + Free Estimate",
      offerDetails:
        "Transform your home's exterior with premium permanent LED lighting. Receive $250 off your installation and a complimentary estimate.",
      offerCta: "quote",
      offerRedemption: "mention",
      exclusiveKind: "",
    },
  },
];

async function main() {
  const editor = (await getEditor(CAMPAIGN_ID));
  if (!editor) throw new Error("Edmonton Edition 02 not found.");
  if (editor.campaign.slug !== "edmonton-edition-02") throw new Error("Unexpected campaign.");

  const existingNames = new Set(editor.placements.map((row) => row.name.toLowerCase()));
  for (const business of newBusinesses) {
    if (existingNames.has(business.name.toLowerCase())) {
      throw new Error(`Refusing to duplicate ${business.name}.`);
    }
    if (editor.placements.some((row) => row.position === business.position && row.name)) {
      throw new Error(`Position ${business.position} is already filled.`);
    }
    (await savePlacement(business));
  }

  const afterCreate = (await getEditor(CAMPAIGN_ID));
  if (!afterCreate) throw new Error("Could not reload campaign.");

  for (const placement of afterCreate.placements) {
    const patch = offerPatches.find((item) => item.match.test(placement.name));
    if (!patch) continue;
    (await savePlacement(fromExisting(placement, patch.patch)));
  }

  const published = (await publishCampaign(CAMPAIGN_ID));
  if (!published) throw new Error("Publish failed.");

  console.log(
    JSON.stringify(
      {
        campaign: published.campaign.name,
        total: published.placements.filter((row) => row.name).length,
        added: newBusinesses.map((row) => row.name),
        withOffers: published.placements.filter((row) => row.offerHeadline).map((row) => ({ name: row.name, offer: row.offerHeadline })),
        skipped: ["Eddie's Plumbing — offer supplied without a full business profile; not created."],
        note: "Published to the public edition. Artwork still pending admin upload.",
      },
      null,
      2,
    ),
  );
}

main();
