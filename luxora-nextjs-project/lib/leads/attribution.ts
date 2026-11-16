/**
 * Lead attribution — where a lead came from (which ad platform, campaign,
 * keyword, click ID). Captured in the browser on landing, sent with every
 * lead form, and written to Bitrix24 so sales can see each lead's source and
 * we can later upload closed-loop conversions (gclid / fbclid) back to
 * Google Ads and Meta.
 *
 * This module is shared: the browser half (capture/read) only touches
 * `window` inside functions, and the server half (sanitize/describe) is pure.
 */

export const ATTRIBUTION_PARAM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
  'fbclid',
] as const;

type ParamKey = (typeof ATTRIBUTION_PARAM_KEYS)[number];

export type LeadAttribution = Partial<Record<ParamKey, string>> & {
  /** First page of the session that carried the attribution, path + query. */
  landing_page?: string;
  /** External referrer host at landing, if any. */
  referrer?: string;
  /** ISO timestamp the attribution was captured. */
  captured_at?: string;
  /** Short visitor reference (e.g. LX-7F3A2C), also put in WhatsApp prefills so a chat can be matched to its source. */
  ref?: string;
};

const STORAGE_KEY = 'luxora_attribution_v1';
/** Ad clicks older than this no longer get credit for a lead. */
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const MAX_VALUE_LENGTH = 300;

/* ── Browser ─────────────────────────────────────────────────────── */

function readStored(): LeadAttribution | undefined {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as LeadAttribution;
    const age = parsed.captured_at ? Date.now() - Date.parse(parsed.captured_at) : Infinity;
    if (age <= MAX_AGE_MS) return parsed;
    window.localStorage.removeItem(STORAGE_KEY);
    return undefined;
  } catch {
    return undefined;
  }
}

function writeStored(value: LeadAttribution): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* storage blocked (private mode etc.) — attribution is best-effort */
  }
}

