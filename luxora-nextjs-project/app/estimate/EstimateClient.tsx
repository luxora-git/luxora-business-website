'use client';

import { useEffect, type ComponentType } from 'react';
import {
  EstimatorFlowProvider,
  useEstimatorFlow,
  EstimatorPageShell,
  type EstimatorScreen,
} from '@/components/v4/estimator';
import {
  LandingScreen,
  CategoryScreen,
  StyleScreen,
  QuestionsScreen,
  BudgetScreen,
  PackageScreen,
  ProposalScreen,
  LeadScreen,
  ThankYouScreen,
  ResumeScreen,
} from '@/components/v4/estimator/screens';

const SCREEN_COMPONENTS: Record<EstimatorScreen, ComponentType> = {
  landing: LandingScreen,
  category: CategoryScreen,
  style: StyleScreen,
  questions: QuestionsScreen,
  budget: BudgetScreen,
  package: PackageScreen,
  proposal: ProposalScreen,
  lead: LeadScreen,
  thankYou: ThankYouScreen,
  resume: ResumeScreen,
};

/**
 * Screen-to-screen transition — ENTER-ONLY by design. The keyed div
 * remounts instantly on screen change and fades/rises in via the CSS
 * `.v4-screen-in` keyframe (globals.css: opacity 0→1, y 18→0, .35s
 * cubic-bezier(.16,1,.3,1), `backwards` fill — CSS, so it also runs before
 * hydration); there is
 * deliberately no AnimatePresence exit animation. Exit-gated transitions
 * (mode="wait") depend on the exit animation actually completing, and
 * Chrome throttles requestAnimationFrame in background tabs — a visitor
 * who clicks Continue and switches tabs mid-transition would return to a
 * flow frozen between screens (heading from the new step, content from
 * the old, progress bar ahead of both — observed live in QA). Enter-only
 * transitions can never strand the flow: the new screen exists the moment
 * state changes, animated or not.
 */
function EstimatorFlowRouter() {
  const { currentScreen } = useEstimatorFlow();
  const Screen = SCREEN_COMPONENTS[currentScreen];

  // Every step starts at the top of the page, never mid-scroll.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentScreen]);

  return (
    <div key={currentScreen} className="v4-screen-in">
      <Screen />
    </div>
  );
}

/**
 * /estimate — the guided estimator flow. Landing and Thank You carry full
 * site chrome; every step in between is distraction-free (see
 * EstimatorPageShell).
 */
export default function EstimateClient() {
  return (
    <EstimatorFlowProvider>
      <EstimatorPageShell>
        <EstimatorFlowRouter />
      </EstimatorPageShell>
    </EstimatorFlowProvider>
  );
}
