import type { Metadata } from 'next';
import LpShell from '@/components/v4/lp/LpShell';
import {
  LpHero,
  LpPromise,
  LpStats,
  LpHomes,
  LpGallerySection,
  LpTour,
  LpProcess,
  LpCompare,
  LpReviews,
  LpStudio,
  LpFaq,
  LpFinal,
  LpFooter,
} from '@/components/v4/lp/LpSections';
import { lpHero, lpHeadlines, lpHomes, type LpHeadlineKey, type LpPreset } from '@/lib/content/lp/fullHomeJaipur';

/**
 * Google Ads landing page for full home interior design in Jaipur.
 *
 * Kept out of search results (noindex) because it exists only for paid
 * traffic and repeats content from /services/full-home-interior-design.
 * No site navigation: the only ways out are the form, a call or WhatsApp.
 *
 * `?h=villa|apartment|renovation` picks a headline (and form preset) that
 * matches the ad group. Any other value falls back to the default; the raw
 * query value is never rendered.
 */
const TITLE = 'Interior Designers in Jaipur for Full Homes | Luxora Interiors';
const DESCRIPTION =
  'Interior designers in Jaipur for full home interiors: apartments, villas and complete renovations, every room designed in 3D. Book a free site visit.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  // Set explicitly so the root layout's site-wide description is not inherited here.
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/lp/interior-design-jaipur', type: 'website', images: [{ url: lpHero.desktop.src }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [lpHero.desktop.src] },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: '/services/full-home-interior-design' },
};

/** Render ad clicks in Mumbai (Vercel bom1) instead of the default US region. */
export const preferredRegion = 'bom1';

const KEYS: LpHeadlineKey[] = ['villa', 'apartment', 'renovation'];

export default function InteriorDesignJaipurLandingPage({ searchParams }: { searchParams?: { h?: string | string[] } }) {
  const raw = Array.isArray(searchParams?.h) ? searchParams?.h[0] : searchParams?.h;
  const key: LpHeadlineKey = KEYS.includes(raw as LpHeadlineKey) ? (raw as LpHeadlineKey) : 'default';
  const preset: LpPreset | undefined = key === 'default' ? undefined : lpHomes.find((h) => h.key === key)?.preset;

  return (
    <LpShell preset={preset}>
      <LpHero headline={lpHeadlines[key]} />
      <LpHomes />
      <LpGallerySection />
      <LpReviews />
      <LpPromise />
      <LpStats />
      <LpTour />
      <LpProcess />
      <LpCompare />
      <LpStudio />
      <LpFaq />
      <LpFinal />
      <LpFooter />
    </LpShell>
  );
}
