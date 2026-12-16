/**
 * Lead grading — an explainable A/B/C grade computed on the server from what
 * the visitor told us, so sales calls the best leads first and only
 * qualified leads are reported to the ad platforms as conversions (see
 * lib/analytics/track.ts).
 *
 * Budget and location are GATES, not points, so a low-budget lead can never
 * look "hot" just because it wants to start immediately:
 *
 *   C — Nurture: budget under ₹18L (below the Essential package), budget not
 *                given, or outside the Jaipur service area
 *   A — Hot:     ₹18L+ budget, full-home or renovation scope, starting within
 *                3 months, in Jaipur
 *   B — Warm:    ₹18L+ budget in Jaipur, but starting later or smaller scope
 *
 * Every grade carries the reasons the salesperson can read in the CRM note.
 * Revisit the rules once booked-vs-lost data from Bitrix24 shows which
 * signals actually predict a booking.
 */

export type LeadGrade = 'A' | 'B' | 'C';

export interface LeadScore {
  grade: LeadGrade;
  label: string;
  /** Kept for the CRM note: 0–3, one per qualifying signal met. */
  points: number;
  reasons: string[];
}

const GRADE_LABELS: Record<LeadGrade, string> = {
  A: 'Hot',
  B: 'Warm',
  C: 'Nurture',
};

/** Smallest budget (₹ lakh) that fits a Luxora full-home package (Essential starts at ₹18L). */
export const QUALIFIED_BUDGET_LAKH = 18;

/** Service area — Jaipur and its suburbs. */
const SERVICE_AREA_PATTERN = /jaipur|jagatpura|mansarovar|vaishali|malviya|tonk road|ajmer road|sanganer|bagru|chomu|jhotwara|vidhyadhar|bani park|raja park|c[\s-]?scheme/i;

function inServiceArea(city: string): boolean {
  if (/outside/i.test(city)) return false;
  return SERVICE_AREA_PATTERN.test(city);
}

function grade(g: LeadGrade, points: number, reasons: string[]): LeadScore {
  return { grade: g, label: GRADE_LABELS[g], points, reasons };
}

/* ── Consultation forms (modal + landing page) ───────────────────── */

/**
 * Budget options shown in the consultation forms. The bands follow the
 * package boundaries so the ₹18L qualification line never falls inside a band.
 */
export const CONSULTATION_BUDGETS: { label: string; minLakh: number }[] = [
  { label: 'Under ₹10L', minLakh: 0 },
  { label: '₹10L – ₹18L', minLakh: 10 },
  { label: '₹18L – ₹30L', minLakh: 18 },
  { label: '₹30L – ₹50L', minLakh: 30 },
  { label: '₹50L+', minLakh: 50 },
];

/** "When do you plan to start?" options; `soon` marks a start within 3 months. */
export const CONSULTATION_TIMELINES: { label: string; soon: boolean }[] = [
  { label: 'Immediately (within 1 month)', soon: true },
  { label: 'In 1–3 months', soon: true },
  { label: 'In 3–6 months', soon: false },
  { label: 'Just exploring', soon: false },
];

const LARGE_SCOPE_PROJECTS = new Set(['Full Home Interior', 'Renovation']);

export function scoreConsultationLead(input: {
  budgetRange: string;
  timeline: string;
  projectType: string;
  city: string;
}): LeadScore {
  const reasons: string[] = [];
  const budget = CONSULTATION_BUDGETS.find((b) => b.label === input.budgetRange);
  const qualifiedBudget = budget !== undefined && budget.minLakh >= QUALIFIED_BUDGET_LAKH;
  const local = inServiceArea(input.city);
  const soon = CONSULTATION_TIMELINES.find((t) => t.label === input.timeline)?.soon ?? false;
  const largeScope = LARGE_SCOPE_PROJECTS.has(input.projectType);

  reasons.push(qualifiedBudget ? `budget ${input.budgetRange} (fits a full-home package)` : `budget ${input.budgetRange || 'not given'} (below ₹${QUALIFIED_BUDGET_LAKH}L)`);
  reasons.push(local ? 'in Jaipur service area' : `outside Jaipur (${input.city}) — confirm we can serve`);
  reasons.push(soon ? `starting soon (${input.timeline})` : `starting later (${input.timeline || 'not given'})`);
  reasons.push(largeScope ? `full-home scope (${input.projectType})` : `smaller scope (${input.projectType})`);

  const points = [qualifiedBudget, soon, largeScope].filter(Boolean).length;
  if (!qualifiedBudget || !local) return grade('C', points, reasons);
  if (soon && largeScope) return grade('A', points, reasons);
  return grade('B', points, reasons);
}

/* ── Estimator ───────────────────────────────────────────────────── */

const ESTIMATOR_SOON = new Set(['immediate', '3-months']);

export function scoreEstimatorLead(input: { estimateMin: number; timeline?: string; city: string }): LeadScore {
  const reasons: string[] = [];
  const lakhs = input.estimateMin / 100_000;
  const qualifiedBudget = lakhs >= QUALIFIED_BUDGET_LAKH;
  const local = inServiceArea(input.city);
  const soon = input.timeline ? ESTIMATOR_SOON.has(input.timeline) : false;

  reasons.push(`estimate from ₹${lakhs.toFixed(1)}L${qualifiedBudget ? '' : ` (below ₹${QUALIFIED_BUDGET_LAKH}L)`}`);
  reasons.push(local ? 'in Jaipur service area' : `outside Jaipur (${input.city}) — confirm we can serve`);
  reasons.push(soon ? `starting soon (${input.timeline})` : `starting later (${input.timeline ?? 'not given'})`);

  const points = [qualifiedBudget, soon].filter(Boolean).length;
  if (!qualifiedBudget || !local) return grade('C', points, reasons);
  return grade(soon ? 'A' : 'B', points, reasons);
}

/* ── Shared ──────────────────────────────────────────────────────── */

/**
 * Normalises an Indian mobile number to its 10 digits (strips +91 / 0
 * prefixes). Returns undefined if it is not a valid Indian mobile
 * (10 digits starting 6–9).
 */
export function normalizeIndianMobile(raw: string): string | undefined {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return undefined;
  // Reject obvious junk: seven or more identical digits in a row, or a straight run.
  if (/(\d)\1{6,}/.test(digits) || digits === '9876543210' || digits === '6789012345') return undefined;
  return digits;
}
