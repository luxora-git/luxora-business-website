'use client';

import { useCallback, useEffect, useState, type ComponentType } from 'react';

/**
 * On-demand loading for overlay components (consultation modal, lightbox,
 * gallery filter drawer) that are kept out of first-load JS.
 *
 * Deliberately NOT next/dynamic / React.lazy: a lazy component whose chunk
 * request fails throws during render and caches the rejection, which with no
 * error boundary replaces the whole page with Next's client-exception screen.
 * Here a failed load is just a rejected promise: it is retried with backoff,
 * and if it still fails the caller resets its open state and the next click
 * tries again (webpack clears a failed chunk, so a later import refetches it).
 */

type ComponentModule<P> = { default: ComponentType<P> };

export interface ChunkLoader<P> {
  /** Shared, cached load promise (the prefetch and the click await the same one). */
  load: () => Promise<ComponentModule<P>>;
  /** The module if it has already loaded, else null. */
  peek: () => ComponentModule<P> | null;
}

export function createChunkLoader<P>(importer: () => Promise<ComponentModule<P>>, retries = 2): ChunkLoader<P> {
  let loaded: ComponentModule<P> | null = null;
  let pending: Promise<ComponentModule<P>> | null = null;

  const attempt = (left: number): Promise<ComponentModule<P>> =>
    importer().catch((err) => {
      if (left <= 0) throw err;
      const wait = (retries - left + 1) * 600;
      return new Promise<void>((resolve) => setTimeout(resolve, wait)).then(() => attempt(left - 1));
    });

  return {
    peek: () => loaded,
    load: () => {
      if (loaded) return Promise.resolve(loaded);
      if (!pending) {
        pending = attempt(retries).then(
          (mod) => {
            loaded = mod;
            return mod;
          },
          (err) => {
            pending = null;
            throw err;
          }
        );
      }
      return pending;
    },
  };
}

/**
 * Holds the loaded component in state. `ensure()` resolves true once it is
 * available (synchronously set in the same render batch when the chunk is
 * already in), or false if loading failed.
 */
export function useLazyComponent<P>(loader: ChunkLoader<P>) {
  const [Component, setComponent] = useState<ComponentType<P> | null>(null);

  const ensure = useCallback((): Promise<boolean> => {
    const ready = loader.peek();
    if (ready) {
      setComponent(() => ready.default);
      return Promise.resolve(true);
    }
    return loader.load().then(
      (mod) => {
        setComponent(() => mod.default);
        return true;
      },
      () => false
    );
  }, [loader]);

  return [Component, ensure] as const;
}

const INTENT_EVENTS = ['pointerdown', 'touchstart', 'keydown', 'pointerover'] as const;

/**
 * Prefetches a chunk soon after mount: on the first sign of user intent
 * (pointer/touch/key) or when the browser goes idle (at most ~2.5s), so a
 * CTA tap almost always finds the chunk already loaded.
 */
export function usePrefetchChunk(load: () => Promise<unknown>) {
  useEffect(() => {
    let done = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const cleanup = () => {
      INTENT_EVENTS.forEach((type) => window.removeEventListener(type, run, true));
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
    function run() {
      if (done) return;
      done = true;
      cleanup();
      load().catch(() => {});
    }

    INTENT_EVENTS.forEach((type) => window.addEventListener(type, run, { capture: true, passive: true }));
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      timeoutId = window.setTimeout(run, 1500);
    }

    return cleanup;
  }, [load]);
}
