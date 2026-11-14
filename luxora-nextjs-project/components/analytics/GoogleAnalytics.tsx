import Script from 'next/script';
import { GA_MEASUREMENT_ID, GOOGLE_ADS_ID } from '@/lib/analytics/config';

/**
 * GoogleAnalytics — the gtag.js tag, rendered once from the root layout so
 * every route in the app is covered without per-page wiring. Configures the
 * GA4 property and, once GOOGLE_ADS_ID is filled in (lib/analytics/config.ts),
 * the Google Ads account on the same tag so lead conversions can be sent to
 * it (see lib/analytics/track.ts).
 *
 * Strategy: `afterInteractive`, not `beforeInteractive`. Google's own snippet
 * says "immediately after <head>", but in the App Router a raw <script> in the
 * head causes a hydration mismatch, and `beforeInteractive` blocks hydration
 * for a script that does not need to run that early. `afterInteractive` is what
 * the Next.js docs and `@next/third-parties` both use for GA — the initial
 * page_view still fires correctly.
 *
 * Development is excluded so localhost traffic never reaches the property.
 * Remove the NODE_ENV guard if you need to verify the tag under `npm run dev`.
 */
export default function GoogleAnalytics() {
  if (process.env.NODE_ENV !== 'production') return null;

  const adsConfig = GOOGLE_ADS_ID ? `gtag('config', '${GOOGLE_ADS_ID}');` : '';

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());

          gtag('config', '${GA_MEASUREMENT_ID}');
          ${adsConfig}
        `}
      </Script>
    </>
  );
}