function externalReferrerHost(): string | undefined {
  try {
    if (!document.referrer) return undefined;
    const host = new URL(document.referrer).hostname;
    return host && host !== window.location.hostname ? host : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Records the current URL's ad/campaign parameters. Last paid click wins:
 * a visit carrying UTM or click-ID params replaces what was stored; a visit
 * without them keeps the earlier ad click (so someone who clicks an ad today
 * and comes back directly tomorrow is still credited to the ad). A plain
 * organic/referral visit is only recorded when nothing is stored yet.
 */
export function captureAttribution(): void {
  if (typeof window === 'undefined') return;

  const params = new URLSearchParams(window.location.search);
  const fromUrl: LeadAttribution = {};
  for (const key of ATTRIBUTION_PARAM_KEYS) {
    const value = params.get(key);
    if (value) fromUrl[key] = value.slice(0, MAX_VALUE_LENGTH);
  }

  const referrer = externalReferrerHost();
  const hasParams = Object.keys(fromUrl).length > 0;

  if (hasParams) {
    writeStored({
      ...fromUrl,
      landing_page: (window.location.pathname + window.location.search).slice(0, MAX_VALUE_LENGTH),
      referrer,
      captured_at: new Date().toISOString(),
    });
  } else if (!readStored() && referrer) {
    writeStored({
      landing_page: window.location.pathname.slice(0, MAX_VALUE_LENGTH),
      referrer,
      captured_at: new Date().toISOString(),
    });
  }
}

const REF_KEY = 'luxora_ref_v1';

/**
 * A short, random, per-browser reference such as "LX-7F3A2C". It contains
 * no personal data, so it is safe to put in a WhatsApp prefill; the same ref
 * is sent with form leads, letting sales match a WhatsApp chat to the ad
 * source recorded for that browser.
 */
export function getVisitorRef(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(REF_KEY);
    if (existing && /^LX-[0-9A-F]{6}$/.test(existing)) return existing;
    const bytes = new Uint8Array(3);
    window.crypto.getRandomValues(bytes);
    const ref = `LX-${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    window.localStorage.setItem(REF_KEY, ref);
    return ref;
  } catch {
    return '';
  }
}

/** The stored attribution to send with a lead (always carrying the visitor ref). */
export function getAttribution(): LeadAttribution | undefined {
  if (typeof window === 'undefined') return undefined;
  const ref = getVisitorRef() || undefined;
  const stored = readStored();
  if (!stored && !ref) return undefined;
  return { ...stored, ref };
}

/* ── Server ──────────────────────────────────────────────────────── */

const ALLOWED_KEYS: readonly string[] = [...ATTRIBUTION_PARAM_KEYS, 'landing_page', 'referrer', 'captured_at', 'ref'];

/** Keeps only known keys with short string values; anything else is dropped. */
export function sanitizeAttribution(input: unknown): LeadAttribution | undefined {
  if (!input || typeof input !== 'object') return undefined;
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!ALLOWED_KEYS.includes(key) || typeof value !== 'string') continue;
    const trimmed = value.trim().slice(0, MAX_VALUE_LENGTH);
    if (trimmed) out[key] = trimmed;
  }
  return Object.keys(out).length > 0 ? (out as LeadAttribution) : undefined;
}

const META_SOURCES = new Set(['facebook', 'fb', 'instagram', 'ig', 'meta']);
/** utm_medium values that mean a paid click. Tag Meta ads with utm_medium=paid_social. */
const PAID_MEDIUMS = new Set(['cpc', 'ppc', 'paid', 'paid_social', 'paidsocial', 'paid-social']);

/** Human-readable channel, e.g. "Google Ads", "Meta Ads", "Organic (google.com)". */
export function describeChannel(attr: LeadAttribution | undefined): string {
  if (!attr) return 'Direct / Unknown';
  const source = attr.utm_source?.toLowerCase();
  const medium = attr.utm_medium?.toLowerCase();

  if (attr.gclid || attr.gbraid || attr.wbraid || (source === 'google' && (medium === 'cpc' || medium === 'paid'))) {
    return 'Google Ads';
  }
  if (attr.fbclid || (source && META_SOURCES.has(source))) {
    // Facebook/Instagram add fbclid to organic links too, so only a paid
    // utm_medium proves an ad click.
    if (medium && PAID_MEDIUMS.has(medium)) return 'Meta Ads';
    if (medium === 'organic' || medium === 'social') return 'Meta (organic social)';
    return 'Meta (ad or organic, untagged)';
  }
  if (source) return `Campaign: ${attr.utm_source}${attr.utm_medium ? ` / ${attr.utm_medium}` : ''}`;
  if (attr.referrer) {
    return /google\.|bing\.|duckduckgo\.|yahoo\./.test(attr.referrer)
      ? `Organic search (${attr.referrer})`
      : `Referral (${attr.referrer})`;
  }
  return 'Direct / Unknown';
}

/** Rows for the CRM note and notification email. */
export function attributionRows(attr: LeadAttribution | undefined): [string, string | undefined][] {
  return [
    ['Channel', describeChannel(attr)],
    ['Campaign', attr?.utm_campaign],
    ['Keyword / Term', attr?.utm_term],
    ['Ad / Content', attr?.utm_content],
    ['Landing Page', attr?.landing_page],
    ['Google Click ID', attr?.gclid ?? attr?.gbraid ?? attr?.wbraid],
    ['Meta Click ID', attr?.fbclid],
    ['Visitor ref', attr?.ref],
  ];
}

/**
 * Bitrix24 lead-card source fields. When an ad click arrived without UTM
 * tags (e.g. auto-tagged gclid only) the source/medium are filled from the
 * click ID so the CRM's UTM reports still group it correctly.
 */
export function bitrixSourceFields(attr: LeadAttribution | undefined): {
  sourceDescription: string;
  utm: { source?: string; medium?: string; campaign?: string; content?: string; term?: string };
} {
  const channel = describeChannel(attr);
  const isGoogleClick = Boolean(attr?.gclid || attr?.gbraid || attr?.wbraid);
  const source = attr?.utm_source ?? (isGoogleClick ? 'google' : attr?.fbclid ? 'facebook' : undefined);
  // gclid/gbraid/wbraid only exist on Google ad clicks; fbclid also appears on
  // organic Meta links, so it never implies a paid medium.
  const medium = attr?.utm_medium ?? (isGoogleClick ? 'cpc' : undefined);
  return {
    sourceDescription: [channel, attr?.utm_campaign].filter(Boolean).join(' · '),
    utm: { source, medium, campaign: attr?.utm_campaign, content: attr?.utm_content, term: attr?.utm_term },
  };
}

/** Plain-text attribution block for the Bitrix24 COMMENTS field. */
export function attributionCommentLines(attr: LeadAttribution | undefined): string[] {
  return [
    '--- Source ---',
    ...attributionRows(attr)
      .filter(([, value]) => Boolean(value))
      .map(([label, value]) => `${label}: ${value}`),
  ];
}
