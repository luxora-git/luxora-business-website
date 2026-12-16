import LpPage from '@/components/v4/lp/LpPage';
import { lpMetadata } from '@/lib/content/lp/lpMetadata';

/**
 * Google Ads landing page for full home interior design in Jaipur, default
 * headline. Prerendered as static HTML so ad clicks are served from Vercel's
 * edge cache instead of being rendered per request.
 *
 * `?h=villa|apartment|renovation` is rewritten (next.config.js) to the
 * matching prerendered page in ./[variant]; any other value, or none, lands
 * here. The raw query value is never rendered.
 */
export const metadata = lpMetadata;

/** Fail the build if anything ever makes this page render per request again. */
export const dynamic = 'error';
/** Regenerate daily so time-dependent text (the footer's © year) stays current
 * while the page is still served statically from the cache. */
export const revalidate = 86400;

export default function InteriorDesignJaipurLandingPage() {
  return <LpPage variant="default" />;
}
