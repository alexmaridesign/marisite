import type { Metadata } from "next";
import { CaseDialog } from "@/components/case-dialog/CaseDialog";
import { BriefDialog } from "@/components/brief/BriefDialog";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { Contact } from "@/components/home/Contact";
import { Hero } from "@/components/home/Hero";
import { LiquidFilter } from "@/components/home/LiquidFilter";
import { PageBehavior } from "@/components/home/PageBehavior";
import { Pricing } from "@/components/home/Pricing";
import { ProcessSection } from "@/components/home/ProcessSection";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/metadata";
import { jsonLd } from "@/components/home/json-ld";

const title = "Мари — бренд-дизайнер";
const ogDescription = "Айдентика, упаковка и визуальные системы для брендов.";
const ogImageAlt = "Обложка портфолио Мари: фирменный знак и карточки Pinhead и Sofacinic.";
const ogImage = `${SITE_URL}/assets/og-mari-v1.jpg`;

const base = pageMetadata({
  title,
  description: "Портфолио Мари Алекс: я создаю айдентику, кампании и цифровое направление для брендов.",
  path: "/",
});

export const metadata: Metadata = {
  ...base,
  openGraph: {
    ...base.openGraph,
    description: ogDescription,
    images: [{ url: ogImage, type: "image/jpeg", width: 1200, height: 630, alt: ogImageAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: ogDescription,
    images: [{ url: ogImage, alt: ogImageAlt }],
  },
};

// Runs before the first paint, ahead of hydration. Opened from a case page: show only the case,
// the page behind it stays hidden. motion-ready hides the .reveal blocks until they appear,
// so the first screen does not show, vanish and fade in again.
const beforePaintScript = `var c=document.documentElement.classList;if(/[?&]from=/.test(location.search)&&location.hash.indexOf("#case/")===0)c.add("case-from-section");if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)c.add("motion-ready");`;

export default function HomePage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: beforePaintScript }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LiquidFilter />
      <main className="site">
        <Hero />
        <Pricing />
        <ProcessSection />
        <Contact />
        <SiteFooter reveal />
      </main>
      <CaseDialog />
      <BriefDialog />
      <PageBehavior />
    </>
  );
}
