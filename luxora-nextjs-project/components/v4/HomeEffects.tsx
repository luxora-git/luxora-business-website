'use client';

import { useScrollReveal } from '@/lib/useScrollReveal';

/**
 * HomeEffects — the scroll-reveal hooks for pages whose sections are
 * otherwise server-rendered (homepage, full-home service page). Renders
 * nothing; the hooks query `[data-v4-reveal]` / `[data-v4-reveal-heading]`
 * in the DOM, so they work on server-rendered markup.
 *
 * Render it AFTER the page content: effects run in tree order, so this keeps
 * the original timing where the reveal hooks ran after every section's own
 * effects (they used to live in the page's client wrapper component).
 * Options are unchanged from the old HomeClient / FullHomeClient wrappers.
 */
export default function HomeEffects() {
  useScrollReveal({ selector: '[data-v4-reveal]',         threshold: 0.08, stagger: 0.06, duration: 0.7,  y: 30 });
  useScrollReveal({ selector: '[data-v4-reveal-heading]', threshold: 0.10, stagger: 0.05, duration: 0.55, y: 24 });
  return null;
}
