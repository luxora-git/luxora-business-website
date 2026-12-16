'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { createChunkLoader, useLazyComponent, usePrefetchChunk } from '@/lib/lazyChunk';
import ChunkPendingOverlay from '../common/ChunkPendingOverlay';

interface ConsultationModalContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const ConsultationModalContext = createContext<ConsultationModalContextValue | null>(null);

/**
 * The modal (and framer-motion, which only it needs here) is loaded on demand
 * so it stays out of the root layout's first-load JS. The chunk is prefetched
 * on first user intent or idle, so the first open is normally instant; a
 * failed load is retried and never crashes the page (see lib/lazyChunk).
 */
const consultationModalChunk = createChunkLoader(() => import('./ConsultationModal'));

/**
 * ConsultationModalProvider — mounted once in the root layout so every
 * page (homepage + every service page) shares the exact same modal
 * instance. Call `useConsultationModal().open()` from any CTA to trigger
 * it — there is never more than one modal implementation on the site.
 */
export function ConsultationModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  // Mounted on first open and kept mounted afterwards, so the AnimatePresence
  // exit animation and the post-close form reset keep working exactly as before.
  const [ConsultationModal, ensureModal] = useLazyComponent(consultationModalChunk);
  usePrefetchChunk(consultationModalChunk.load);

  const open = useCallback(() => {
    setIsOpen(true);
    // Load failed even after retries: drop the open request so nothing pops
    // up later; the next click tries again.
    ensureModal().then((ok) => {
      if (!ok) setIsOpen(false);
    });
  }, [ensureModal]);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);

  return (
    <ConsultationModalContext.Provider value={value}>
      {children}
      {ConsultationModal ? (
        <ConsultationModal isOpen={isOpen} onClose={close} />
      ) : (
        isOpen && <ChunkPendingOverlay onCancel={close} zIndex={300} />
      )}
    </ConsultationModalContext.Provider>
  );
}

export function useConsultationModal(): ConsultationModalContextValue {
  const ctx = useContext(ConsultationModalContext);
  if (!ctx) {
    throw new Error('useConsultationModal must be used within a ConsultationModalProvider');
  }
  return ctx;
}
