/**
 * Ad-platform tag IDs for luxora.in — the single place to fill them in.
 *
 * These are public identifiers (they ship to the browser inside the tags
 * themselves), so they live in source rather than env vars — same reasoning
 * as the GA4 ID: an env var that silently goes missing on Vercel would drop
 * conversion tracking without any build error.
 *
 * An empty string means "not set up yet": the matching tag is not rendered
 * and every tracking call for it is a no-op, so the site works unchanged
 * until each ID is filled in.
 */

/** GA4 property for luxora.in. */
export const GA_MEASUREMENT_ID = 'G-7XMCC0HDJG';

/**
 * Google Ads account tag, e.g. 'AW-123456789'.
 * From Google Ads → Goals → Conversions → (lead action) → Tag setup → "Use Google tag".
 */
export const GOOGLE_ADS_ID = 'AW-11079408130';

/**
 * Conversion label of the Google Ads "Website lead (qualified form)" action —
 * the part after the slash in send_to 'AW-123456789/AbCdEfGh'.
 */
export const GOOGLE_ADS_LEAD_LABEL = 's2D-CPeYlrgdEIK0iaMp';

/**
 * Meta (Facebook/Instagram) Pixel / dataset ID for the Luxora Interiors
 * ad account. Must be the Interiors dataset, never the Luxora Lifestyles one.
 */
export const META_PIXEL_ID = '';

/**
 * Value (INR) reported with each lead conversion, by lead grade. Lets
 * Google's and Meta's bidding favour the leads sales actually wants instead
 * of treating every form fill as equal. These are relative weights, not
 * revenue — tune them once CRM data shows real grade-to-booking rates.
 */
export const LEAD_VALUE_BY_GRADE: Record<'A' | 'B' | 'C', number> = {
  A: 5000,
  B: 1500,
  C: 200,
};
