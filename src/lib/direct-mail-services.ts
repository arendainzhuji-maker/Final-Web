export const directMailServices = [
  { href: "/consulting", label: "Direct Mail Consulting", short: "Strategy & consulting", service: "Direct mail consulting", description: "Plan your audience, neighbourhoods, quantities and campaign budget.", image: "/images/printing/postcards.jpg", number: "01" },
  { href: "/design", label: "Design Services", short: "Professional design", service: "Design services", description: "Purpose-built artwork for postcards, flyers, door hangers and more.", image: "/images/printing-hero-collage.png", number: "02" },
  { href: "/printing", label: "Printing Services", short: "Commercial printing", service: "Printing services", description: "The right materials, finishes and quantities, coordinated through our production partners.", image: "/images/printing/brochures.jpg", number: "03" },
  { href: "/delivery", label: "Direct Mail Delivery", short: "Direct mail delivery", service: "Delivery", description: "Canada Post Neighbourhood Mail and coordinated doorstep distribution, where available.", image: "/images/printing/door-hangers.jpg", number: "04" },
  { href: "/direct-mail", label: "Full-Service Campaigns", short: "Full-service campaigns", service: "Full-service direct mail campaign", description: "One partner to coordinate the complete process, from strategy to delivery.", image: "/images/print-product-spread.jpg", number: "05" },
] as const;

export const quoteHref = (service: string) => "/quote?service=" + encodeURIComponent(service);
