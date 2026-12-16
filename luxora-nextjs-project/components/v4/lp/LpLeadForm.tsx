'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { submitConsultationRequest, ConsultationSubmissionError } from '@/lib/api/consultation';
import { CONSULTATION_BUDGETS, CONSULTATION_TIMELINES, normalizeIndianMobile } from '@/lib/leads/score';
import { getAttribution } from '@/lib/leads/attribution';
import { trackLead } from '@/lib/analytics/track';
import { luxoraContact } from '@/lib/content/global/contact';
import { luxoraStats } from '@/lib/content/global/stats';
import { LP_CALLBACK_PROMISE } from '@/lib/content/lp/fullHomeJaipur';
import { useBrief, lpScrollBehavior } from './LpBrief';
import { LpWhatsAppLink, LpCallLink } from './LpLinks';
import { LpStars } from './LpIcons';

/**
 * LpLeadForm — the landing page's qualified lead form: three short steps of
 * one-tap answers, then name and mobile.
 *
 *   1. Your home         what you are planning + type of home
 *   2. Scope and timing  budget + planned start + where the home is
 *   3. How we reach you  name + mobile + consent
 *
 * Answers live in LpBrief, so the hero form, the final form and the bottom
 * sheet share one brief. It posts to /api/consultation (Bitrix24 + email,
 * server-side A/B/C grading, attribution, honeypot). The data mapping and the
 * rule that trackLead fires only when the server returns a requestId must
 * not change.
 */

const PLANS = [
  { label: 'Complete home interiors', projectType: 'Full Home Interior' },
  { label: 'A new villa or house', projectType: 'Full Home Interior' },
  { label: 'Full renovation of my home', projectType: 'Renovation' },
  { label: 'Just a kitchen or a few rooms', projectType: 'Single Room' },
] as const;

const HOME_TYPES = [
  { value: 'Apartment', label: 'Apartment' },
  { value: 'Independent House / Villa', label: 'Independent house or villa' },
] as const;

const LOCATIONS = [
  { label: 'Jaipur city', city: 'Jaipur' },
  { label: 'Near Jaipur', city: 'Near Jaipur (within 30 km)' },
  { label: 'Outside Jaipur', city: 'Outside Jaipur' },
] as const;

const STEP_LABELS = ['Your home', 'Scope and timing', 'How we reach you'];

export type LpFormPlacement = 'hero' | 'final' | 'sheet';

function gtagEvent(name: string, params: Record<string, unknown>) {
  try {
    window.gtag?.('event', name, params);
  } catch {
    /* ignore */
  }
}

