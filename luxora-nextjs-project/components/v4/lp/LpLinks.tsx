'use client';

import { luxoraContact } from '@/lib/content/global/contact';
import { useWhatsAppHref } from '@/lib/leads/whatsapp';
import type { LpPreset } from '@/lib/content/lp/fullHomeJaipur';
import { useBrief } from './LpBrief';
import { LpPhoneIcon, LpWhatsAppIcon } from './LpIcons';

/**
 * Contact and CTA primitives for the landing page. Every call/WhatsApp link
 * carries data-contact-location (read by AttributionTracker for the
 * contact_click event); every in-page CTA carries data-cta-location.
 */

const DEFAULT_WA = 'Hi Luxora, I would like a free site visit for my home interiors.';

export function LpWhatsAppLink({
  message = DEFAULT_WA,
  location,
  className = 'lp-btn lp-btn--wa',
  icon = true,
  children,
}: {
  message?: string;
  location: string;
  className?: string;
  icon?: boolean;
  children: React.ReactNode;
}) {
  const href = useWhatsAppHref(message);
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-contact-location={location} className={className}>
      {icon && <LpWhatsAppIcon />}
      <span>{children}</span>
    </a>
  );
}

export function LpCallLink({
  location,
  className = 'lp-btn lp-btn--outline',
  icon = false,
  children,
}: {
  location: string;
  className?: string;
  icon?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <a href={luxoraContact.phone.href} data-contact-location={location} className={className}>
      {icon && <LpPhoneIcon />}
      <span>{children ?? `Call ${luxoraContact.phone.display}`}</span>
    </a>
  );
}

/** Opens the bottom sheet / dialog form. */
export function LpCtaButton({
  location,
  className = 'lp-btn lp-btn--gold',
  children,
}: {
  location: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { openSheet } = useBrief();
  return (
    <button type="button" data-cta-location={location} className={className} onClick={() => openSheet(location)}>
      {children}
    </button>
  );
}

/** Pre-fills the first form step for a home type, then opens the sheet. */
export function LpPresetButton({
  preset,
  location,
  className = 'lp-btn lp-btn--outline lp-btn--pill',
  children,
}: {
  preset: LpPreset;
  location: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { applyPreset } = useBrief();
  return (
    <button type="button" data-cta-location={location} className={className} onClick={() => applyPreset(preset, location)}>
      {children}
    </button>
  );
}
