import { readFileSync, mkdirSync, writeFileSync, readdirSync, existsSync } from "fs";
import { execFileSync } from "child_process";
import { join, dirname, isAbsolute } from "path";
import { fileURLToPath } from "url";

const __dir = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dir, "..", "dist", "public");

const faqs = [
  {
    question: "What types of products do you offer?",
    answer:
      "We provide promotional products, branded apparel, and printing solutions like banners, signage, and brochures. If it can carry your logo or your message, we'll find it—and make sure it looks good.",
  },
  {
    question: "Do you carry FR-rated or ANSI-compliant safety apparel?",
    answer:
      "Yes. We source FR-rated (flame-resistant) apparel and ANSI-compliant high-visibility gear for plant, jobsite, and industrial settings. PPE requirements vary by facility and even by department, so tell us your site's specific requirements and we'll match compliant options.",
  },
  {
    question: "Who do you typically work with?",
    answer:
      "Our clients are usually marketing managers, HR teams, and purchasing departments in industries like manufacturing, oil & gas, engineering, construction, healthcare, and education. But honestly, any business that wants to strengthen connections with employees, customers, or prospects is a fit.",
  },
  {
    question: "What makes you different from other promotional product companies?",
    prefix: "We don't just sell swag—we help you create a strategy. That means:",
    bullets: [
      "Products that serve your actual goals (not just fill a swag drawer).",
      "A clear, consultative process that saves you time.",
      "Company stores that simplify ordering and eliminate errors.",
      "Decades of experience + Proforma's $650M buying power.",
    ],
  },
  {
    question: "Do you offer company stores for employees, clients, events, and retail?",
    answer:
      "Yes! Our ProStores™ make it easy to manage apparel, printed products, and branded merch for retail, employees, contractors, or events—all without the spreadsheet circus.",
  },
  {
    question: "Can you help with design?",
    answer:
      "Absolutely. Whether it's making your logo print-ready or brainstorming creative product ideas, our design team has you covered.",
  },
  {
    question: "What information do you need to give me an accurate quote?",
    prefix: "You don't need exact product names or SKUs to get started—just be ready to answer:",
    bullets: [
      "Who it's for (your team, customers, candidates, or event attendees)",
      "The occasion (recruiting event, safety meeting, uniform program, client gift, etc.)",
      "How many you need (even a rough range works)",
      "Your budget, per item or total",
      "When you need it by",
      "Where it's going—one location or several",
      "Whether you have logo artwork ready",
      "Any special requirements, like FR-rated fabric, high-visibility color, or specific brand colors",
    ],
  },
  {
    question: "What's your turnaround time?",
    answer:
      "It depends on the product, but most standard orders are delivered in 7–14 business days after artwork approval. Rush options are available.",
  },
  {
    question: "Is there a minimum order size?",
    answer:
      "Most products do have a minimum (usually 12–50 pieces), but it varies. We'll always let you know up front so there are no surprises.",
  },
  {
    question: "Do you offer eco-friendly or sustainable products?",
    answer:
      "Absolutely. From recycled and organic materials to reusable essentials, we've got plenty of ways to keep your brand green.",
  },
  {
    question: "Where are you located?",
    answer:
      "We're based in Katy, Texas, serving greater Houston and beyond. But we work with clients nationwide.",
  },
  {
    question: "How do I get started?",
    answer:
      "Easy. Just contact us with your project details—budget, audience, event date. We'll create a tailored proposal with ideas that fit your goals. Email us at info.mvp@proforma.com or call 281.831.3527.",
  },
];

// Mirrors the Q&A in src/pages/FAQPage.tsx — used only for the FAQPage
// schema below (the visible page content now comes from the real React page).
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: [faq.prefix, ...(faq.bullets ?? []), faq.answer]
        .filter(Boolean)
        .join(" "),
    },
  })),
};

const baseHtml = readFileSync(join(distDir, "index.html"), "utf-8");

// Empty app shell for routes that aren't pre-rendered (e.g. /thank-you, old
// redirect paths). netlify.toml serves this as the 404 fallback so the client
// router can still render those routes. It must stay content-free: serving a
// pre-rendered page here would hydrate against the wrong route.
writeFileSync(join(distDir, "404.html"), baseHtml);

// ── Body pre-rendering (for AI crawlers that don't run JavaScript) ──────────
// The SSR bundle is built by `vite build --ssr src/entry-server.tsx` right
// before this script runs (see package.json "build"). Each page's real React
// output is placed inside <div id="root">, and main.tsx hydrates it in the
// browser, so visitors see exactly the same site as before.
const { render, industries, industriesHub, posts, scheduledPostDates, promoFaqs } = await import(join(__dir, "..", "dist", "server", "entry-server.js"));