function CheckGlyph() {
  return (
    <svg viewBox="0 0 12 12" className="lp-chip__check" aria-hidden="true">
      <path d="M2 6.5l2.6 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Question({
  label,
  options,
  value,
  onChange,
  columns,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string | null;
  onChange: (v: string) => void;
  columns?: boolean;
}) {
  const labelId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = options.findIndex((o) => o.value === value);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    const j = (i + next + options.length) % options.length;
    refs.current[j]?.focus();
    onChange(options[j].value);
  };

  return (
    <div className="lp-question">
      <p id={labelId} className="lp-q">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className={`lp-chips ${columns ? 'lp-chips--cols' : ''}`}>
        {options.map((o, i) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on || (selectedIndex === -1 && i === 0) ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`lp-chip ${on ? 'lp-chip--on' : ''}`}
            >
              {on && <CheckGlyph />}
              <span>{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function LpLeadForm({ placement }: { placement: LpFormPlacement }) {
  const uid = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const { answers, setAnswer, step, setStep, fullName, setFullName, mobile, setMobile, submitted, setSubmitted, sending, beginSend, endSend } =
    useBrief();
  const stepRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  /** This instance changed the step, so it (not the other instances) should move focus. */
  const focusOnStep = useRef(false);
  /** This instance sent the request, so it should focus its thank-you title. */
  const didSubmit = useRef(false);
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [mobileTouched, setMobileTouched] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const started = useRef(false);

  const plan = PLANS.find((p) => p.label === answers.plan) ?? null;
  const location = LOCATIONS.find((l) => l.label === answers.location) ?? null;

  const step1Done = plan !== null && answers.homeType !== null;
  const step2Done = answers.budget !== null && answers.timeline !== null && location !== null;
  const normalizedMobile = normalizeIndianMobile(mobile);
  const mobileOk = normalizedMobile !== undefined;
  const nameOk = fullName.trim().length > 1;

  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    gtagEvent('lp_form_start', { placement });
  };

  // After a step change, put focus on the new step's first control so keyboard
  // and screen-reader users continue inside the form instead of at <body>.
  useEffect(() => {
    if (!focusOnStep.current) return;
    focusOnStep.current = false;
    const target = stepRef.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"], input:not([tabindex="-1"])');
    target?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (submitted && didSubmit.current) titleRef.current?.focus({ preventScroll: true });
  }, [submitted]);

  const goTo = (next: number) => {
    focusOnStep.current = true;
    setStep(next);
    setError('');
    gtagEvent('lp_form_step', { placement, step: next });
    if (placement === 'sheet') return;
    // Bring the card's top back into view (below the sticky header) when a step changes height.
    requestAnimationFrame(() => {
      const top = cardRef.current?.getBoundingClientRect().top;
      if (top !== undefined && top < 72) window.scrollBy({ top: top - 84, behavior: lpScrollBehavior() });
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!step1Done || !step2Done || sending) return;
    if (!nameOk || !mobileOk) {
      setNameTouched(true);
      setMobileTouched(true);
      setError(
        !nameOk
          ? 'Add your name so the designer knows who to ask for.'
          : 'Enter a valid 10-digit Indian mobile number.',
      );
      return;
    }
    // One request at a time across every form instance (hero, final, sheet).
    if (!beginSend()) return;
    setError('');
    try {
      const result = await submitConsultationRequest(
        {
          fullName: fullName.trim(),
          mobileNumber: normalizedMobile as string,
          city: location!.city,
          propertyType: answers.homeType!,
          projectType: plan!.projectType,
          budgetRange: answers.budget!,
          timeline: answers.timeline!,
          message: `Google Ads landing page (${placement} form). Planning: ${plan!.label}.`,
        },
        { attribution: getAttribution(), website: honeypot },
      );
      if (result.requestId) {
        trackLead({
          formType: 'landing_page',
          grade: result.leadGrade,
          eventId: result.requestId,
          params: {
            project_type: plan!.projectType,
            property_type: answers.homeType!,
            budget: answers.budget!,
            timeline: answers.timeline!,
            placement,
          },
        });
      }
      didSubmit.current = true;
      setSubmitted({
        firstName: fullName.trim().split(/\s+/)[0],
        kind: location!.city === 'Outside Jaipur' ? 'outside' : plan!.projectType === 'Single Room' || result.leadGrade === 'C' ? 'small' : 'visit',
      });
    } catch (err) {
      setError(err instanceof ConsultationSubmissionError ? err.message : 'Your request did not go through. Try again, or reach us on WhatsApp.');
    } finally {
      endSend();
    }
  };

  const formAttr = placement === 'sheet' ? undefined : placement;
  const showRating = placement !== 'hero';

  if (submitted) {
    return (
      <div ref={cardRef} className={`lp-card lp-card--${placement} lp-card--thanks`} data-lp-form={formAttr} aria-live="polite">
        <span className="lp-card__tick" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <p ref={titleRef} tabIndex={-1} className="lp-card__title">
          Thank you, {submitted.firstName}.
        </p>
        {submitted.kind === 'outside' ? (
          <p className="lp-card__sub">Your request is with our team. We will call or WhatsApp you to confirm whether we can take up a project at your location.</p>
        ) : submitted.kind === 'small' ? (
          <p className="lp-card__sub">Your request is with our team. We will call or WhatsApp you to understand what you need and suggest the right next step.</p>
        ) : (
          <>
            <p className="lp-card__sub">
              Your request is with our design team. A designer will call you{LP_CALLBACK_PROMISE ? ` within ${LP_CALLBACK_PROMISE}` : ''} to fix a time
              for your free site visit.
            </p>
            <ol className="lp-next">
              <li>We call to understand your home and pick a time.</li>
              <li>A designer visits and measures every room.</li>
              <li>You see your home in 3D before anything is built.</li>
            </ol>
          </>
        )}
        <div className="lp-card__actions">
          <LpWhatsAppLink
            message={
              submitted.kind === 'visit'
                ? 'Hi Luxora, I just booked a free site visit. Sharing my floor plan.'
                : 'Hi Luxora, I just sent my details on your website. Here is what I need for my home.'
            }
            location={`lp_${placement}_thanks`}
            className="lp-btn lp-btn--wa lp-btn--block"
          >
            {submitted.kind === 'visit' ? 'Send us your floor plan' : 'Chat with us on WhatsApp'}
          </LpWhatsAppLink>
          <LpCallLink location={`lp_${placement}_thanks`} className="lp-textlink">
            Call {luxoraContact.phone.display}
          </LpCallLink>
        </div>
      </div>
    );
  }

  return (
    <div ref={cardRef} className={`lp-card lp-card--${placement}`} data-lp-form={formAttr}>
      <form onSubmit={submit} onFocusCapture={markStarted} onClickCapture={markStarted} noValidate>
        <div className="lp-card__band">
          <div>
            <p className="lp-card__title">Book a free site visit</p>
            <p className="lp-card__bandsub">
              {LP_CALLBACK_PROMISE ? `No obligation. A designer calls you within ${LP_CALLBACK_PROMISE}.` : 'No obligation. Your quote comes after the visit.'}
            </p>
          </div>
          <p className="lp-card__step" aria-live="polite">
            Step {step} of 3
          </p>
        </div>
        <div className="lp-rail" aria-hidden="true">
          {STEP_LABELS.map((l, i) => (
            <div key={l} className={`lp-rail__seg ${i + 1 < step ? 'is-done' : i + 1 === step ? 'is-now' : ''}`}>
              <span className="lp-rail__bar" />
              <span className="lp-rail__label">{l}</span>
            </div>
          ))}
        </div>
        <div className="lp-card__body">

        {step === 1 && (
          <div ref={stepRef} className="lp-step lp-step--1" key="s1">
            <Question
              label="What are you planning?"
              options={PLANS.map((p) => ({ value: p.label, label: p.label }))}
              value={answers.plan}
              onChange={(v) => setAnswer('plan', v)}
            />
            <Question
              label="Type of home"
              options={HOME_TYPES.map((h) => ({ value: h.value, label: h.label }))}
              value={answers.homeType}
              onChange={(v) => setAnswer('homeType', v)}
            />
            <button type="button" className="lp-btn lp-btn--brass lp-btn--block lp-step__cta" disabled={!step1Done} onClick={() => goTo(2)}>
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div ref={stepRef} className="lp-step lp-step--2" key="s2">
            <Question
              label="Interior budget you have in mind"
              options={CONSULTATION_BUDGETS.map((b) => ({ value: b.label, label: b.label }))}
              value={answers.budget}
              onChange={(v) => setAnswer('budget', v)}
              columns
            />
            <Question
              label="When do you want to start?"
              options={CONSULTATION_TIMELINES.map((t) => ({ value: t.label, label: t.label }))}
              value={answers.timeline}
              onChange={(v) => setAnswer('timeline', v)}
            />
            <Question
              label="Where is the home?"
              options={LOCATIONS.map((l) => ({ value: l.label, label: l.label }))}
              value={answers.location}
              onChange={(v) => setAnswer('location', v)}
            />
            <div className="lp-step__nav">
              <button type="button" className="lp-backlink" onClick={() => goTo(1)}>
                Back
              </button>
              <button type="button" className="lp-btn lp-btn--brass lp-step__grow" disabled={!step2Done} onClick={() => goTo(3)}>
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div ref={stepRef} className="lp-step lp-step--3" key="s3">
            <label className="lp-q" htmlFor={`${uid}-name`}>
              Your name
            </label>
            <input
              id={`${uid}-name`}
              className="lp-input"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={() => setNameTouched(true)}
              aria-invalid={nameTouched && !nameOk}
              aria-describedby={nameTouched && !nameOk ? `${uid}-name-err` : undefined}
            />
            {nameTouched && !nameOk && (
              <p id={`${uid}-name-err`} className="lp-hint">
                Add your name so the designer knows who to ask for.
              </p>
            )}

            <label className="lp-q lp-q--gap" htmlFor={`${uid}-mobile`}>
              Mobile number
            </label>
            <div className={`lp-phone ${mobileTouched && !mobileOk ? 'is-bad' : ''}`}>
              <span className="lp-phone__cc" aria-hidden="true">
                +91
              </span>
              <input
                id={`${uid}-mobile`}
                className="lp-phone__input"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="10-digit mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                onBlur={() => setMobileTouched(true)}
                aria-invalid={mobileTouched && !mobileOk}
                aria-describedby={mobileTouched && !mobileOk && mobile.trim() !== '' ? `${uid}-mobile-err` : undefined}
              />
              {mobileOk && (
                <svg viewBox="0 0 12 12" className="lp-phone__ok" role="img" aria-label="Valid number">
                  <path d="M2 6.5l2.6 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            {mobileTouched && !mobileOk && mobile.trim() !== '' && (
              <p id={`${uid}-mobile-err`} className="lp-hint">
                Enter a 10-digit Indian mobile number.
              </p>
            )}

            <div aria-hidden="true" className="lp-hp">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </label>
            </div>

            <p className="lp-consent">
              By tapping Book my free site visit, you agree Luxora may call or WhatsApp you about your home.{' '}
              <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
                Privacy policy
              </a>
              .
            </p>

            {error && (
              <p className="lp-hint lp-hint--block" role="alert">
                {error}{' '}
                <LpWhatsAppLink
                  message="Hi Luxora, I would like to book a free site visit for my home."
                  location={`lp_${placement}_error`}
                  className="lp-inlinelink"
                >
                  WhatsApp us
                </LpWhatsAppLink>
              </p>
            )}

            <div className="lp-step__nav">
              <button type="button" className="lp-backlink" onClick={() => goTo(2)}>
                Back
              </button>
              <button type="submit" className="lp-btn lp-btn--brass lp-step__grow" disabled={sending}>
                {sending ? 'Booking your visit…' : 'Book my free site visit'}
              </button>
            </div>
          </div>
        )}

        {showRating && (
          <p className="lp-card__foot">
            <LpStars />
            <span>
              {luxoraStats.clientRating} on Google, {luxoraStats.googleReviewCount} reviews
            </span>
          </p>
        )}
        </div>
      </form>
    </div>
  );
}
