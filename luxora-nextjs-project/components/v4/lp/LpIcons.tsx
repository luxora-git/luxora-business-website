/** Small inline icons for the landing page (server-safe, no client JS). */

const STAR = 'M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8L6 11.8l-4.3-4 5.8-.7z';

export function LpStars({ className = '' }: { className?: string }) {
  // Four full stars and a fifth filled to 70% (4.7). The partial fill is a
  // CSS width clip rather than an SVG clipPath, so there are no duplicate
  // ids when the rating appears several times on the page.
  return (
    <span className={`lp-stars ${className}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <svg key={i} viewBox="0 0 20 20">
          <path d={STAR} fill="currentColor" />
        </svg>
      ))}
      <span className="lp-stars__part">
        <svg viewBox="0 0 20 20">
          <path d={STAR} fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <span className="lp-stars__fill">
          <svg viewBox="0 0 20 20">
            <path d={STAR} fill="currentColor" />
          </svg>
        </span>
      </span>
    </span>
  );
}

export function LpPhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="lp-ico" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" strokeLinejoin="round" />
    </svg>
  );
}

export function LpWhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="lp-ico" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.137.557 4.142 1.527 5.882L0 24l6.305-1.502A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.78 9.78 0 01-5.022-1.378l-.36-.214-3.74.89.91-3.65-.236-.376A9.787 9.787 0 012.182 12c0-5.413 4.405-9.818 9.818-9.818S21.818 6.587 21.818 12 17.413 21.818 12 21.818zm5.385-7.343c-.295-.148-1.746-.86-2.016-.959-.27-.099-.467-.148-.664.148-.197.295-.762.959-.934 1.156-.172.197-.344.222-.639.074-.295-.148-1.246-.46-2.374-1.466-.877-.782-1.47-1.748-1.642-2.043-.172-.295-.018-.455.13-.603.148-.148.33-.384.495-.576.165-.193.22-.33.33-.55.11-.22.055-.41-.04-.576-.099-.165-.882-2.122-1.208-2.847-.32-.708-.645-.612-.886-.624l-.756-.013c-.247 0-.65.092-.882.34-.232.247-.886.866-.886 2.122 0 1.256.91 2.47 1.038 2.642.128.172 1.756 2.683 4.255 3.654 2.498.972 2.498.648 2.95.608.452-.04 1.453-.594 1.658-1.168.205-.575.205-1.067.144-1.168-.06-.1-.221-.16-.516-.31z" />
    </svg>
  );
}

/** A small arch outline, used as the marker in "How your quote works". */
export function LpArchGlyph() {
  return (
    <svg viewBox="0 0 20 24" className="lp-archglyph" aria-hidden="true">
      <path d="M2 23V10a8 8 0 0116 0v13" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function LpPlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="lp-ico" fill="currentColor" aria-hidden="true">
      <path d="M8 5l11 7-11 7z" />
    </svg>
  );
}

export function LpPinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="lp-ico lp-ico--pin" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

/** Icons for the "Every Luxora home includes" tiles. */
export function LpIcon({ name }: { name: 'home' | 'cube' | 'lock' | 'person' }) {
  const paths: Record<typeof name, React.ReactNode> = {
    home: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
    cube: (
      <>
        <path d="M12 2l9 5v10l-9 5-9-5V7z" />
        <path d="M12 22V12M21 7l-9 5-9-5" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 018 0v4" />
      </>
    ),
    person: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0116 0" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
