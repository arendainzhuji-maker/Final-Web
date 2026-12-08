export const site = {
  name: "Last Stop Mail",
  email: "info@laststopmail.com",
  inquiriesEmail: "info@laststopmail.com",
  phoneDisplay: "(825) 993-3458",
  phoneTel: "+18259933458",
  region: "Edmonton, Alberta, Canada",
  mailingAddress: process.env.MAILING_ADDRESS?.trim() || "Edmonton, Alberta, Canada",
};

export const defaultEdition = {
  neighbourhood: "St. Albert",
  eyebrow: "THE ST. ALBERT NEIGHBOURHOOD EDITION",
  headline: "Your Neighbourhood Has Something Special for You.",
  summary: "Explore special offers and local businesses featured in your St. Albert edition.",
  communities: "Featuring local businesses in Erin Ridge, Deer Ridge & Oakmont.",
};

export const CONSENT_TEXT = `I agree to receive neighbourhood offers and local business highlights by email from Last Stop Mail (${site.inquiriesEmail}, ${site.mailingAddress}). I can unsubscribe at any time.`;

export const CATEGORIES = [
  "Health",
  "Home services",
  "Dining",
  "Grocery",
  "Automotive",
  "Retail",
  "Pets",
  "Fitness",
  "Beauty",
  "Beauty, Aesthetics & Skincare",
  "Professional",
  "Business Services",
  "Real Estate",
  "Painting Services",
  "Home Renovations & General Contracting",
  "Foundation Repair & Waterproofing",
  "Flooring & Epoxy Coatings",
  "Solar Energy & Renewable Energy",
  "Heating, Cooling & Indoor Air Quality",
  "Permanent Outdoor LED Lighting",
  "Home Care & Assisted Living",
  "Furnace & Duct Cleaning",
  "Photography & Videography",
  "Other",
] as const;

export const NEIGHBOURHOODS = [
  "St. Albert",
  "Erin Ridge",
  "Deer Ridge",
  "Oakmont",
  "Woodlands",
  "West Edmonton",
  "Rosenthal",
  "Secord",
  "Webber Greens",
  "Potter Greens",
  "Glastonbury",
  "Edgemont",
  "The Grange",
  "The Hamptons",
  "Calgary",
  "Other",
] as const;

/** Digital community campaigns support up to 16 participating businesses (four postcards of four). */
export const POSITIONS = 16;
