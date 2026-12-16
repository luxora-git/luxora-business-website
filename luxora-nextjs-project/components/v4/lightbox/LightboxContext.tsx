'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { createChunkLoader, useLazyComponent, usePrefetchChunk } from '@/lib/lazyChunk';
import ChunkPendingOverlay from '../common/ChunkPendingOverlay';
import type { OpenLightboxOptions } from './types';

interface LightboxContextValue {
  open: (options: OpenLightboxOptions) => void;
  close: () => void;
}

const LightboxContext = createContext<LightboxContextValue | null>(null);

/**
 * The viewer is loaded on demand so it stays out of the root layout's
 * first-load JS. The chunk is prefetched on first user intent or idle, so the
 * first open is normally instant; a failed load is retried and never crashes
 * the page (see lib/lazyChunk). It only ever renders while `options` is set.
 */
const premiumLightboxChunk = createChunkLoader(() => import('./PremiumLightbox'));

/**
 * LightboxProvider — mounted once in the root layout (alongside
 * `ConsultationModalProvider`) so every page shares the exact same
 * `PremiumLightbox` instance. Call `useLightbox().open({ images, panel })`
 * from anywhere to trigger it — there is never more than one lightbox
 * implementation on the site.
 */
export function LightboxProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<OpenLightboxOptions | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const [PremiumLightbox, ensureLightbox] = useLazyComponent(premiumLightboxChunk);
  usePrefetchChunk(premiumLightboxChunk.load);

  const open = useCallback((next: OpenLightboxOptions) => {
    setOptions(next);
    setActiveIndex(next.initialIndex ?? 0);
    // Load failed even after retries: drop this open request (only if it is
    // still the current one) so nothing pops up later.
    ensureLightbox().then((ok) => {
      if (!ok) setOptions((current) => (current === next ? null : current));
    });
  }, [ensureLightbox]);
  const close = useCallback(() => setOptions(null), []);

  const value = useMemo(() => ({ open, close }), [open, close]);

  return (
    <LightboxContext.Provider value={value}>
      {children}
      {options &&
        (PremiumLightbox ? (
          <PremiumLightbox
            images={options.images}
            panel={options.panel}
            activeIndex={activeIndex}
            onNavigate={setActiveIndex}
            onClose={close}
          />
        ) : (
          <ChunkPendingOverlay onCancel={close} zIndex={300} />
        ))}
    </LightboxContext.Provider>
  );
}

export function useLightbox(): LightboxContextValue {
  const ctx = useContext(LightboxContext);
  if (!ctx) {
    throw new Error('useLightbox must be used within a LightboxProvider');
  }
  return ctx;
}