function withBody(html, route) {
  const body = render(route);
  if (!html.includes('<div id="root"></div>')) {
    throw new Error(`Could not find empty #root to fill for ${route}`);
  }
  return html.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

// ── Shared prerendering helpers ─────────────────────────────────────────────
const BASE_URL = "https://www.proformamvpmarketing.com";

// Read Vite manifest to resolve hashed asset filenames for og:image.
// Manifest is only emitted when build.manifest=true in vite.config.ts.
let manifest = {};
try {
  manifest = JSON.parse(readFileSync(join(distDir, ".vite", "manifest.json"), "utf-8"));
  console.log(`Loaded Vite manifest (${Object.keys(manifest).length} entries)`);
} catch {
  console.warn("Vite manifest not found — will rely on asset-scan fallback for og:image");
}

// Pre-load the dist/public/assets directory listing for fallback resolution.
let distAssets = [];
try {
  distAssets = readdirSync(join(distDir, "assets"));
} catch {
  distAssets = [];
}

/**
 * Resolve a source-relative image path (e.g. "src/assets/trending/yeti.png")
 * to a fully-qualified production URL for og:image / twitter:image.
 *
 * Strategy (in order):
 *  1. Vite manifest lookup — key is the path relative to the Vite root.
 *  2. Asset-directory scan — find a file in dist/public/assets/ whose name
 *     starts with the original filename stem (Vite preserves the stem before
 *     the content-hash suffix, e.g. "yeti-pace-purple-royal-blue-BXk3aQ2T.png").
 *  3. Site-default og-image — logged as a warning so it's never silent.
 */
function resolveOgImage(srcPath) {
  // 1. Manifest lookup
  const entry = manifest[srcPath];
  if (entry) {
    console.log(`  [manifest] ${srcPath} → ${entry.file}`);
    return `${BASE_URL}/${entry.file}`;
  }

  // 2. Filename-stem scan of dist/public/assets/
  const filename = srcPath.split("/").pop();            // "yeti-pace-purple-royal-blue.png"
  const stem = filename.replace(/\.[^.]+$/, "");        // "yeti-pace-purple-royal-blue"
  const ext = filename.match(/\.[^.]+$/)?.[0] ?? "";   // ".png"
  const match = distAssets.find(
    (f) => f.startsWith(stem) && f.endsWith(ext)
  );
  if (match) {
    console.log(`  [asset-scan] ${srcPath} → assets/${match}`);
    return `${BASE_URL}/assets/${match}`;
  }

  // 3. Fallback — always log so this is never silently wrong
  console.warn(`  [WARN] Could not resolve og:image for "${srcPath}" — using site default`);
  return `${BASE_URL}/og-image.png`;
}

function escapeAttr(str) {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

// ── Blog post prerendering ────────────────────────────────────────────────────

const blogMeta = [
  {
    slug: "branded-food-gifts-for-business",
    pageTitle: "Branded Food Gifts: An Overlooked Marketing Opportunity | ProForma MVP Marketing",
    metaDescription: "Discover how branded food gifts, custom packaging and edible promotional products can make your corporate gifting and marketing campaigns more memorable.",
    imageSrc: "src/assets/blog/branded-food-gifts-for-business.jpg",
    imageAlt: "Branded food gift set in burgundy and gold: a kraft gift box with ribbon, a wrapped chocolate bar, a pouch of candied nuts, cookies, chocolates and a tent card, with the headline Good Marketing Tastes Better",
  },
  {
    slug: "planning-your-2027-promotional-products-budget",
    pageTitle: "Plan Your 2027 Promotional Products Budget | ProForma MVP Marketing",
    metaDescription: "A practical guide to planning your 2027 promotional products budget: start from this year's spend, map the calendar by quarter, and avoid rush fees.",
    imageSrc: "src/assets/blog/planning-2027-promotional-products-budget.jpg",
    imageAlt: "Desk with a laptop showing a 2027 promotional budget by category and quarter, an open January 2027 planner, and a branded tumbler and notebook",
  },
  {
    slug: "smarter-promotional-products-houston",
    pageTitle: "Smarter Promotional Products in Houston | ProForma MVP Marketing",
    metaDescription: "Houston businesses are moving past \"cheapest option wins\" thinking. Here's what smarter promotional product buying looks like in 2026.",
    imageSrc: "src/assets/blog/smarter-promotional-products-houston.png",
    imageAlt: "Branded promotional products laid out for a Houston business campaign",
  },
  {
    slug: "branded-apparel-houston-teams-will-want-to-wear",
    pageTitle: "Branded Apparel Houston Teams Will Wear | ProForma MVP Marketing",
    metaDescription: "The best branded apparel is more than a shirt with a logo on it. Choose quality, versatile pieces decorated in a way people will genuinely want to wear.",
    imageSrc: "src/assets/blog/branded-apparel-houston-teams.png",
    imageAlt: "Custom branded apparel options for Houston teams including polos, hoodies, and performance wear",
  },
  {
    slug: "branded-apparel-vs-tech-gadgets",
    pageTitle: "Branded Apparel vs. Tech Gadgets | ProForma MVP Marketing",
    metaDescription: "Both branded apparel and tech gadgets have serious marketing power — but which one is right for your next campaign? The answer might surprise you.",
    imageSrc: "src/assets/blog/branded-apparel-vs-tech-gadgets.jpg",
    imageAlt: "Branded apparel and tech gadgets side by side as promotional giveaway options for Houston businesses",
  },
  {
    slug: "real-cost-of-promotional-products",
    pageTitle: "The Real Cost of Promotional Products | ProForma MVP Marketing",
    metaDescription: "Promo product costs vary widely — but when done well, branded merchandise outperforms almost every other marketing channel in cost per impression.",
    imageSrc: "src/assets/blog/real-cost-of-promotional-products.jpg",
    imageAlt: "Breakdown of promotional product costs and ROI for Houston marketing campaigns",
  },
  {
    slug: "make-onboarding-unforgettable",
    pageTitle: "Make Onboarding Unforgettable | ProForma MVP Marketing",
    metaDescription: "Onboarding is your first big chance to make employees and clients feel seen and appreciated. Here's how personalization and smart tech can transform that first impression.",
    imageSrc: "src/assets/blog/make-onboarding-unforgettable.jpg",
    imageAlt: "Personalized employee onboarding kit with branded items including apparel, tumbler, and welcome materials",
  },
  {
    slug: "planning-your-2026-promotional-marketing-spend",
    pageTitle: "2026 Promotional Marketing Spend Guide | ProForma MVP Marketing",
    metaDescription: "Strategic promotional planning separates reactive spending from intentional growth. Here's the framework we use to build campaigns that deliver real ROI.",
    imageSrc: "src/assets/blog/planning-2026-promotional-marketing.png",
    imageAlt: "2026 promotional marketing planning guide with budget framework and campaign calendar",
  },
  {
    slug: "is-your-workwear-keeping-up-with-your-workplace",
    pageTitle: "Is Your Workwear Keeping Up? | ProForma MVP Marketing",
    metaDescription: "Safety requirements for workwear vary by job, hazard, and industry, and change over time. Here's how to know if your uniform program still fits.",
    imageSrc: "src/assets/blog/is-your-workwear-keeping-up-with-your-workplace.png",
    imageAlt: "Female industrial worker in FR coveralls, hard hat, and safety glasses representing workplace-appropriate protective workwear",
  },
  {
    slug: "7-fall-promo-ideas-that-fit-the-season",
    pageTitle: "7 Fall Promo Ideas That Fit the Season | ProForma MVP Marketing",
    metaDescription: "Skip the generic pumpkins-and-leaves theme. The best fall giveaways fit naturally into tailgates, fire pits, and cooler mornings. Here are seven ideas with real staying power.",
    imageSrc: "src/assets/blog/fall-promo-ideas-that-fit-the-season.jpg",
    imageAlt: "Fall promotional products flat lay including a quarter zip, beanie, camp mug, plaid blanket, bamboo cutting board, folding chair, and football",
  },
  {
    slug: "fall-corporate-apparel-in-houston",
    pageTitle: "Fall Corporate Apparel in Houston | ProForma MVP Marketing",
    metaDescription: "Fall apparel for Houston teams: the best layering pieces, what works for oil and gas, construction, manufacturing, and schools, and when to order.",
    imageSrc: "src/assets/blog/fall-corporate-apparel-in-houston.jpg",
    imageAlt: "Four Houston coworkers in quarter-zips, a vest, and a soft-shell jacket walking outside in fall sunshine with the downtown skyline behind them",
  },
  {
    slug: "unique-promotional-products-competitors-arent-using",
    pageTitle: "Unique Promotional Products Your Competitors Aren't Using | ProForma MVP Marketing",
    metaDescription: "Skip the forgettable pens and stress balls. Eight unique promotional product ideas, from tech kits to puzzles, that people actually keep.",
    imageSrc: "src/assets/blog/unique-promotional-products-eco-essentials.jpg",
    imageAlt: "Navy-branded promotional products on a sunny wooden desk: a tech pouch, watercolor set, sewing kit, seed paper card, potted seedling, bottle sling, wooden puzzle cube and collapsible pet bowl",
  },
  {
    slug: "promo-products-pro-vs-ordering-online",
    pageTitle: "Promo Products Pro vs. Ordering Online | ProForma MVP Marketing",
    metaDescription: "Ordering promo products online vs. working with a promo products pro: an honest look at cost, quality, timing, and risk, and when each one makes sense.",
    imageSrc: "src/assets/blog/promo-distributor-vs-ordering-online.jpg",
    imageAlt: "Split image: ordering a branded polo on a laptop checkout page, next to a distributor reviewing a printed proof, fabric swatches, and a production checklist",
  },
];

// Pull FAQ pairs (an H3 question followed by a paragraph answer) from a post's
// "Frequently Asked Questions" section, for FAQPage structured data.
function postFaqs(slug) {
  const post = posts.find((p) => p.slug === slug);
  if (!post) return [];
  const plain = (t) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
  const start = post.content.findIndex((b) => b.type === "heading" && b.level === 2 && /frequently asked questions/i.test(b.text));
  if (start === -1) return [];
  const faqs = [];
  for (let i = start + 1; i < post.content.length; i++) {
    const b = post.content[i];
    if (b.type === "heading" && b.level === 2) break;
    const next = post.content[i + 1];
    if (b.type === "heading" && b.level === 3 && next?.type === "paragraph") faqs.push({ q: plain(b.text), a: plain(next.text) });
  }
  return faqs;
}

for (const post of blogMeta) {
  // Scheduled for a later date: no page until it goes live.
  if (!posts.some((p) => p.slug === post.slug)) {
    console.log(`Skipped /blog/${post.slug} (scheduled, not live yet)`);
    continue;
  }
  const canonical = `${BASE_URL}/blog/${post.slug}`;
  const ogImage = post.imageSrc ? resolveOgImage(post.imageSrc) : `${BASE_URL}/og-image.png`;

  let html = baseHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(post.pageTitle)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeAttr(post.metaDescription)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escapeAttr(post.pageTitle)}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escapeAttr(post.metaDescription)}" />`)
    .replace(/<meta property="og:url"[^>]*>[\n]?/, "")
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${ogImage}" />`)
    .replace(/<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="${escapeAttr(post.imageAlt)}" />`)
    .replace(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="article" />`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${escapeAttr(post.pageTitle)}" />`)
    .replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${escapeAttr(post.metaDescription)}" />`)
    .replace(/<meta name="twitter:image"[^>]*>(?!\:)/, `<meta name="twitter:image" content="${ogImage}" />`)
    .replace(/<meta name="twitter:image:alt"[^>]*>/, `<meta name="twitter:image:alt" content="${escapeAttr(post.imageAlt)}" />`);

  // Inject og:url after og:type if not already present
  if (!html.includes('property="og:url"')) {
    html = html.replace(
      /<meta property="og:type"[^>]*>/,
      `<meta property="og:type" content="article" />\n    <meta property="og:url" content="${canonical}" />`
    );
  }

  const faqs = postFaqs(post.slug);
  if (faqs.length) {
    html = injectJsonLd(html, [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ]);
  }

  mkdirSync(join(distDir, "blog", post.slug), { recursive: true });
  writeFileSync(join(distDir, "blog", post.slug, "index.html"), withBody(html, `/blog/${post.slug}`));
  console.log(`Pre-rendered /blog/${post.slug} → dist/public/blog/${post.slug}/index.html`);
}

// ── Capability (service) page prerendering ──────────────────────────────────

const BUSINESS_ID = `${BASE_URL}/#business`;
const AREA_SERVED = [
  "Houston, TX",
  "Katy, TX",
  "Sugar Land, TX",
  "Cypress, TX",
  "The Woodlands, TX",
  "Spring, TX",
  "Richmond, TX",
  "Rosenberg, TX",
  "Pearland, TX",
  "La Porte, TX",
  "Baytown, TX",
  "Texas City, TX",
  "Galveston, TX",
  "League City, TX",
];

// Builds a page's <head> tags (title/description/canonical/OG/Twitter) by
// replacing the homepage defaults in baseHtml — same replacements the
// blog/trending loops above do inline, factored out here since capability
// pages, the testimonials page, and the blog/trending index pages all need
// the identical treatment with no schema-specific differences.
function buildHeadHtml({ pageTitle, metaDescription, canonical, ogImage, ogImageAlt, ogType = "website" }) {
  let html = baseHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(pageTitle)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapeAttr(metaDescription)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escapeAttr(pageTitle)}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escapeAttr(metaDescription)}" />`)
    .replace(/<meta property="og:url"[^>]*>[\n]?/, "")
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${ogImage}" />`)
    .replace(/<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="${escapeAttr(ogImageAlt)}" />`)
    .replace(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${ogType}" />`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${escapeAttr(pageTitle)}" />`)
    .replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${escapeAttr(metaDescription)}" />`)
    .replace(/<meta name="twitter:image"[^>]*>(?!\:)/, `<meta name="twitter:image" content="${ogImage}" />`)
    .replace(/<meta name="twitter:image:alt"[^>]*>/, `<meta name="twitter:image:alt" content="${escapeAttr(ogImageAlt)}" />`);

  if (!html.includes('property="og:url"')) {
    html = html.replace(
      /<meta property="og:type"[^>]*>/,
      `<meta property="og:type" content="${ogType}" />\n    <meta property="og:url" content="${canonical}" />`
    );
  }
  return html;
}

