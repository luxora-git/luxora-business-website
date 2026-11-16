import Script from 'next/script';
import { META_PIXEL_ID } from '@/lib/analytics/config';

/**
 * Meta Pixel base code — renders nothing until META_PIXEL_ID is filled in
 * (lib/analytics/config.ts). Fires the initial PageView; later in-app
 * navigations are tracked by the pixel's own history (pushState) tracking, and the Lead event by
 * lib/analytics/track.ts after a successful form submission.
 *
 * Production only, same as GoogleAnalytics.
 */
export default function MetaPixel() {
  if (process.env.NODE_ENV !== 'production' || !META_PIXEL_ID) return null;

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
        document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${META_PIXEL_ID}');
        fbq('track', 'PageView');
      `}
    </Script>
  );
}
