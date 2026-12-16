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
      {/* gtag.js is injected by a tiny inline loader (Google's own async
          pattern) rather than <Script src>, because <Script src> makes Next
          emit a high-priority <link rel="preload"> for the ~185 KB library
          that then competes with the hero image during LCP. It still loads
          at the same moment (after hydration), and the commands queued on
          dataLayer below are replayed when it arrives. */}
      <Script id="gtag-loader" strategy="afterInteractive">
        {`
          (function () {
            var s = document.createElement('script');
            s.async = true;
            s.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';
            document.head.appendChild(s);
          })();
        `}
      </Script>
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
