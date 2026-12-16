'use client';

import Image from 'next/image';
import { Showcase, SHOWCASE_CARD_BG } from '@/components/v4/showcase';
import { useLightbox } from '@/components/v4/lightbox';
import { useWhatsAppHref } from '@/lib/leads/whatsapp';
import { lpGalleryPages, type LpGalleryItem } from '@/lib/content/lp/fullHomeJaipur';
import { useBrief } from './LpBrief';

/**
 * LpDesignGallery — the homepage Design Gallery layout (paged editorial
 * mosaic, Showcase slider) for the ad landing page. Cards never navigate
 * away: each opens the site's detailed lightbox (image on one side,
 * details on the other) with landing-page actions — the bottom-sheet form
 * and WhatsApp — instead of the site modal and the price estimator.
 */

const WHY_LUXORA = [
  'One team from design to handover',
  'Every room designed in 3D before work begins',
  'Quote locked when you sign off the design',
  '150-point quality check before handover',
  '10-year structural warranty',
];

const POPUP_FAQS = [
  {
    question: 'Can you design my home in this style?',
    answer: 'Yes. Every design here was made for a real Jaipur home. Your designer adapts the layout, materials and detailing to your rooms and the way your family lives.',
  },
  {
    question: 'Do you design the whole home or single rooms?',
    answer: 'Complete homes, villas and full renovations are what we specialise in, so every room shares one idea. Tell us in the form if you only need a few rooms.',
  },
  {
    question: 'How is the cost worked out?',
    answer: 'It depends on the size of your home, the rooms you include and the materials you choose. We visit, measure and understand your brief first, then quote. Once you sign off the design, the quote is locked.',
  },
  {
    question: 'How long does a full home take?',
    answer: 'Full homes average 45 days. Every project is different, so your designer confirms your timeline when the design is signed off.',
  },
];

function Arrow() {
  return (
    <span className="lp-dg__arrow" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="#FFF8EE" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
      </svg>
    </span>
  );
}

function DesktopCard({ item, onOpen, className = '', sizes }: { item: LpGalleryItem; onOpen: () => void; className?: string; sizes: string }) {
  return (
    <button type="button" className={`lp-dg__card ${className}`} style={{ background: SHOWCASE_CARD_BG }} onClick={onOpen} aria-label={`Open ${item.title}`}>
      <span className="lp-dg__img">
        <Image src={item.image.src} alt={item.image.alt} fill sizes={sizes} quality={72} className="lp-cover" />
        <span className="lp-dg__view">View design</span>
      </span>
      <span className="lp-dg__foot">
        <span className="lp-dg__text">
          <span className="lp-dg__room">{item.room}</span>
          <span className="lp-dg__title">{item.title}</span>
        </span>
        <Arrow />
      </span>
    </button>
  );
}

function MobileCard({ item, onOpen, className = '' }: { item: LpGalleryItem; onOpen: () => void; className?: string }) {
  return (
    <button type="button" className={`lp-dgm__card ${className}`} onClick={onOpen} aria-label={`Open ${item.title}`}>
      <Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width: 640px) 33vw, 50vw" quality={70} className="lp-cover" />
      <span className="lp-dgm__shade" aria-hidden="true" />
      <span className="lp-dgm__title">{item.title}</span>
    </button>
  );
}

export default function LpDesignGallery() {
  const { open } = useLightbox();
  const { openSheet } = useBrief();
  const waHref = useWhatsAppHref('Hi Luxora, I saw your design gallery and would like a home designed like this.');

  const openItem = (item: LpGalleryItem) => {
    try {
      window.gtag?.('event', 'lp_gallery_open', { design: item.title });
    } catch {
      /* ignore */
    }
    open({
      images: [{ src: item.image.src, alt: item.image.alt }],
      panel: {
        variant: 'design',
        eyebrow: item.room,
        title: item.title,
        description: item.description,
        meta: [
          { label: 'Room', value: item.room },
          { label: 'Design', value: 'Client-approved 3D' },
          { label: 'Designed by', value: 'Luxora design team' },
          { label: 'Studio', value: 'Vaishali Nagar, Jaipur' },
        ],
        whyChoose: WHY_LUXORA,
        faqs: POPUP_FAQS,
        actions: {
          primary: { label: 'Book free site visit', onClick: () => openSheet('lp_gallery_popup') },
          secondary: { label: 'Ask on WhatsApp', href: waHref, external: true },
        },
      },
    });
  };

  return (
    <Showcase<LpGalleryItem[]>
      header={{
        eyebrow: 'DESIGN GALLERY',
        title: 'Homes designed by Luxora,',
        titleItalic: 'room by room',
        description: 'Client-approved 3D designs from our Jaipur projects. Tap any design to see the details.',
      }}
      desktopPages={lpGalleryPages.map((p) => [p])}
      mobilePages={lpGalleryPages.map((p) => [p])}
      ariaLabel="Design gallery, swipe to browse"
      renderDesktopPage={([page]) => (
        <div className="lp-dg__grid">
          <div className="lp-dg__col">
            <DesktopCard item={page[0]} onOpen={() => openItem(page[0])} className="lp-dg__card--flex" sizes="25vw" />
            <DesktopCard item={page[1]} onOpen={() => openItem(page[1])} className="lp-dg__card--flex" sizes="25vw" />
          </div>
          <DesktopCard item={page[2]} onOpen={() => openItem(page[2])} className="lp-dg__card--full" sizes="40vw" />
          <div className="lp-dg__col">
            <DesktopCard item={page[3]} onOpen={() => openItem(page[3])} className="lp-dg__card--flex" sizes="25vw" />
            <DesktopCard item={page[4]} onOpen={() => openItem(page[4])} className="lp-dg__card--flex" sizes="25vw" />
          </div>
        </div>
      )}
      renderMobilePage={([page]) => (
        <div className="lp-dgm">
          <MobileCard item={page[0]} onOpen={() => openItem(page[0])} className="lp-dgm__small lp-dgm__o1" />
          <MobileCard item={page[1]} onOpen={() => openItem(page[1])} className="lp-dgm__small lp-dgm__o2" />
          <MobileCard item={page[2]} onOpen={() => openItem(page[2])} className="lp-dgm__feature" />
          <MobileCard item={page[3]} onOpen={() => openItem(page[3])} className="lp-dgm__small lp-dgm__o4" />
          <MobileCard item={page[4]} onOpen={() => openItem(page[4])} className="lp-dgm__small lp-dgm__o5" />
        </div>
      )}
    />
  );
}
