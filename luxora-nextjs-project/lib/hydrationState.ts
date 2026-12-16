/**
 * Tracks whether the server-rendered page has finished hydrating.
 *
 * `HydrationMarker` (mounted once in the root layout) flips the flag one task
 * after the hydration commit's effects have run, so every effect that runs as
 * part of hydration sees `false` regardless of tree order, and anything
 * mounted later (client-side navigation, screen changes) sees `true` — even
 * if the module that asks was first loaded during that later navigation.
 *
 * Stored on `window` so it is shared by every chunk.
 */
const KEY = '__luxoraHydrated';

type HydrationWindow = Window & { [KEY]?: boolean };

export function hasHydrated(): boolean {
  return typeof window !== 'undefined' && (window as HydrationWindow)[KEY] === true;
}

export function markHydrated(): void {
  (window as HydrationWindow)[KEY] = true;
}
