import { Suspense } from 'react';
import GalleryBrowser, { GalleryBrowserFallback, type GalleryBrowserProject } from './GalleryBrowser';
import GalleryGrid from './GalleryGrid';
import GalleryLoadingState from './common/GalleryLoadingState';
import { buildFacets, EMPTY_FILTER_STATE, filterProjects } from '@/lib/content/gallery/facets';
import type { GalleryProject } from '@/lib/content/gallery/types';

/**
 * Slim a project to the fields GalleryBrowser reads. Typed against the
 * GalleryBrowserProject Pick, so dropping a field the browser needs is a
 * type error, and the object literal rejects fields it doesn't need.
 */
export function toGalleryBrowserProject(p: GalleryProject): GalleryBrowserProject {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    description: p.description,
    coverImage: p.coverImage,
    meta: p.meta,
  };
}

export interface GalleryBrowserSectionProps {
  projects: GalleryProject[];
  /** Fixed category for Category pages — hides the category pill row and locks the filter. */
  lockedCategory?: string;
  /** Show the first matching result as a large `featured` card (Home page only). */
  showFeatured?: boolean;
}

/**
 * GalleryBrowserSection (server) — renders the filterable GalleryBrowser
 * with slim project props, inside the Suspense boundary its
 * useSearchParams() needs. On statically rendered pages that boundary is
 * client-rendered, so its fallback is what the HTML contains: here that is
 * the browser's own unfiltered first render (filter bar + full results
 * grid), rendered on the server, rather than a loading skeleton / nothing.
 */
export default function GalleryBrowserSection({ projects, lockedCategory, showFeatured }: GalleryBrowserSectionProps) {
  // Mirrors GalleryBrowser's first render with no query string: initial
  // filters are empty apart from the locked category.
  const unfiltered = filterProjects(projects, { ...EMPTY_FILTER_STATE, category: lockedCategory ?? null });

  // The static HTML can't see the query string. For a shared/bookmarked
  // filtered URL the unfiltered grid would be the wrong results, so an inline
  // script hides it before first paint and the page shows what it showed
  // before the server fallback existed: the 6-card skeleton on /gallery
  // (the showFeatured listing), nothing on category/style pages. Same keys
  // and truthiness as GalleryBrowser's initial state (category is ignored
  // when the page locks it). The fallback is never hydrated, so touching
  // its DOM is safe.
  const filterParams = ['style', 'propertyType', 'city', 'areaBucket', 'budgetBucket', 'q'];
  if (!lockedCategory) filterParams.unshift('category');
  const detectFiltered =
    `(function(){try{var w=document.currentScript.parentNode,p=new URLSearchParams(location.search);` +
    `if(${JSON.stringify(filterParams)}.some(function(k){return p.get(k)}))w.setAttribute('data-filtered','')}catch(e){}})()`;

  return (
    <Suspense
      fallback={
        <div data-gallery-fallback="">
          <script dangerouslySetInnerHTML={{ __html: detectFiltered }} />
          <style
            dangerouslySetInnerHTML={{
              __html:
                '[data-gallery-fallback][data-filtered]>[data-fallback-results]{display:none}' +
                '[data-gallery-fallback]:not([data-filtered])>[data-fallback-loading]{display:none}',
            }}
          />
          <div data-fallback-results="">
            <GalleryBrowserFallback facets={buildFacets(projects)} lockedCategory={lockedCategory}>
              <GalleryGrid projects={unfiltered} featuredIndex={showFeatured ? 0 : null} />
            </GalleryBrowserFallback>
          </div>
          {showFeatured && (
            <div data-fallback-loading="">
              <GalleryLoadingState count={6} />
            </div>
          )}
        </div>
      }
    >
      <GalleryBrowser
        projects={projects.map(toGalleryBrowserProject)}
        lockedCategory={lockedCategory}
        showFeatured={showFeatured}
      />
    </Suspense>
  );
}
