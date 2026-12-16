import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo/metadata';
// Direct per-file imports (not the '@/components/v4' barrel) so the client
// bundle only pulls in the modules this page actually renders.
import V4Navbar from '@/components/v4/V4Navbar';
import V4HeroSection from '@/components/v4/V4HeroSection';
import V4ServicesSection from '@/components/v4/V4ServicesSection';
import V4ProcessSection from '@/components/v4/V4ProcessSection';
import V4PremiumTrustSection from '@/components/v4/V4PremiumTrustSection';
import V4BeforeAfterSection from '@/components/v4/V4BeforeAfterSection';
import V4DesignGallerySection from '@/components/v4/V4DesignGallerySection';
import V4PortfolioShowcaseSection from '@/components/v4/V4PortfolioShowcaseSection';
import V4VirtualWalkthroughSection from '@/components/v4/V4VirtualWalkthroughSection';
import V4FurnitureCollectionSection from '@/components/v4/V4FurnitureCollectionSection';
import V4SmartLivingSection from '@/components/v4/V4SmartLivingSection';
import V4TestimonialsSection from '@/components/v4/V4TestimonialsSection';
import V4FooterSection from '@/components/v4/V4FooterSection';
import V4SmoothScroll from '@/components/v4/V4SmoothScroll';
import GlobalClosingCTA from '@/components/v4/common/GlobalClosingCTA';
import HomeEffects from '@/components/v4/HomeEffects';

export const metadata: Metadata = buildMetadata({
  // Homepage leads with the master brand "Luxora". The established name
  // "Luxora Interiors" is preserved in the description and Organization schema.
  title: { absolute: 'Luxora — Interior Designers in Jaipur' },
  description:
    'Luxora Interiors (Luxora) is a Jaipur interior design studio crafting premium residential and commercial spaces — full-home interiors, modular kitchens, wardrobes, home automation and end-to-end execution. Book a free design consultation.',
  path: '/',
});

// Stacking layer — gives the bonito.in section-over-section scroll effect
function Layer({ children, z }: { children: React.ReactNode; z: number }) {
  return (
    <div style={{ position: 'relative', zIndex: z }}>
      {children}
    </div>
  );
}

/**
 * Homepage — a server component that composes the sections itself. Sections
 * with state/handlers are their own client islands ('use client' in their
 * files); static ones (PremiumTrust, DesignGallery, PortfolioShowcase,
 * GlobalClosingCTA) render on the server and ship no component JS.
 */
export default function Page() {
  return (
    <>
      {/*
        Single, stable, semantic H1 for the homepage. The visible hero
        (V4HeroSection) uses large rotating brand messaging that changes per
        slide, so its display text is intentionally not the document H1 — this
        one truthful heading gives search engines and screen readers a stable
        understanding of the page. Visually hidden (sr-only), fully accessible.
      */}
      <h1 className="sr-only">
        Luxora — Premium Interior Designers in Jaipur
      </h1>
      {/* useScrollReveal drives gsap ScrollTrigger here, so keep Lenis synced to it. */}
      <V4SmoothScroll syncScrollTrigger />
      {/* CSS page-mount fade (.v4-page-fade in globals.css) — same .4s easeOut
          as the old framer motion.div, but paints before hydration. */}
      <div
        className="v4-page-fade"
        style={{ minHeight: '100vh', backgroundColor: '#F5EFE6' }}
      >
        <V4Navbar />

        {/* Hero — base layer, not sticky */}
        <V4HeroSection />

        {/* All sections stack over each other as user scrolls */}
        <Layer z={10}><V4ServicesSection /></Layer>
        <Layer z={11}><V4ProcessSection /></Layer>
        <Layer z={13}><V4PremiumTrustSection /></Layer>
        <Layer z={13.5}><V4BeforeAfterSection /></Layer>
        <Layer z={14}><V4DesignGallerySection /></Layer>
        <Layer z={14.5}><V4PortfolioShowcaseSection /></Layer>
        <Layer z={15}><V4VirtualWalkthroughSection /></Layer>
        <Layer z={16}><V4FurnitureCollectionSection /></Layer>
        <Layer z={17}><V4SmartLivingSection /></Layer>
        <Layer z={18}><V4TestimonialsSection /></Layer>
        <Layer z={19}>
          <GlobalClosingCTA
            eyebrow="Start Your Journey"
            title="Ready To Transform"
            titleItalic="Your Dream Space?"
            description="Book a free site visit and consultation — no obligation, no pressure, just a clear plan for your home."
            image="/img/General/hero-banner-living-1.webp"
            imageAlt="Fully styled luxury living room in a completed Luxora home"
          />
        </Layer>
        <Layer z={20}><V4FooterSection /></Layer>
      </div>
      {/* Scroll-reveal hooks (renders nothing). Kept after the content so the
          hooks' effects still run after the sections' own effects, as they
          did when they lived in the old HomeClient wrapper. */}
      <HomeEffects />
    </>
  );
}