// Inserts one or more JSON-LD objects into <head>, right before it closes.
function injectJsonLd(html, schemas) {
  const scripts = schemas
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join("\n    ");
  return html.replace("</head>", `${scripts}\n  </head>`);
}

const capabilityPages = [
  {
    route: "corporate-gifting",
    pageTitle: "Corporate Gifting Services | ProForma MVP Marketing",
    metaDescription: "Curated corporate gift bundles for prospecting, client appreciation, and employee recognition — sourced, branded, and delivered by ProForma MVP Marketing.",
    imageSrc: "src/assets/corporate-gifting-hero.jpg",
    imageAlt: "Personalized corporate gift box, curated and branded for a client campaign",
    serviceName: "Corporate Gifting Services",
    serviceType: "Corporate Gifting",
    // This page also has its own visible FAQ block — mirrored here so we can
    // emit FAQPage schema too. Keep in sync with the FAQ section in
    // src/pages/CorporateGifting.tsx if that copy changes.
    faqs: [
      { q: "Can I order just one gift?", a: "Yes. Whether you need a single executive gift or hundreds for a client campaign, we'll curate a solution that fits your needs." },
      { q: "Can gifts include our logo?", a: "Absolutely. We offer branded packaging, custom inserts, promotional products, and personalized touches that reflect your brand without feeling overly promotional." },
      { q: "Do you ship nationwide?", a: "Yes. We can ship directly to individual recipients or to your office for hand delivery." },
      { q: "What's the typical turnaround time?", a: "Most projects are completed within two to three weeks depending on customization and quantity. If you're working on a tight deadline, let us know and we'll recommend options that fit your timeline." },
    ],
  },
  {
    route: "trade-show-products",
    pageTitle: "Trade Show & Event Products | ProForma MVP Marketing",
    metaDescription: "Banner stands, table throws, backdrops, and attendee giveaways for Houston-area trade shows — sourced and coordinated by ProForma MVP Marketing.",
    imageSrc: "src/assets/trade-show-hero.png",
    imageAlt: "Trade show displays — banner stands, table covers, backdrops, signage and more",
    serviceName: "Trade Show & Event Products",
    serviceType: "Trade Show & Event Marketing Products",
  },
  {
    route: "branded-apparel",
    pageTitle: "Branded Apparel & Uniforms | ProForma MVP Marketing",
    metaDescription: "Corporate apparel, uniforms, and safety workwear — decorated and delivered for teams of every size by ProForma MVP Marketing in Katy, TX.",
    imageSrc: "src/assets/branded-apparel-hero.png",
    imageAlt: "Branded apparel — vests, hoodies, quarter-zips, polos, and hats with custom logos",
    serviceName: "Branded Apparel & Uniforms",
    serviceType: "Branded Apparel & Uniforms",
  },
  {
    route: "promotional-products",
    pageTitle: "Promotional Products in Houston & Katy, TX | ProForma MVP Marketing",
    metaDescription: "Branded drinkware, bags, apparel, tech, and gifts for businesses in Houston, Katy, the Energy Corridor, and Sugar Land. See product types, minimums, and timing.",
    imageSrc: "src/assets/promo-products-collage.png",
    imageAlt: "Promotional products — drinkware, bags, headwear, apparel and more",
    serviceName: "Promotional Products",
    serviceType: "Promotional Products",
    faqs: promoFaqs,
  },
  {
    route: "company-stores",
    pageTitle: "Company Stores | ProForma MVP Marketing",
    metaDescription: "Custom online merch stores — powered by Proforma's ProStores™ platform — for employee apparel, recognition, and uniform programs in Houston, TX.",
    imageSrc: "src/assets/company-stores-hero.png",
    imageAlt: "Company stores — custom online branded merchandise programs",
    serviceName: "Company Store Programs",
    serviceType: "Company Store / Online Ordering Platform",
  },
  {
    route: "printing-packaging",
    pageTitle: "Printing, Signage & Packaging | ProForma MVP Marketing",
    metaDescription: "Business cards, brochures, window graphics, event signage, and custom packaging — produced for Houston-area businesses by ProForma MVP Marketing.",
    imageSrc: "src/assets/print-packaging-hero.png",
    imageAlt: "Custom business cards and print materials for Houston area businesses",
    serviceName: "Printing, Signage & Packaging",
    serviceType: "Printing, Signage & Packaging",
  },
  {
    route: "awards-recognition",
    pageTitle: "Employee Recognition & Awards | ProForma MVP Marketing",
    metaDescription: "Engraved awards, anniversary gifts, plaques, and recognition programs that make the moment land — sourced by ProForma MVP Marketing in Katy, TX.",
    imageSrc: "src/assets/awards-recognition-hero.jpg",
    imageAlt: "Custom crystal award engraved for Master Machinery Inc. — employee recognition",
    serviceName: "Employee Recognition & Awards",
    serviceType: "Employee Recognition & Awards",
  },
];

