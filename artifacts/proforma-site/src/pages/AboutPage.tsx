import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import logoHorizontalPath from "@/assets/optimized/logo-horizontal-160.webp";
import logoHorizontal2xPath from "@/assets/optimized/logo-horizontal-320.webp";
import ourAdvantage640 from "@/assets/optimized/our-advantage-640.webp";
import ourAdvantage1080 from "@/assets/optimized/our-advantage-1080.webp";
import holly480 from "@/assets/optimized/holly-spillers-480.webp";
import holly960 from "@/assets/optimized/holly-spillers-960.webp";
import SiteHeader from "@/components/SiteHeader";

// Facts on this page are also read by AI assistants and search engines.
// Keep them true and update "Page last updated" whenever any of them change
// (review count, years with Proforma, services, contact details).
const LAST_UPDATED = "December 2026";

const advantagePoints = [
  {
    title: "The Power of Proforma",
    text: "You get one responsive local contact backed by the buying power and supplier network of Proforma.",
  },
  {
    title: "Built on Real Experience",
    text: "As a former marketing director, our founder understands deadlines, brand standards, and the pressure to make the right choice the first time. We are proudly based in Katy and serve clients all across the Greater Houston area, Texas, and beyond.",
  },
  {
    title: "Strategic Sourcing",
    text: "We don't just send you a catalog of 10,000 items. We curate specific, high-impact products that align with your brand strategy and budget.",
  },
  {
    title: "Flawless Execution",
    text: "From vectorizing artwork to managing complex global shipping logistics, we handle the details so you can focus on your campaign.",
  },
  {
    title: "Proactive Timeline Management",
    text: "We plan ahead, track every milestone, and keep you informed from order to delivery. If a deadline isn't realistic, we'll tell you upfront and help determine the best path forward.",
  },
];

const quickFacts: { label: string; value: ReactNode }[] = [
  { label: "Business name", value: "Proforma MVP Marketing, an independently owned member of the Proforma network" },
  { label: "Owner", value: "Holly Spillers" },
  { label: "With Proforma since", value: "2011" },
  { label: "Location", value: "Katy, TX 77450 (meetings by appointment, no retail storefront)" },
  { label: "Hours", value: "Monday–Friday, 8 am–5 pm" },
  { label: "Service area", value: "Katy, Houston and the Greater Houston area; ships nationwide" },
  {
    label: "Services",
    value:
      "Company stores, branded apparel and uniforms, promotional products, corporate gifting, trade show displays and giveaways, print and packaging, awards and recognition",
  },
  { label: "Phone", value: <a href="tel:+12818313527" className="text-secondary hover:underline">281.831.3527</a> },
  { label: "Email", value: <a href="mailto:info@proformamvpmarketing.com" className="text-secondary hover:underline">info@proformamvpmarketing.com</a> },
  { label: "Google rating", value: <>5.0 from 19 reviews (as of {LAST_UPDATED}) · <a href="/testimonials" className="text-secondary hover:underline">Read reviews</a></> },
];

