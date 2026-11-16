import type { Metadata } from 'next';
import LpShell from '@/components/v4/lp/LpShell';
import {
  LpHero,
  LpPromise,
  LpStats,
  LpHomes,
  LpRoomsSection,
  LpTour,
  LpProcess,
  LpCompare,
  LpReviews,
  LpStudio,
  LpFaq,
  LpFinal,
  LpFooter,
} from '@/components/v4/lp/LpSections';
import { lpHeadlines, lpHomes, type LpHeadlineKey, type LpPreset } from '@/lib/content/lp/fullHomeJaipur';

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
const TITLE = 'Full Home Interiors in Jaipur, Designed and Built by One Team | Luxora';
const DESCRIPTION =
  'Full home interiors for apartments, independent houses, villas and renovations in Jaipur. Every room designed in 3D. Free site visit.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  // Set explicitly so the root layout's site-wide description is not inherited here.
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/lp/interior-design-jaipur', type: 'website' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: '/services/full-home-interior-design' },
};

const KEYS: LpHeadlineKey[] = ['villa', 'apartment', 'renovation'];

export default function InteriorDesignJaipurLandingPage({ searchParams }: { searchParams?: { h?: string | string[] } }) {
  const raw = Array.isArray(searchParams?.h) ? searchParams?.h[0] : searchParams?.h;
  const key: LpHeadlineKey = KEYS.includes(raw as LpHeadlineKey) ? (raw as LpHeadlineKey) : 'default';
  const preset: LpPreset | undefined = key === 'default' ? undefined : lpHomes.find((h) => h.key === key)?.preset;

  return (
    <LpShell preset={preset}>
      <LpHero headline={lpHeadlines[key]} />
      <LpPromise />
      <LpStats />
      <LpHomes />
      <LpRoomsSection />
      <LpTour />
      <LpProcess />
      <LpCompare />
      <LpReviews />
      <LpStudio />
      <LpFaq />
      <LpFinal />
      <LpFooter />
    </LpShell>
  );
}
