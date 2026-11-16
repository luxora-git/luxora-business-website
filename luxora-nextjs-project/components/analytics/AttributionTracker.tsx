'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { captureAttribution } from '@/lib/leads/attribution';
import { trackContactClick } from '@/lib/analytics/track';

/**
 * AttributionTracker — mounted once in the root layout. Renders nothing.
 *
 *  • Captures UTM / gclid / fbclid parameters on landing (and on any later
 *    in-app navigation that carries them) so lead forms can send them along.
 *  • Reports taps on phone and WhatsApp links as a secondary signal.
 *
 * In-app page views are not sent from here: GA4 (enhanced measurement) and
 * the Meta Pixel (history tracking) both record pushState navigations
 * themselves, so a manual PageView would double-count.
 */
export default function AttributionTracker() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution();
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      const href = link?.getAttribute('href') ?? '';
      const location = link?.getAttribute('data-contact-location') ?? undefined;
      if (href.startsWith('tel:')) trackContactClick('phone', location);
      else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) trackContactClick('whatsapp', location);
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
