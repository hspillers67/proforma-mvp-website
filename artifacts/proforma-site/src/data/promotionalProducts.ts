// Product types, service areas, and FAQs for the Promotional Products page.
// Rendered by src/pages/PromotionalProducts.tsx. scripts/prerender.mjs imports
// the FAQs through the SSR bundle for FAQPage schema, so edit the copy here only.

export interface ProductType {
  title: string;
  description: string;
  href?: string;
}

export const productTypes: ProductType[] = [
  { title: "Drinkware", description: "Insulated tumblers, water bottles, and mugs. The ones people fight over in the break room." },
  { title: "Bags & totes", description: "Totes, backpacks, and coolers that keep your logo out in public long after the event." },
  { title: "Apparel & headwear", description: "Polos, quarter-zips, tees, and caps your team will wear without being asked.", href: "/branded-apparel" },
  { title: "Tech accessories", description: "Wireless chargers, power banks, and speakers that earn a permanent spot on the desk." },
  { title: "Pens, notebooks & desk items", description: "The everyday basics. Still useful, still on every desk, still worth doing well." },
  { title: "Food & gift sets", description: "Branded treats and curated gift boxes for clients, prospects, and your own people.", href: "/corporate-gifting" },
  { title: "Awards & recognition", description: "Engraved awards, plaques, and anniversary gifts for the moments that deserve more than an email.", href: "/awards-recognition" },
  { title: "Trade show & event items", description: "Booth giveaways, banner stands, and table throws, ordered together so they match.", href: "/trade-show-products" },
  { title: "Eco-friendly & Made in USA", description: "Recycled, organic, and reusable options, plus American-made products when that matters to you." },
];

export const serviceAreas = [
  "Katy",
  "Houston",
  "Energy Corridor",
  "Sugar Land",
  "Cypress",
  "The Woodlands",
  "Spring",
  "Richmond",
  "Rosenberg",
  "Pearland",
  "Pasadena",
  "Baytown",
  "La Porte",
  "League City",
  "Texas City",
  "Galveston",
];

export interface PromoFaq {
  q: string;
  a: string;
  link?: { text: string; label: string; href: string };
}

export const promoFaqs: PromoFaq[] = [
  {
    q: "What kinds of promotional products can you get?",
    a: "Drinkware, bags, apparel, headwear, tech accessories, pens, notebooks, food gifts, awards, and trade show giveaways, to name a few. If it can carry your logo, we can probably source it. Tell us who it's for and we'll narrow it down.",
  },
  {
    q: "How much do promotional products cost?",
    a: "It depends on the item, the quantity, and how it's decorated. As a rough guide, bags and totes run $1 to $15 each, drinkware $2 to $25, tech accessories $3 to $30, and branded apparel $5 to $40. Ordering more usually lowers the price per piece. Setup, rush, and shipping charges can add to the total.",
    link: { text: "For a fuller breakdown, read", label: "The Real Cost of Promotional Products", href: "/blog/real-cost-of-promotional-products" },
  },
  {
    q: "What's the minimum order?",
    a: "Most products have a minimum, usually 12 to 50 pieces, but it varies. We'll always tell you up front.",
  },
  {
    q: "How long does an order take?",
    a: "Most standard orders take 7 to 14 business days after you approve the artwork. Rush options are available on many products. If you have an event date, lead with that and we'll work backward from it.",
  },
  {
    q: "Why use a local promotional products company instead of ordering online?",
    a: "You get one person who knows your brand, checks the details, and helps you pick something that fits the audience. Online ordering can work fine for a simple, low-risk order. It gets harder with a firm deadline, a bigger budget, or a logo that has to be right.",
    link: { text: "See", label: "our honest side-by-side", href: "/blog/promo-products-pro-vs-ordering-online" },
  },
  {
    q: "Can you help me choose a product and get my logo ready?",
    a: "Yes to both. Share your audience, budget, and date, and we'll bring you a short list instead of a 10,000-item catalog. Our design team can also get your logo print-ready.",
  },
  {
    q: "Can you ship to more than one location?",
    a: "Yes. We can split an order between offices, job sites, or event venues, and we ship nationwide. If you reorder often, a company store may be easier.",
    link: { text: "Here's", label: "how company stores work", href: "/company-stores" },
  },
  {
    q: "What areas of Houston do you serve?",
    a: "We're based in Katy, Texas, and work with businesses across Greater Houston, including the Energy Corridor, Sugar Land, Cypress, The Woodlands, Pearland, Pasadena, and Baytown. We also work with clients nationwide.",
  },
];
