/**
 * Slim navigation indexes — just the slug + display name of each gallery
 * taxonomy and catalog entry the global mega menu links to.
 *
 * The navbar is on every V4 route, so importing the full content modules
 * (`gallery/categories`, `gallery/styles`, `gallery/collections` — which
 * pulls in every gallery project — `catalog/elements`, `catalog/products`)
 * shipped all of that copy in every page's JS. These lists carry only what
 * the menu renders, in the same order as the full data.
 *
 * Keep them in sync with the source files: `node scripts/check-menu-index.js`
 * fails if a slug, name or order here drifts from the full data.
 */

export interface NavIndexEntry {
  slug: string;
  /** Display name — `label` for gallery taxonomies, `title` for catalog items. */
  name: string;
}

/** Mirrors `galleryCategories` (lib/content/gallery/categories.ts): slug + label. */
export const galleryCategoryNav: NavIndexEntry[] = [
  { slug: 'living-room', name: 'Living Rooms' },
  { slug: 'bedroom', name: 'Bedrooms' },
  { slug: 'kitchen', name: 'Kitchens' },
  { slug: 'wardrobes', name: 'Wardrobes' },
  { slug: 'full-home', name: 'Full Homes' },
  { slug: 'office', name: 'Office Interiors' },
];

/** Mirrors `galleryStyles` (lib/content/gallery/styles.ts): slug + label. */
export const galleryStyleNav: NavIndexEntry[] = [
  { slug: 'contemporary', name: 'Contemporary' },
  { slug: 'modern', name: 'Modern' },
  { slug: 'luxury', name: 'Luxury' },
  { slug: 'classic', name: 'Classic' },
  { slug: 'minimal', name: 'Minimal' },
  { slug: 'scandinavian', name: 'Scandinavian' },
];

/** Mirrors `galleryCollections` (lib/content/gallery/collections.ts): slug + label. */
export const galleryCollectionNav: NavIndexEntry[] = [
  { slug: 'editors-choice', name: "Editor's Choice" },
  { slug: 'luxury-living-rooms', name: 'Luxury Living Rooms' },
  { slug: 'compact-homes', name: 'Compact Homes Under ₹20L' },
];

/** Mirrors `interiorElements` (lib/content/catalog/elements.ts): slug + title. */
export const interiorElementNav: NavIndexEntry[] = [
  { slug: 'kitchen', name: 'Kitchen' },
  { slug: 'wardrobes', name: 'Wardrobes' },
  { slug: 'living', name: 'Living' },
  { slug: 'bedroom', name: 'Bedroom' },
  { slug: 'dining', name: 'Dining' },
  { slug: 'office', name: 'Office' },
  { slug: 'bathroom', name: 'Bathroom' },
  { slug: 'lighting', name: 'Lighting' },
  { slug: 'ceilings', name: 'Ceilings' },
  { slug: 'wall-finishes', name: 'Wall Finishes' },
  { slug: 'flooring', name: 'Flooring' },
  { slug: 'doors', name: 'Doors' },
  { slug: 'windows', name: 'Windows' },
  { slug: 'kids-room', name: 'Kids Room' },
  { slug: 'balcony', name: 'Balcony' },
  { slug: 'hardware', name: 'Hardware' },
];

/** Mirrors `products` (lib/content/catalog/products.ts): slug + title. */
export const productNav: NavIndexEntry[] = [
  { slug: 'modular-kitchens', name: 'Modular Kitchens' },
  { slug: 'wardrobes-storage', name: 'Wardrobes & Storage' },
  { slug: 'tv-units-media-walls', name: 'TV Units & Media Walls' },
  { slug: 'false-ceilings-lighting', name: 'False Ceilings & Lighting' },
  { slug: 'bathroom-vanities', name: 'Bathroom Vanities' },
  { slug: 'custom-furniture', name: 'Custom Furniture' },
  { slug: 'home-automation-systems', name: 'Home Automation Systems' },
];