for (const page of capabilityPages) {
  const canonical = `${BASE_URL}/${page.route}`;
  const ogImage = resolveOgImage(page.imageSrc);

  let html = buildHeadHtml({
    pageTitle: page.pageTitle,
    metaDescription: page.metaDescription,
    canonical,
    ogImage,
    ogImageAlt: page.imageAlt,
  });

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.serviceName,
      serviceType: page.serviceType,
      description: page.metaDescription,
      provider: { "@id": BUSINESS_ID },
      areaServed: AREA_SERVED,
      url: canonical,
    },
  ];

  if (page.faqs) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    });
  }

  html = injectJsonLd(html, schemas);

  mkdirSync(join(distDir, page.route), { recursive: true });
  writeFileSync(join(distDir, page.route, "index.html"), withBody(html, `/${page.route}`));
  console.log(`Pre-rendered /${page.route} → dist/public/${page.route}/index.html`);
}

// ── Testimonials page prerendering ───────────────────────────────────────────

// Mirrors the review list in src/pages/TestimonialsPage.tsx — keep in sync if
// that copy changes. All 14 are genuine 5-star Google reviews (confirmed by
// the site owner); reviewCount below reflects the real, current Google
// Business Profile total (5.0 average, 19 reviews) rather than just the
// count of reviews quoted on this page.
const testimonialReviews = [
  { name: "Arin Ennis", quote: "Just placed my second bulk order with Proforma for my small business. Holly has been so lovely and so helpful to work with. I've been incredibly pleased with the customer service, prompt response time, and level of care during the ordering process. The products have been exactly as pictured and I look forward to more orders in the future!" },
  { name: "Mariya Richardson", quote: "Holly at Proforma MVP Marketing was fantastic to work with. I ordered logo'd bags for a trade show, and they were a huge hit with everyone who stopped by our booth. Holly was communicative, professional, and made the entire process easy from start to finish." },
  { name: "Denise Copeland", quote: "Holly/Proforma MVP Marketing are incredible! I placed a last-minute order of monogrammed golf gloves, and they were able to process and get the gloves to me way ahead of schedule. They never cease to amaze me, and the quality is always first class!" },
  { name: "Lexi Terrault", quote: "I can't say enough great things about this team! They're an absolute pleasure to work with — professional, responsive, and always deliver top-quality products. Even with rush jobs and tight deadlines, they consistently come through." },
  { name: "Julio Fuentes", quote: "Holly and her team are fantastic to work with. They are prompt, fast at communicating with you, and have a staff that works hard to make your vision become a reality." },
  { name: "Donna Struchen", quote: "I have been dealing with Proforma MVP Marketing for 3 years and have found their service and cooperation above and beyond my expectations. Their service representative is more than willing to go the extra mile to satisfy the customer." },
  { name: "Amanda Garza", quote: "Highly efficient group of people. This company is very reliable and all of their employees are super friendly as well. Above all, great prices! Highly recommend to everyone!" },
  { name: "Marie Pham", quote: "I have been doing business with this company for a few years now. They are professional, punctual and have exactly what we are looking for, for our company uniforms. Thank you for the excellent service!" },
  { name: "David Hoke", quote: "Proforma's customer service is second to none!! Their account managers are very knowledgeable, and they deliver a great product at a fair price. I would highly recommend contacting Proforma for any of your marketing needs." },
  { name: "Holly Buckels", quote: "Proforma always offers creative options. I love working with them. All of our orders have been fulfilled and delivered exactly as planned." },
  { name: "John & Susan Leonard", quote: "I've used them personally and for business. They are great for anything from promotional items for work, chocolates for holidays for clients, to wedding giveaways, etc. They are easy to work with, ship quickly and always have wonderful customer service. I will always use Proforma for all of my marketing and gift needs!" },
  { name: "Roland", quote: "Always enjoy working with Keith Leonard and everyone at Proforma. They have a huge selection of promotional products with great prices and very fast delivery." },
  { name: "Cathy Rath", quote: "The service I received was excellent, and the product I ordered — blue pens — with my business information were high quality and a very good price. I recommend Proforma MVP Marketing to any business owner who wants to get noticed." },
  { name: "ARP Materials", quote: "We've been working with Proforma for about a year. Great products and wonderful customer service. Very thorough! Thank you for the service." },
];

