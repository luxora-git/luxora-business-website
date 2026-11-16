'use client';

import { useEffect, useRef } from 'react';
import LpLeadForm from './LpLeadForm';
import { useBrief } from './LpBrief';

/**
 * LpFormSheet — the form in a bottom sheet (mobile) or centred dialog
 * (desktop), opened only when the visitor taps a "Book a free site visit"
 * control. Never opens on load, on a timer or on exit intent.
 *
 * Built on <dialog> + showModal(): the browser provides the focus trap,
 * Esc to close and inert background. Focus returns to the trigger on close.
 */
export default function LpFormSheet() {
  const { sheetOpen, closeSheet, pushOverlay, popOverlay } = useBrief();
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  /** True when the current pointer press started on the backdrop itself. */
  const pressOnBackdrop = useRef(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (sheetOpen && !d.open) {
      trigger.current = document.activeElement as HTMLElement | null;
      d.showModal();
      document.documentElement.classList.add('lp-locked');
      pushOverlay();
    } else if (!sheetOpen && d.open) {
      d.close();
    }
  }, [sheetOpen, pushOverlay]);

  const onClose = () => {
    document.documentElement.classList.remove('lp-locked');
    popOverlay();
    closeSheet();
    // The trigger may be the sticky bar, which is visibility:hidden until the
    // overlay count re-renders; focus it on the next frames, once it is visible.
    const t = trigger.current;
    requestAnimationFrame(() => requestAnimationFrame(() => t?.focus?.({ preventScroll: true })));
  };

  return (
    <dialog
      ref={ref}
      className="lp-sheet"
      aria-label="Book a free site visit"
      onClose={onClose}
      onPointerDown={(e) => {
        pressOnBackdrop.current = e.target === ref.current;
      }}
      onClick={(e) => {
        // Close only when the press both started and ended on the backdrop, so a
        // text-selection drag that ends outside the panel does not close the form.
        if (e.target === ref.current && pressOnBackdrop.current) ref.current?.close();
        pressOnBackdrop.current = false;
      }}
    >
      <div className="lp-sheet__panel">
        <div className="lp-sheet__grip" aria-hidden="true" />
        <button type="button" className="lp-sheet__close" onClick={() => ref.current?.close()}>
          Close
        </button>
        {sheetOpen && <LpLeadForm placement="sheet" />}
      </div>
    </dialog>
  );
}