const industryLinks = [
  { href: "/industries/energy-petrochemical", label: "oil and gas" },
  { href: "/industries/manufacturing", label: "manufacturing" },
  { href: "/industries/construction-industrial", label: "construction" },
  { href: "/industries/education", label: "education" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader currentPage="about" />

      <main className="flex-grow pt-[calc(5rem+var(--strip-h,0px))] md:pt-[calc(7rem+var(--strip-h,0px))]">
        {/* Page Header */}
        <section className="bg-primary text-primary-foreground py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl">
              <div className="text-sm font-display font-semibold text-primary-foreground/60 uppercase tracking-wider mb-6">About us</div>
              <motion.h1
                className="text-4xl md:text-6xl font-extrabold leading-tight mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                Your brand. Everywhere. Handled by someone who's sat in your chair.
              </motion.h1>
              <motion.p
                className="text-lg md:text-xl text-primary-foreground/70 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Proforma MVP Marketing is a promotional products and branded merchandise company based in Katy, Texas,
                serving businesses across Greater Houston, Texas and nationwide. We help marketing, sales and HR teams with
                branded apparel and uniforms, promotional products, corporate gifts, online company stores, trade show
                materials, print and awards, from the first idea through delivery.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Meet Holly */}
        <section className="py-20 md:py-28 bg-white">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-10 md:gap-16 items-center max-w-5xl">
              <div className="mx-auto w-full max-w-[280px] md:max-w-[420px]">
                <img
                  src={holly480}
                  srcSet={`${holly480} 480w, ${holly960} 960w`}
                  sizes="(min-width: 768px) 420px, 280px"
                  width={480}
                  height={593}
                  alt="Holly Spillers, owner of Proforma MVP Marketing"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto rounded-[2.5rem] shadow-[0_0_0_6px_rgba(156,0,87,0.06),0_12px_40px_rgba(156,0,87,0.18),0_24px_64px_rgba(156,0,87,0.10)]"
                />
              </div>
              <div>
                <div className="text-xs font-display font-semibold tracking-widest uppercase text-secondary mb-4">Meet the owner</div>
                <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6 leading-tight">Holly Spillers</h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Before starting Proforma MVP Marketing, Holly was a corporate marketing director. She knows what it's like
                  to be on the buying side: tight deadlines, brand standards that can't slip, and the pressure to get it right
                  the first time. She has been with Proforma for 15 years and runs the business with a simple philosophy:
                  build relationships, not just orders. Most of her clients are marketing managers who need a partner who
                  will plan ahead, tell them the truth about timelines and take the details off their plate.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why work with us (moved from the homepage "Process" section) */}
        <section className="py-20 md:py-28 bg-background">
          <div className="max-w-screen-2xl mx-auto px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
              <div>
                <div className="text-xs font-display font-semibold tracking-widest uppercase text-secondary mb-4">Not just another vendor</div>
                <h2 className="text-3xl md:text-5xl font-bold text-primary mb-6 leading-tight">
                  Why Houston-area businesses work with us.
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-10">
                  We operate as an extension of your marketing team. No more chasing down proofs, worrying about color matching, or stressing about delivery dates.
                </p>
                <div className="space-y-6">
                  {advantagePoints.map((point, i) => (
                    <div key={point.title} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0 mt-1">
                        <span className="text-secondary font-bold text-sm">{String(i + 1).padStart(2, "0")}</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-primary mb-1">{point.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{point.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden ring-2 ring-secondary/30 shadow-[0_0_0_6px_rgba(156,0,87,0.08),0_12px_40px_rgba(156,0,87,0.30),0_24px_64px_rgba(156,0,87,0.18)]">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={ourAdvantage640}
                    srcSet={`${ourAdvantage640} 640w, ${ourAdvantage1080} 1080w`}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    alt="Proforma branded promotional products on the beach"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Who we work with */}
        <section className="py-20 md:py-28 bg-white">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl">
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-6 leading-tight">Who we work with</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We work with businesses of every size and type. We have deep experience in{" "}
                {industryLinks.map((ind, i) => (
                  <span key={ind.href}>
                    <a href={ind.href} className="text-secondary hover:underline">{ind.label}</a>
                    {i < industryLinks.length - 2 ? ", " : i === industryLinks.length - 2 ? " and " : ""}
                  </span>
                ))}{" "}
                (community colleges), including FR-rated and hi-vis apparel for field crews, safety awards, and company
                stores for multi-location teams.
              </p>
            </div>
          </div>
        </section>

        {/* Quick facts */}
        <section className="py-20 md:py-28 bg-background">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl">
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-8 leading-tight">Quick facts</h2>
              <dl className="divide-y divide-border border-y border-border">
                {quickFacts.map((f) => (
                  <div key={f.label} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-6 py-4">
                    <dt className="font-display font-semibold text-primary">{f.label}</dt>
                    <dd className="sm:col-span-2 text-muted-foreground leading-relaxed">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-sm text-muted-foreground">Page last updated: {LAST_UPDATED}</p>

              <div className="mt-12">
                <a
                  href="/#contact"
                  className="inline-flex h-14 items-center justify-center rounded-md bg-secondary px-10 text-base font-display font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-secondary/90"
                >
                  Let's Talk
                  <ArrowRight className="ml-2 w-5 h-5" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-12 border-t border-primary-foreground/10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <img src={logoHorizontalPath} srcSet={`${logoHorizontalPath} 1x, ${logoHorizontal2xPath} 2x`} alt="ProForma MVP Marketing" className="h-8 w-auto" style={{ filter: "brightness(0) invert(1)" }} />
            <p className="text-sm text-primary-foreground/50">
              &copy; {new Date().getFullYear()} ProForma MVP Marketing. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
