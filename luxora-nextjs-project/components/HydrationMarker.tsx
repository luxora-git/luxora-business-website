'use client';

import { useEffect } from 'react';
import { markHydrated } from '@/lib/hydrationState';

/**
 * Renders nothing. Marks hydration as finished one task after the hydration
 * commit, once every effect of that commit has run (see lib/hydrationState).
 */
export default function HydrationMarker() {
  useEffect(() => {
    const t = window.setTimeout(markHydrated, 0);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
