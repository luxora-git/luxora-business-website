/**
 * Conversion events — one call per successful lead, fanned out to every
 * configured platform:
 *
 *   • GA4          `generate_lead` (always — GA4 is always installed)
 *   • Google Ads   `conversion` to GOOGLE_ADS_ID/GOOGLE_ADS_LEAD_LABEL (when set)
 *   • Meta Pixel   `Lead` (when META_PIXEL_ID is set)
 *
 * Fired only after the server accepted the lead, with a value by lead grade
 * so bidding learns which leads matter. The server's requestId is passed as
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

    if (GOOGLE_ADS_ID && GOOGLE_ADS_LEAD_LABEL) {
      window.gtag?.('event', 'conversion', {
        send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`,
        value,
        currency: 'INR',
        ...(eventId ? { transaction_id: eventId } : {}),
      });
    }

    if (META_PIXEL_ID) {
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

/** Phone / WhatsApp link taps — a secondary signal, never a primary conversion. */
export function trackContactClick(method: 'phone' | 'whatsapp'): void {
  if (typeof window === 'undefined') return;
  try {
    window.gtag?.('event', 'contact_click', { method });
    if (META_PIXEL_ID) window.fbq?.('track', 'Contact', { method });
  } catch {
    /* ignore */
  }
}
