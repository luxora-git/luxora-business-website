'use client';

import { useEffect, useRef } from 'react';
import { hasHydrated } from './hydrationState';

interface ScrollRevealOptions {
  /** CSS selector for elements to reveal (default: '[data-reveal]') */
  selector?: string;
  /** How far from the element's top should the trigger fire (0–1) */
  threshold?: number;
  /** Stagger delay between each matched element (seconds) */
  stagger?: number;
  /** Duration of each animation (seconds) */
  duration?: number;
  /** Initial y-offset (px) */
  y?: number;
  /** Cleanup callback */
  onCleanup?: () => void;
}

/**
 * useScrollReveal – GSAP ScrollTrigger based reveal hook.
 * Targets `selector` elements and animates them from a hidden → visible state.
 * Automatically respects prefers-reduced-motion.
 */
export function useScrollReveal({
  selector = '[data-reveal]',
  threshold = 0.1,
  stagger = 0.08,
  duration = 0.65,
  y = 28,
}: ScrollRevealOptions = {}) {
  const ctx = useRef<{ revert: () => void } | null>(null);

  useEffect(() => {
    // Respect reduced motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;

    // Server-rendered elements may already have been painted (the page fade
    // is CSS now, so content shows before hydration). Hiding ones that are
    // already in/above the viewport would make them blink (visible -> 0 ->
    // in), so on the hydration commit those are left as they are. Later
    // client-side mounts keep the original hide-then-reveal behaviour.
    // hasHydrated() is flipped by <HydrationMarker /> in the root layout, so
    // this holds even when this module first loads on a client navigation.
    const skipPaintedInView = !hasHydrated();

    async function init() {
      const gsapModule = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      const gsap = gsapModule.default;

      gsap.registerPlugin(ScrollTrigger);

      if (cancelled) return;

      const els = document.querySelectorAll(selector);
      if (!els.length) return;

      // Set initial hidden state (see skipPaintedInView above). Elements left
      // visible still sit in the timeline below, so every other element
      // keeps its original stagger slot; tweening a visible one is a no-op.
      const viewportH = window.innerHeight;
      const toHide = skipPaintedInView
        ? Array.from(els).filter((el) => {
            const r = el.getBoundingClientRect();
            // display:none (zero box) -> not painted, hide as before.
            if (r.width === 0 && r.height === 0) return true;
            return r.top >= viewportH;
          })
        : els;

      if (toHide.length) {
        gsap.set(toHide, {
          opacity: 0,
          y,
          willChange: 'opacity, transform',
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: els[0].parentElement || els[0],
          start: `top+=${Math.round(threshold * 100)}% bottom`,
          toggleActions: 'play none none reverse',
        },
      });

      tl.to(els, {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      // Drop the GPU-layer hint once the reveal has played.
      tl.eventCallback('onComplete', () => {
        gsap.set(els, { clearProps: 'willChange' });
      });

      ctx.current = { revert: () => tl.kill() };
    }

    init();

    return () => {
      cancelled = true;
      ctx.current?.revert();
    };
  }, [selector, threshold, stagger, duration, y]);
}

/**
 * useHeroParallax – subtle parallax translation on the hero background.
 * Applies a Y-offset proportional to scroll progress.
 * Respects prefers-reduced-motion.
 */
export function useHeroParallax(
  containerRef: React.RefObject<HTMLElement | null>,
  imageSelector = '[data-hero-image]',
  factor = 0.15
) {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !containerRef.current) return;

    let cancelled = false;
    let kill: (() => void) | null = null;

    async function init() {
      const gsapModule = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      const gsap = gsapModule.default;

      gsap.registerPlugin(ScrollTrigger);

      if (cancelled || !containerRef.current) return;

      const images = containerRef.current.querySelectorAll(imageSelector);
      if (!images.length) return;

      const st = ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.2,
        onUpdate: (self) => {
          const offset = self.progress * factor * 100 * (factor > 0 ? 1 : -1);
          images.forEach((img) => {
            (img as HTMLElement).style.transform = `translateY(${offset}px)`;
          });
        },
      });

      kill = () => st.kill();
    }

    init();

    return () => {
      cancelled = true;
      kill?.();
    };
  }, [containerRef, imageSelector, factor]);
}