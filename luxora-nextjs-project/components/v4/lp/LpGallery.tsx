'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import type { LpRoom } from '@/lib/content/lp/fullHomeJaipur';

/**
 * LpGallery — room tabs over one large image. Tabs follow the ARIA tabs
 * pattern (arrow keys move between them). Every image is mounted (only the
 * active one is visible) so switching rooms is instant once loaded; the
 * hidden ones load lazily.
 */
export default function LpGallery({ rooms }: { rooms: LpRoom[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    setActive(i);
    try {
      window.gtag?.('event', 'lp_room_view', { room: rooms[i].room });
    } catch {
      /* ignore */
    }
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + rooms.length) % rooms.length;
    select(j);
    tabs.current[j]?.focus();
  };

  return (
    <div className="lp-gallery__main">
      <div role="tablist" aria-label="Rooms" className="lp-gallery__tabs">
        {rooms.map((r, i) => (
          <button
            key={r.room}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`lp-room-tab-${i}`}
            aria-selected={i === active}
            aria-controls="lp-room-panel"
            tabIndex={i === active ? 0 : -1}
            className={`lp-tab ${i === active ? 'is-on' : ''}`}
            onClick={() => select(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {r.room}
          </button>
        ))}
      </div>
      <div id="lp-room-panel" role="tabpanel" aria-labelledby={`lp-room-tab-${active}`} className="lp-gallery__stage">
        {rooms.map((r, i) => (
          <div key={r.room} className={`lp-gallery__frame ${i === active ? 'is-on' : ''}`} aria-hidden={i !== active}>
            <Image
              src={r.image.src}
              alt={r.image.alt}
              fill
              sizes="(min-width: 1024px) 66vw, 100vw"
              quality={72}
              className="lp-cover"
              loading={i === 0 ? 'eager' : 'lazy'}
              style={{
                objectPosition: r.image.pos ?? '50% 50%',
                transform: r.zoom ? `scale(${r.zoom})` : undefined,
                transformOrigin: r.origin,
              }}
            />
          </div>
        ))}
        <p className="lp-gallery__caption">{rooms[active].caption}</p>
      </div>
    </div>
  );
}