{
  const canonical = `${BASE_URL}/testimonials`;
  const pageTitle = "Client Reviews & Testimonials | ProForma MVP Marketing";
  const metaDescription = "See what Houston-area marketers and business owners say about working with ProForma MVP Marketing — real, verified Google reviews.";
  const ogImage = `${BASE_URL}/og-image.png`;

  let html = buildHeadHtml({
    pageTitle,
    metaDescription,
    canonical,
    ogImage,
    ogImageAlt: "ProForma MVP Marketing — Your Brand. Everywhere.",
  });

  // The review[] array only lists the 14 reviews whose full text is actually
  // visible on this page — every entry here corresponds to real, on-page
  // content. aggregateRating.reviewCount (19) is the true GBP total, which is
  // higher than the number of full reviews quoted on-page; that's expected
  // and not inflating the review[] list itself.
  const reviewSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: "Proforma MVP Marketing",
    url: BASE_URL,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5.0",
      reviewCount: "19",
    },
    review: testimonialReviews.map((t) => ({
      "@type": "Review",
      author: { "@type": "Person", name: t.name },
      reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
      reviewBody: t.quote,
    })),
  };

  html = injectJsonLd(html, [reviewSchema]);

  mkdirSync(join(distDir, "testimonials"), { recursive: true });
  writeFileSync(join(distDir, "testimonials", "index.html"), withBody(html, "/testimonials"));
  console.log("Pre-rendered /testimonials → dist/public/testimonials/index.html");
}

