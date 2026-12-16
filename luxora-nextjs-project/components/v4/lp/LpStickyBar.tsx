'use client';

import { useEffect, useState } from 'react';
import { useBrief } from './LpBrief';
import { LpCallLink, LpWhatsAppLink } from './LpLinks';

/**
 * LpStickyBar — mobile-only bottom bar: Call | WhatsApp | Book a free site
 * visit (opens the sheet).
 *
 * Hidden while any inline form ([data-lp-form]) is at least 20% on screen,
 * while the hero is still on screen, while the sheet or tour dialog is open,
 * and while an input has focus (so it never sits on top of the keyboard).
 */
export default function LpStickyBar() {
  const { overlays, openSheet } = useBrief();
  const [formsVisible, setFormsVisible] = useState(0);
  const [heroVisible, setHeroVisible] = useState(true);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        }
        setFormsVisible(visible.size);
      },
      { threshold: 0.2 },
    );
    const forms = document.querySelectorAll('[data-lp-form]');
    forms.forEach((f) => io.observe(f));

    const hero = document.getElementById('lp-hero');
    const heroIo = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { threshold: 0.05 });
    if (hero) heroIo.observe(hero);

    return () => {
      io.disconnect();
      heroIo.disconnect();
    };
  }, []);

  useEffect(() => {
    const isField = (el: EventTarget | null) => el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    // Derive the flag from whatever actually has focus, so a focused input that
    // is unmounted (e.g. the form switching to its thank-you) cannot leave it stuck.
    const onIn = (e: FocusEvent) => setTyping(isField(e.target));
    const onOut = () => window.setTimeout(() => setTyping(isField(document.activeElement)), 0);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);

  const show = !heroVisible && formsVisible === 0 && overlays === 0 && !typing;

  return (
    <div className={`lp-sticky ${show ? 'is-on' : ''}`} aria-hidden={!show}>
      <LpCallLink location="lp_sticky" className="lp-sticky__cell" icon>
        Call
      </LpCallLink>
      <LpWhatsAppLink location="lp_sticky" className="lp-sticky__cell lp-sticky__cell--wa">
        WhatsApp
      </LpWhatsAppLink>
      <button type="button" data-cta-location="lp_sticky" className="lp-sticky__cell lp-sticky__cell--book" onClick={() => openSheet('lp_sticky')}>
        Free site visit
      </button>
    </div>
  );
}
