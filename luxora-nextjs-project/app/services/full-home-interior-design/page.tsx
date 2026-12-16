import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo/metadata';
import JsonLd from '@/components/seo/JsonLd';
import { serviceSchema, faqSchema, breadcrumbSchema } from '@/lib/seo/schema';
import { fullHomeInteriorDesign as data } from '@/lib/content/services/fullHomeInteriorDesign';
import HomeEffects from '@/components/v4/HomeEffects';
import ServicePageShell from '@/components/v4/service/ServicePageShell';
import ServiceHero from '@/components/v4/service/ServiceHero';
import ServiceOverview from '@/components/v4/service/ServiceOverview';
import ServiceHighlights from '@/components/v4/service/ServiceHighlights';
import ServiceComparisonTable from '@/components/v4/service/ServiceComparisonTable';
import ServiceProcessTimeline from '@/components/v4/service/ServiceProcessTimeline';
import ServiceGalleryShowcase from '@/components/v4/service/ServiceGalleryShowcase';
import ServiceBeforeAfter from '@/components/v4/service/ServiceBeforeAfter';
import ServiceMaterialsFinishes from '@/components/v4/service/ServiceMaterialsFinishes';
import ServiceCostEstimatorPreview from '@/components/v4/service/ServiceCostEstimatorPreview';
import ServicePricingPackages from '@/components/v4/service/ServicePricingPackages';
import ServiceFAQ from '@/components/v4/service/ServiceFAQ';
import ServiceRelatedProjects from '@/components/v4/service/ServiceRelatedProjects';
import ServiceTestimonials from '@/components/v4/service/ServiceTestimonials';
import ServiceRelatedServices from '@/components/v4/service/ServiceRelatedServices';
import ServiceFinalCTA from '@/components/v4/service/ServiceFinalCTA';
import StickyConsultationCTA from '@/components/v4/service/StickyConsultationCTA';

const NAME = 'Full Home Interior Design';
const PATH = `/services/${data.slug}`;
const DESCRIPTION =
  'Full home interior design in Jaipur by Luxora Interiors — one accountable team for end-to-end design and execution of complete homes and villas, from concept and 3D design to modular kitchens, wardrobes, finishes and handover.';

export const metadata: Metadata = buildMetadata({
  title: 'Full Home Interior Design in Jaipur',
  description: DESCRIPTION,
  path: PATH,
  image: data.hero.image,
});

/**
 * Server component that composes the sections itself. Sections with
 * state/handlers are their own client islands ('use client' in their files);
 * the static ones (hero, overview, highlights, comparison, process, pricing,
 * related services, final CTA) render on the server and ship no component JS.
 */
export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          serviceSchema({ name: NAME, description: DESCRIPTION, path: PATH, image: data.hero.image }),
          faqSchema(data.faq.items),
          breadcrumbSchema([
            { label: 'Home', href: '/' },
            { label: 'Services', href: '/#v4-services' },
            { label: data.hero.breadcrumbLabel, href: PATH },
          ]),
        ]}
      />
      <ServicePageShell>
        <ServiceHero
          data={data.hero}
          breadcrumbItems={[
            { label: 'Home', href: '/' },
            { label: 'Services', href: '/#v4-services' },
            { label: data.hero.breadcrumbLabel },
          ]}
        />
        <ServiceOverview data={data.overview} />
        <ServiceHighlights items={data.highlights} />
        <ServiceComparisonTable data={data.comparison} />
        <ServiceProcessTimeline data={data.process} />
        <ServiceGalleryShowcase data={data.gallery} />
        {data.beforeAfter && <ServiceBeforeAfter data={data.beforeAfter} />}
        <ServiceMaterialsFinishes data={data.materials} />
        <ServiceCostEstimatorPreview data={data.costEstimator} />
        <ServicePricingPackages data={data.pricing} />
        <ServiceFAQ data={data.faq} />
        <ServiceRelatedProjects data={data.relatedProjects} />
        <ServiceTestimonials data={data.testimonials} />
        <ServiceRelatedServices data={data.relatedServices} />
        <ServiceFinalCTA data={data.finalCta} />
        <StickyConsultationCTA
          heroSectionId="v4-service-hero"
          finalCtaSectionId="v4-service-final-cta"
        />
      </ServicePageShell>
      {/* Scroll-reveal hooks (renders nothing). Kept after the content so the
          hooks' effects still run after the sections' own effects, as they
          did when they lived in the old FullHomeClient wrapper. */}
      <HomeEffects />
    </>
  );
}