// ── Blog index page prerendering ──────────────────────────────────────────────
// Title/description/canonical/OG only — no schema on this index page.

const indexPages = [
  {
    route: "blog",
    pageTitle: "Blog & Insights | ProForma MVP Marketing",
    metaDescription: "Practical guides, industry trends, and strategies for branded merchandise, promotional products, and print — from ProForma MVP Marketing.",
  },
];

for (const page of indexPages) {
  const canonical = `${BASE_URL}/${page.route}`;
  const ogImage = `${BASE_URL}/og-image.png`;

  let html = buildHeadHtml({
    pageTitle: page.pageTitle,
    metaDescription: page.metaDescription,
    canonical,
    ogImage,
    ogImageAlt: "ProForma MVP Marketing — Your Brand. Everywhere.",
  });

  mkdirSync(join(distDir, page.route), { recursive: true });
  writeFileSync(join(distDir, page.route, "index.html"), withBody(html, `/${page.route}`));
  console.log(`Pre-rendered /${page.route} → dist/public/${page.route}/index.html`);
}

// ── Industry page prerendering ──────────────────────────────────────────────
// Copy lives in src/data/industries.ts (imported via the SSR bundle), so the
// visible page, the <head> and the schema all come from one source.
for (const ind of industries) {
  const route = `industries/${ind.slug}`;
  const canonical = `${BASE_URL}/${route}`;
  let html = buildHeadHtml({
    pageTitle: ind.pageTitle,
    metaDescription: ind.metaDescription,
    canonical,
    ogImage: `${BASE_URL}/og-image.png`,
    ogImageAlt: "ProForma MVP Marketing — Your Brand. Everywhere.",
  });
  html = injectJsonLd(html, [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: ind.h1,
      serviceType: `Promotional products and branded apparel for ${ind.name}`,
      description: ind.answer,
      provider: { "@id": BUSINESS_ID },
      areaServed: AREA_SERVED,
      audience: { "@type": "BusinessAudience", name: `${ind.name} organizations` },
      url: canonical,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: ind.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ]);
  mkdirSync(join(distDir, route), { recursive: true });
  writeFileSync(join(distDir, route, "index.html"), withBody(html, `/${route}`));
  console.log(`Pre-rendered /${route} → dist/public/${route}/index.html`);
}

