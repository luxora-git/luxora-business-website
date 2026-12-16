'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { LpPreset } from '@/lib/content/lp/fullHomeJaipur';

/**
 * LpBrief — one shared "home brief" for every form instance on the landing
 * page (hero, final section, bottom sheet). An answer chosen in one place
 * carries over to the others, and one submission puts every instance into
 * the thank-you state.
 *
 * Only the one-tap answers (never name or phone) are mirrored to
 * sessionStorage so a reload keeps the visitor's place.
 */

export interface LpAnswers {
  plan: string | null;
  homeType: string | null;
  budget: string | null;
  timeline: string | null;
  location: string | null;
}

export interface LpSubmitted {
  firstName: string;
  /** Which thank-you to show: a full-home site visit, a small/C-grade enquiry, or a home outside Jaipur. */
  kind?: 'visit' | 'small' | 'outside';
}

interface LpBriefValue {
  answers: LpAnswers;
  setAnswer: <K extends keyof LpAnswers>(key: K, value: LpAnswers[K]) => void;
  step: number;
  setStep: (n: number) => void;
  fullName: string;
  setFullName: (v: string) => void;
  mobile: string;
  setMobile: (v: string) => void;
  submitted: LpSubmitted | null;
  setSubmitted: (s: LpSubmitted) => void;
  /** True while any instance has a request in flight. */
  sending: boolean;
  /** Claims the single in-flight slot; returns false if another instance is already sending. */
  beginSend: () => boolean;
  endSend: () => void;
  sheetOpen: boolean;
  sheetLocation: string | null;
  openSheet: (location: string) => void;
  closeSheet: () => void;
  applyPreset: (preset: LpPreset, location: string) => void;
  /** Number of overlays (sheet, tour dialog) open — the sticky bar hides while > 0. */
  overlays: number;
  pushOverlay: () => void;
  popOverlay: () => void;
}

const EMPTY: LpAnswers = { plan: null, homeType: null, budget: null, timeline: null, location: null };
const STORAGE_KEY = 'lp_brief_v1';
/** Set after a successful submission so a reload shows the thank-you, not a refilled form. Holds the first name only. */
const SUBMITTED_KEY = 'lp_brief_done_v1';

const BriefContext = createContext<LpBriefValue | null>(null);

function gtagEvent(name: string, params: Record<string, unknown>) {
  try {
    window.gtag?.('event', name, params);
  } catch {
    /* analytics must never break the page */
  }
}

export function LpBriefProvider({ children, preset }: { children: React.ReactNode; preset?: LpPreset }) {
  // An ad-group preset (?h=villa etc.) pre-selects the first step's answers.
  const [answers, setAnswers] = useState<LpAnswers>(() =>
    preset ? { ...EMPTY, plan: preset.plan, homeType: preset.homeType ?? null } : EMPTY,
  );
  // An ad-group preset that answers both step-1 questions opens the form at step 2.
  const [step, setStep] = useState(preset?.homeType ? 2 : 1);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [submitted, setSubmittedState] = useState<LpSubmitted | null>(null);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetLocation, setSheetLocation] = useState<string | null>(null);
  const [overlays, setOverlays] = useState(0);
  const hydrated = useRef(false);

  // Restore answers saved earlier in this tab.
  useEffect(() => {
    try {
      const done = sessionStorage.getItem(SUBMITTED_KEY);
      if (done) {
        const parsed = JSON.parse(done) as LpSubmitted;
        if (parsed && typeof parsed.firstName === 'string') setSubmittedState({ firstName: parsed.firstName, kind: parsed.kind });
      }
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<LpAnswers> & { step?: number };
        setAnswers((a) => ({ ...a, ...pick(saved) }));
        if (saved.step === 2) setStep(2);
      }
    } catch {
      /* storage unavailable */
    }
    hydrated.current = true;
  }, []);

  // Mirror answers (debounced).
  useEffect(() => {
    if (!hydrated.current || submitted) return;
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...answers, step: Math.min(step, 2) }));
      } catch {
        /* storage unavailable */
      }
    }, 300);
    return () => window.clearTimeout(t);
  }, [answers, step, submitted]);

  const setSubmitted = useCallback((value: LpSubmitted) => {
    setSubmittedState(value);
    try {
      sessionStorage.setItem(SUBMITTED_KEY, JSON.stringify({ firstName: value.firstName, kind: value.kind }));
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const beginSend = useCallback(() => {
    if (sendingRef.current) return false;
    sendingRef.current = true;
    setSending(true);
    return true;
  }, []);

  const endSend = useCallback(() => {
    sendingRef.current = false;
    setSending(false);
  }, []);

  const setAnswer = useCallback(<K extends keyof LpAnswers>(key: K, value: LpAnswers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
  }, []);

  const openSheet = useCallback((location: string) => {
    setSheetLocation(location);
    setSheetOpen(true);
    gtagEvent('lp_sheet_open', { location });
  }, []);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const applyPreset = useCallback(
    (preset: LpPreset, location: string) => {
      // Fill only answers the visitor has not given yet.
      setAnswers((a) => ({
        ...a,
        plan: a.plan ?? preset.plan,
        homeType: a.homeType ?? preset.homeType ?? null,
      }));
      gtagEvent('lp_preset', { plan: preset.plan });
      openSheet(location);
    },
    [openSheet],
  );

  const pushOverlay = useCallback(() => setOverlays((n) => n + 1), []);
  const popOverlay = useCallback(() => setOverlays((n) => Math.max(0, n - 1)), []);

  const value = useMemo<LpBriefValue>(
    () => ({
      answers,
      setAnswer,
      step,
      setStep,
      fullName,
      setFullName,
      mobile,
      setMobile,
      submitted,
      setSubmitted,
      sending,
      beginSend,
      endSend,
      sheetOpen,
      sheetLocation,
      openSheet,
      closeSheet,
      applyPreset,
      overlays,
      pushOverlay,
      popOverlay,
    }),
    [answers, setAnswer, step, fullName, mobile, submitted, setSubmitted, sending, beginSend, endSend, sheetOpen, sheetLocation, openSheet, closeSheet, applyPreset, overlays, pushOverlay, popOverlay],
  );

  return <BriefContext.Provider value={value}>{children}</BriefContext.Provider>;
}

function pick(saved: Partial<LpAnswers>): Partial<LpAnswers> {
  const out: Partial<LpAnswers> = {};
  (Object.keys(EMPTY) as (keyof LpAnswers)[]).forEach((k) => {
    if (typeof saved[k] === 'string') out[k] = saved[k] as string;
  });
  return out;
}

export function useBrief(): LpBriefValue {
  const ctx = useContext(BriefContext);
  if (!ctx) throw new Error('useBrief must be used inside <LpBriefProvider>');
  return ctx;
}

/** Smooth scrolling unless the visitor asked for reduced motion. */
export function lpScrollBehavior(): ScrollBehavior {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  } catch {
    return 'auto';
  }
}
