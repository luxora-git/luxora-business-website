/**
 * Lead grading — a simple, explainable A/B/C score computed on the server
 * from what the visitor told us, so sales can call the best leads first and
 * the ad platforms can be fed a value per lead (see LEAD_VALUE_BY_GRADE).
 *
 *   A — Hot:     real budget, starting soon, in our service area
 *   B — Warm:    worth a call, one signal missing
 *   C — Nurture: low budget, just exploring, or outside Jaipur
 *
 * Kept deliberately simple: every point has a reason the salesperson can
 * read in the CRM note. Tune the thresholds once booked-vs-lost data from
 * Bitrix24 shows which signals actually predict a booking.
 */

export type LeadGrade = 'A' | 'B' | 'C';

export interface LeadScore {
  grade: LeadGrade;
  label: string;
  points: number;
  reasons: string[];
}

const GRADE_LABELS: Record<LeadGrade, string> = {
  A: 'Hot',
  B: 'Warm',
  C: 'Nurture',
};

/** Service area — Jaipur and its suburbs. */
const SERVICE_AREA_PATTERN = /jaipur|jagatpura|mansarovar|vaishali|malviya|tonk road|ajmer road|sanganer|bagru|chomu|jhotwara|vidhyadhar|bani park|raja park|c[\s-]?scheme/i;

function gradeFor(points: number): LeadGrade {
  if (points >= 5) return 'A';
  if (points >= 3) return 'B';
  return 'C';
}

function build(points: number, reasons: string[]): LeadScore {
  const grade = gradeFor(points);
  return { grade, label: GRADE_LABELS[grade], points, reasons };
}

function cityPoints(city: string, reasons: string[]): number {
  if (SERVICE_AREA_PATTERN.test(city)) {
    reasons.push('+1 in Jaipur service area');
    return 1;
  }
  reasons.push('+0 outside Jaipur — confirm we can serve');
  return 0;
}

/* ── Consultation modal ──────────────────────────────────────────── */

/** Budget options shown in the consultation form, with their points. */
export const CONSULTATION_BUDGETS: { label: string; points: number }[] = [
  { label: 'Under ₹5L', points: 0 },
  { label: '₹5L – ₹15L', points: 1 },
  { label: '₹15L – ₹30L', points: 2 },
  { label: '₹30L – ₹50L', points: 3 },
  { label: '₹50L+', points: 3 },
];

/** "When do you plan to start?" options, with their points. */
export const CONSULTATION_TIMELINES: { label: string; points: number }[] = [
  { label: 'Immediately (within 1 month)', points: 2 },
  { label: 'In 1–3 months', points: 2 },
  { label: 'In 3–6 months', points: 1 },
  { label: 'Just exploring', points: 0 },
];

const LARGE_SCOPE_PROJECTS = new Set(['Full Home Interior', 'Office Interior', 'Renovation']);

export function scoreConsultationLead(input: {
  budgetRange: string;
  timeline: string;
  projectType: string;
  city: string;
}): LeadScore {
  const reasons: string[] = [];
  let points = 0;

  const budget = CONSULTATION_BUDGETS.find((b) => b.label === input.budgetRange);
  points += budget?.points ?? 0;
  reasons.push(`+${budget?.points ?? 0} budget ${input.budgetRange}`);

  const timeline = CONSULTATION_TIMELINES.find((t) => t.label === input.timeline);
  points += timeline?.points ?? 0;
  reasons.push(`+${timeline?.points ?? 0} timeline ${input.timeline || 'not given'}`);

  if (LARGE_SCOPE_PROJECTS.has(input.projectType)) {
    points += 1;
    reasons.push(`+1 large scope (${input.projectType})`);
  }

  points += cityPoints(input.city, reasons);
  return build(points, reasons);
}

/* ── Estimator ───────────────────────────────────────────────────── */

const ESTIMATOR_TIMELINE_POINTS: Record<string, number> = {
  immediate: 2,
  '3-months': 2,
  '6-months': 1,
  exploring: 0,
};

export function scoreEstimatorLead(input: { estimateMin: number; timeline?: string; city: string }): LeadScore {
  const reasons: string[] = [];
  let points = 0;

  const lakhs = input.estimateMin / 100_000;
  const budgetPoints = lakhs >= 30 ? 3 : lakhs >= 15 ? 2 : lakhs >= 5 ? 1 : 0;
  points += budgetPoints;
  reasons.push(`+${budgetPoints} estimate from ₹${lakhs.toFixed(1)}L`);

  const timelinePoints = input.timeline ? ESTIMATOR_TIMELINE_POINTS[input.timeline] ?? 0 : 0;
  points += timelinePoints;
  reasons.push(`+${timelinePoints} timeline ${input.timeline ?? 'not given'}`);

  points += cityPoints(input.city, reasons);
  return build(points, reasons);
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
  return /^[6-9]\d{9}$/.test(digits) ? digits : undefined;
}