// Industries hub
{
  const canonical = `${BASE_URL}/industries`;
  let html = buildHeadHtml({
    pageTitle: industriesHub.pageTitle,
    metaDescription: industriesHub.metaDescription,
    canonical,
    ogImage: `${BASE_URL}/og-image.png`,
    ogImageAlt: "ProForma MVP Marketing — Your Brand. Everywhere.",
  });
  html = injectJsonLd(html, [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Industries we serve",
      itemListElement: industries.map((ind, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: ind.name,
        url: `${BASE_URL}/industries/${ind.slug}`,
      })),
    },
  ]);
  mkdirSync(join(distDir, "industries"), { recursive: true });
  writeFileSync(join(distDir, "industries", "index.html"), withBody(html, "/industries"));
  console.log("Pre-rendered /industries → dist/public/industries/index.html");
}

// ── FAQ page prerendering ────────────────────────────────────────────────────
// Previously this page reused the homepage <head>, so its canonical pointed at
// the homepage and told search engines to treat it as a duplicate.
{
  const canonical = `${BASE_URL}/faq`;
  let html = buildHeadHtml({
    pageTitle: "FAQ: Promotional Products & Branded Apparel | ProForma MVP Marketing",
    metaDescription: "Answers on products, FR and hi-vis safety apparel, company stores, minimums, turnaround times, and quotes from ProForma MVP Marketing in Katy, TX.",
    canonical,
    ogImage: `${BASE_URL}/og-image.png`,
    ogImageAlt: "ProForma MVP Marketing — Your Brand. Everywhere.",
  });
  html = injectJsonLd(html, [faqSchema]);
  mkdirSync(join(distDir, "faq"), { recursive: true });
  writeFileSync(join(distDir, "faq", "index.html"), withBody(html, "/faq"));
  console.log("Pre-rendered /faq → dist/public/faq/index.html");
}

