import type { Metadata } from 'next';
import { lpHero } from './fullHomeJaipur';

/**
 * Metadata for the Google Ads landing page, shared by the default page and
 * its prerendered headline variants (/lp/interior-design-jaipur/[variant]).
 *
 * Kept out of search results (noindex) because it exists only for paid
 * traffic and repeats content from /services/full-home-interior-design.
 */
const TITLE = 'Interior Designers in Jaipur for Full Homes | Luxora Interiors';
const DESCRIPTION =
  'Interior designers in Jaipur for full home interiors: apartments, villas and complete renovations, every room designed in 3D. Book a free site visit.';

export const lpMetadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  // Set explicitly so the root layout's site-wide description is not inherited here.
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/lp/interior-design-jaipur', type: 'website', images: [{ url: lpHero.desktop.src }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [lpHero.desktop.src] },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: '/services/full-home-interior-design' },
};
