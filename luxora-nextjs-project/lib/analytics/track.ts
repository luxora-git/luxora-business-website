/**
 * Conversion events — one call per successful lead, fanned out to every
 * configured platform:
 *
 *   • GA4          `generate_lead` (always — GA4 is always installed)
 *   • Google Ads   `conversion` to GOOGLE_ADS_ID/GOOGLE_ADS_LEAD_LABEL (when set)
 *   • Meta Pixel   `Lead` (when META_PIXEL_ID is set)
 *
 * Fired only after the server accepted the lead. GA4 records every lead;
 * Google Ads and Meta receive only A/B-grade (qualified) leads, valued by grade. The server's requestId is passed as
 * transaction_id / eventID so a retry is never double-counted and a future
 * server-side upload (Meta Conversions API, Google offline conversions) can
 * be de-duplicated against the browser event.
 */

import { GOOGLE_ADS_ID, GOOGLE_ADS_LEAD_LABEL, LEAD_VALUE_BY_GRADE, META_PIXEL_ID } from './config';

type Gtag = (...args: unknown[]) => void;
type Fbq = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: Gtag;
    fbq?: Fbq;
  }
}

export interface LeadEventInput {
  /** 'consultation' | 'estimator' */
  formType: string;
  /** Server-assigned lead grade (A/B/C). */
  grade?: 'A' | 'B' | 'C';
  /** Server requestId, used for de-duplication. */
  eventId?: string;
  /** Extra non-personal context (project type, budget band, etc.). */
  params?: Record<string, string | undefined>;
}

export function trackLead({ formType, grade, eventId, params = {} }: LeadEventInput): void {
  if (typeof window === 'undefined') return;
  const value = grade ? LEAD_VALUE_BY_GRADE[grade] : LEAD_VALUE_BY_GRADE.C;
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => Boolean(v)));

  try {
    window.gtag?.('event', 'generate_lead', {
      form_type: formType,
      lead_grade: grade,
      value,
      currency: 'INR',
      ...clean,
    });

    // Only qualified (A/B) leads are reported to the ad platforms, so their
    // bidding learns to find ₹18L+ Jaipur homeowners rather than any form
    // fill. Every lead, C included, is still recorded in GA4 above.
    const qualified = grade === 'A' || grade === 'B';

    if (qualified && GOOGLE_ADS_ID && GOOGLE_ADS_LEAD_LABEL) {
      window.gtag?.('event', 'conversion', {
        send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`,
        value,
        currency: 'INR',
        ...(eventId ? { transaction_id: eventId } : {}),
      });
    }

    if (qualified && META_PIXEL_ID) {
      window.fbq?.(
        'track',
        'Lead',
        { value, currency: 'INR', content_category: formType, lead_grade: grade },
        eventId ? { eventID: eventId } : undefined,
      );
    }
  } catch {
    /* tracking must never break the form */
  }
}

/**
 * Phone / WhatsApp link taps — a secondary signal, never a primary conversion.
 * `location` names where on the page the tap happened (e.g. "lp_hero",
 * "floating_button"), read from the link's data-contact-location attribute.
 */
export function trackContactClick(method: 'phone' | 'whatsapp', location?: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.gtag?.('event', 'contact_click', { method, ...(location ? { contact_location: location } : {}) });
    if (META_PIXEL_ID) window.fbq?.('track', 'Contact', { method });
  } catch {
    /* ignore */
  }
}