// ── About page prerendering ──────────────────────────────────────────────────
{
  const canonical = `${BASE_URL}/about`;
  const metaDescription = "Meet Holly Spillers and Proforma MVP Marketing, a Katy, TX promotional products, branded apparel, company store and corporate gifting company serving Greater Houston.";
  let html = buildHeadHtml({
    pageTitle: "About Us | ProForma MVP Marketing, Katy TX",
    metaDescription,
    canonical,
    ogImage: `${BASE_URL}/og-image.png`,
    ogImageAlt: "ProForma MVP Marketing — Your Brand. Everywhere.",
  });
  html = injectJsonLd(html, [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About Proforma MVP Marketing",
      url: canonical,
      description: metaDescription,
      about: { "@id": BUSINESS_ID },
    },
  ]);
  mkdirSync(join(distDir, "about"), { recursive: true });
  writeFileSync(join(distDir, "about", "index.html"), withBody(html, "/about"));
  console.log("Pre-rendered /about → dist/public/about/index.html");
}

// ── Homepage prerendering ────────────────────────────────────────────────────
// Written last because every page above is built from the empty index.html.
writeFileSync(join(distDir, "index.html"), withBody(baseHtml, "/"));
console.log("Pre-rendered / → dist/public/index.html");

// ── Sitemap ──────────────────────────────────────────────────────────────────
// <lastmod> must be the date a page's content really changed. Stamping every
// URL with the build date tells search engines and AI crawlers that everything
// changed on every deploy, which teaches them to ignore the field.
//
// - Blog posts: the post's own published date from src/data/posts.ts.
// - /blog: the newest post's date.
// - Other pages: the last git commit that touched that page's source files.
//   If the date can't be known for certain (no git, or a shallow clone that
//   doesn't reach the change), <lastmod> is left out rather than guessed.

const SRC = join(__dir, "..", "src");
const pageSources = {
  "/": ["pages/Home.tsx"],
  "/testimonials": ["pages/TestimonialsPage.tsx", "components/Testimonials.tsx"],
  "/faq": ["pages/FAQPage.tsx"],
  "/about": ["pages/AboutPage.tsx"],
  "/company-stores": ["pages/CompanyStores.tsx"],
  "/corporate-gifting": ["pages/CorporateGifting.tsx"],
  "/promotional-products": ["pages/PromotionalProducts.tsx", "data/promotionalProducts.ts"],
  "/branded-apparel": ["pages/BrandedApparel.tsx"],
  "/trade-show-products": ["pages/TradeShowProducts.tsx"],
  "/printing-packaging": ["pages/PrintingPackaging.tsx"],
  "/awards-recognition": ["pages/AwardsRecognition.tsx"],
  "/industries": ["pages/IndustriesHub.tsx", "data/industries.ts"],
  ...Object.fromEntries(
    industries.map((i) => [`/industries/${i.slug}`, ["pages/IndustryPage.tsx", "data/industries.ts"]])
  ),
};

let shallowBoundary = new Set();
let gitOk = true;
try {
  const shallowFile = execFileSync("git", ["rev-parse", "--git-path", "shallow"], { cwd: SRC, encoding: "utf-8" }).trim();
  const abs = isAbsolute(shallowFile) ? shallowFile : join(SRC, shallowFile);
  if (existsSync(abs)) shallowBoundary = new Set(readFileSync(abs, "utf-8").split(/\s+/).filter(Boolean));
} catch {
  gitOk = false;
}

function gitLastModified(files) {
  if (!gitOk) return null;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%H %cs", "--", ...files.map((f) => join(SRC, f))], {
      cwd: SRC,
      encoding: "utf-8",
    }).trim();
    if (!out) return null;
    const [hash, date] = out.split(" ");
    // A shallow clone's oldest commit stands in for all earlier history, so
    // its date isn't the real change date for these files.
    if (shallowBoundary.has(hash)) return null;
    return date;
  } catch {
    return null;
  }
}

// "July 1, 2026" → "2026-07-01", without a timezone shift.
function postDate(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const postDates = posts.map((p) => postDate(p.date)).filter(Boolean).sort();
const entries = [
  ...Object.entries(pageSources).map(([url, files]) => ({ url, lastmod: gitLastModified(files) })),
  { url: "/blog", lastmod: postDates[postDates.length - 1] ?? null },
  ...posts.map((p) => ({ url: `/blog/${p.slug}`, lastmod: postDate(p.date) })),
];
const allUrls = entries.map((e) => e.url);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    ({ url, lastmod }) => `  <url>
    <loc>${BASE_URL}${url}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>${url === "/" ? "weekly" : "monthly"}</changefreq>
    <priority>${url === "/" ? "1.0" : url.startsWith("/blog/") ? "0.8" : "0.7"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

writeFileSync(join(distDir, "sitemap.xml"), sitemap);

// ── Scheduled posts ──────────────────────────────────────────────────────────
// Dates only (no titles) of posts waiting to go live. The Netlify scheduled
// function reads this each morning and rebuilds the site when one is due.
writeFileSync(join(distDir, "scheduled-posts.json"), JSON.stringify({ dates: scheduledPostDates }));
console.log(`Scheduled posts → dist/public/scheduled-posts.json (${scheduledPostDates.length ? scheduledPostDates.join(", ") : "none"})`);
console.log(`Sitemap → dist/public/sitemap.xml (${allUrls.length} URLs, ${entries.filter((e) => e.lastmod).length} with dates)`);
