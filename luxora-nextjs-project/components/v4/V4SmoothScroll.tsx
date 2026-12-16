'use client';

import { useEffect } from 'react';
import type LenisType from 'lenis';

export interface V4SmoothScrollProps {
  /**
   * Drive Lenis from the gsap ticker and feed its scroll events to
   * ScrollTrigger (default true). Pass `false` on pages that use no
   * ScrollTrigger / useScrollReveal: Lenis then runs on its own rAF
   * (`autoRaf`) and gsap is never imported by this component.
   */
  syncScrollTrigger?: boolean;
}

const LENIS_OPTIONS = {
  duration: 1.25,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: 'vertical' as const,
  smoothWheel: true,
  wheelMultiplier: 0.9,
  touchMultiplier: 1.5,
};

export default function V4SmoothScroll({ syncScrollTrigger = true }: V4SmoothScrollProps) {
  useEffect(() => {
    // Touch-first devices: Lenis leaves touch scrolling native anyway
    // (syncTouch is off), so skip loading it entirely. `hover: none` keeps
    // hybrid touch laptops (which have a hover-capable pointer) on Lenis.
    // Reduced motion: no smooth-scroll inertia.
    if (
      window.matchMedia('(hover: none) and (pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let cancelled = false;
    let lenis: LenisType | null = null;
    let rafId = 0;
    let removeTicker: (() => void) | null = null;

    async function initLenis() {
      const { default: Lenis } = await import('lenis');
      if (cancelled) return;

      if (!syncScrollTrigger) {
        // No ScrollTrigger on this page — Lenis drives itself.
        lenis = new Lenis({ ...LENIS_OPTIONS, autoRaf: true });
        return;
      }

      const instance = new Lenis(LENIS_OPTIONS);
      lenis = instance;

      try {
        const [{ ScrollTrigger }, { default: gsap }] = await Promise.all([
          import('gsap/ScrollTrigger'),
          import('gsap'),
        ]);
        // Unmounted while gsap was loading: cleanup already destroyed Lenis.
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        instance.on('scroll', ScrollTrigger.update);
        const tick = (time: number) => instance.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        removeTicker = () => gsap.ticker.remove(tick);
      } catch {
        if (cancelled) return;
        const raf = (time: number) => {
          instance.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
      }
    }

    initLenis();

    return () => {
      cancelled = true;
      removeTicker?.();
      removeTicker = null;
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
      lenis = null;
    };
  }, [syncScrollTrigger]);

  return null;
}
