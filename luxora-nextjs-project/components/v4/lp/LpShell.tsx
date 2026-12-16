'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { luxoraContact } from '@/lib/content/global/contact';
import { luxoraStats } from '@/lib/content/global/stats';
import type { LpPreset } from '@/lib/content/lp/fullHomeJaipur';
import { LpBriefProvider, useBrief } from './LpBrief';
import { LpCallLink, LpWhatsAppLink } from './LpLinks';
import { LpPhoneIcon, LpStars } from './LpIcons';
import LpStickyBar from './LpStickyBar';

const LpFormSheet = dynamic(() => import('./LpFormSheet'), { ssr: false });

/**
 * LpShell — the client frame around the server-rendered landing page:
 * the shared brief, the offer strip and header, the bottom sheet and the
 * mobile sticky bar.
 */
export default function LpShell({ children, preset }: { children: React.ReactNode; preset?: LpPreset }) {
  return (
    <LpBriefProvider preset={preset}>
      <LpOfferStrip />
      <LpHeader />
      {children}
      <LpFormSheet />
      <LpStickyBar />
    </LpBriefProvider>
  );
}

function LpOfferStrip() {
  return (
    <div className="lp-offer">
      <span className="lp-offer__text">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="lp-offer__icon">
          <path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
        </svg>
        <span>
          <strong>Free site visit and design consultation</strong>
          <span className="lp-offer__more"> anywhere in Jaipur</span>
        </span>
      </span>
      <LpCallLink location="lp_offer" className="lp-offer__call">
        Call {luxoraContact.phone.display}
      </LpCallLink>
    </div>
  );
}

function LpHeader() {
  const { openSheet } = useBrief();
  return (
    <header className="lp-header">
      <div className="lp-wrap lp-header__row">
        <div className="lp-header__brand">
          {/* Not a link: the landing page has no way out except the conversion paths. */}
          {/* Shown at most 40px tall (~99px wide). `sizes` makes the srcset fetch a ~256px file instead of 640/1080,
              and low priority keeps it from competing with the hero image. */}
          <Image src="/logo.png" alt="Luxora" width={500} height={203} sizes="100px" loading="eager" fetchPriority="low" className="lp-header__logo" />
          <span className="lp-header__rating">
            <LpStars />
            <strong>{luxoraStats.clientRating}</strong> Google, {luxoraStats.googleReviewCount} reviews
          </span>
        </div>
        <div className="lp-header__actions">
          <a href={luxoraContact.phone.href} data-contact-location="lp_header" className="lp-btn lp-btn--outline lp-btn--pill lp-btn--sm lp-header__phone">
            <LpPhoneIcon />
            <span className="lp-header__phonefull">{luxoraContact.phone.display}</span>
            <span className="lp-header__phoneshort">Call</span>
          </a>
          <LpWhatsAppLink
            message="Hi Luxora, I would like to discuss interior design for my home."
            location="lp_header"
            className="lp-btn lp-btn--wa lp-btn--pill lp-btn--sm"
          >
            WhatsApp
          </LpWhatsAppLink>
          <button type="button" data-cta-location="lp_header" className="lp-btn lp-btn--gold lp-btn--pill lp-btn--sm lp-header__quote" onClick={() => openSheet('lp_header')}>
            Book free site visit
          </button>
        </div>
      </div>
    </header>
  );
}
