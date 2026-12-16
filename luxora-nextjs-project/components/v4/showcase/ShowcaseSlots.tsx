'use client';

import type { ReactNode } from 'react';
import Showcase, { type ShowcaseHeader } from './Showcase';

export interface ShowcaseSlotsProps {
  header: ShowcaseHeader;
  /** One already-rendered node per desktop page (lg+). */
  desktopSlots: ReactNode[];
  /** One already-rendered node per mobile/tablet rail page (below lg). */
  mobileSlots: ReactNode[];
  /** Accessible label for the swipe region. */
  ariaLabel: string;
}

/**
 * ShowcaseSlots — lets a *server* component render through `Showcase`.
 *
 * `Showcase` takes render-prop functions, which cannot cross the
 * server→client boundary. Server sections instead render each page to a
 * node on the server and pass the nodes here; this island hands them back to
 * `Showcase` one per page. The rendered markup is identical to calling
 * `Showcase` with the equivalent render props, but the card components and
 * their content data stay out of the client bundle.
 */
export default function ShowcaseSlots({ header, desktopSlots, mobileSlots, ariaLabel }: ShowcaseSlotsProps) {
  return (
    <Showcase<ReactNode>
      header={header}
      desktopPages={desktopSlots.map((slot) => [slot])}
      mobilePages={mobileSlots.map((slot) => [slot])}
      ariaLabel={ariaLabel}
      renderDesktopPage={([slot]) => slot}
      renderMobilePage={([slot]) => slot}
    />
  );
}
