import LpPage from '@/components/v4/lp/LpPage';
import { lpMetadata } from '@/lib/content/lp/lpMetadata';

/**
 * Prerendered headline variants of the Google Ads landing page. Ads link to
 * /lp/interior-design-jaipur?h=<variant>; next.config.js rewrites those
 * requests here, so the browser keeps the clicked URL (with its UTM/gclid
 * query) while Vercel serves this static HTML from the edge cache.
 */
type Variant = 'villa' | 'apartment' | 'renovation';
const VARIANTS: Variant[] = ['villa', 'apartment', 'renovation'];

export const metadata = lpMetadata;
export const dynamic = 'error';
/** Regenerate daily so time-dependent text (the footer's © year) stays current
 * while the page is still served statically from the cache. */
export const revalidate = 86400;
/** Only the three variants exist; any other segment is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return VARIANTS.map((variant) => ({ variant }));
}

export default function InteriorDesignJaipurVariantPage({ params }: { params: { variant: Variant } }) {
  return <LpPage variant={params.variant} />;
}
