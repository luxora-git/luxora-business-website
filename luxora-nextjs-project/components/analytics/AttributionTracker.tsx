'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { captureAttribution } from '@/lib/leads/attribution';
import { trackContactClick } from '@/lib/analytics/track';
import { META_PIXEL_ID } from '@/lib/analytics/config';

/**
 * AttributionTracker — mounted once in the root layout. Renders nothing.
 *
 *  • Captures UTM / gclid / fbclid parameters on landing (and on any later
 *    in-app navigation that carries them) so lead forms can send them along.
 *  • Reports in-app page changes to the Meta Pixel (GA4 tracks these itself
 *    through enhanced measurement).
 *  • Reports taps on phone and WhatsApp links as a secondary signal.
 */
export default function AttributionTracker() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  useEffect(() => {
    captureAttribution();
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (META_PIXEL_ID) {
      try {
        window.fbq?.('track', 'PageView');
      } catch {
        /* ignore */
      }
    }
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      const href = link?.getAttribute('href') ?? '';
      if (href.startsWith('tel:')) trackContactClick('phone');
      else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) trackContactClick('whatsapp');
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
