'use client';

import { useEffect, useState } from 'react';

interface ChunkPendingOverlayProps {
  /** Cancels the pending open (backdrop click / Escape). */
  onCancel: () => void;
  /** Stacking level of the overlay it stands in for. */
  zIndex?: number;
}

/**
 * Shown only while an on-demand overlay (modal, lightbox, drawer) is still
 * downloading after the visitor asked for it. It stays invisible for the
 * first 200ms, so when the chunk is already prefetched (the normal case)
 * nothing extra ever renders; on a slow connection the tap is acknowledged
 * and can be cancelled, so the overlay never pops up unexpectedly later.
 */
export default function ChunkPendingOverlay({ onCancel, zIndex = 300 }: ChunkPendingOverlayProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setVisible(true), 200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex, background: 'rgba(20,14,6,0.55)' }}
      onClick={onCancel}
    >
      <span
        className="w-9 h-9 rounded-full border-2 animate-spin"
        style={{ borderColor: 'rgba(201,162,39,0.3)', borderTopColor: '#C9A227' }}
        aria-hidden="true"
      />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
