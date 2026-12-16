import LpShell from './LpShell';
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
} from './LpSections';
import { lpHeadlines, lpHomes, type LpHeadlineKey, type LpPreset } from '@/lib/content/lp/fullHomeJaipur';

/**
 * The Google Ads landing page body. No site navigation: the only ways out
 * are the form, a call or WhatsApp.
 *
 * `variant` picks the headline (and form preset) that matches the ad group.
 * Every variant is prerendered as static HTML: the default at
 * /lp/interior-design-jaipur and the others at /lp/interior-design-jaipur/[variant].
 * The ad URLs (`?h=villa|apartment|renovation`) reach those static pages
 * through a rewrite in next.config.js, so the browser URL and its UTM/gclid
 * query stay exactly as clicked.
 */
export default function LpPage({ variant }: { variant: LpHeadlineKey }) {
  const preset: LpPreset | undefined = variant === 'default' ? undefined : lpHomes.find((h) => h.key === variant)?.preset;

  return (
    <LpShell preset={preset}>
      <LpHero headline={lpHeadlines[variant]} />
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
