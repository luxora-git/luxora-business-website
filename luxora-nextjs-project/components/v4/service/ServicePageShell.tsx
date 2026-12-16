import V4Navbar from '../V4Navbar';
import V4FooterSection from '../V4FooterSection';
import V4SmoothScroll from '../V4SmoothScroll';

export interface ServicePageShellProps {
  children: React.ReactNode;
  /**
   * Keep Lenis synced to gsap ScrollTrigger (default true). Pages whose
   * content does not use ScrollTrigger/useScrollReveal can pass `false` so
   * the smooth-scroll island never loads gsap.
   */
  syncScrollTrigger?: boolean;
}

/**
 * ServicePageShell — the chrome every service page shares with the
 * homepage: the same floating navbar, the same smooth-scroll behaviour,
 * the same page-mount fade-in, and the same footer. Mirrors the wrapper in
 * app/page.tsx exactly so service pages feel like a natural
 * extension of the homepage rather than a different site.
 *
 * No 'use client': nothing here needs the client. Navbar, Footer and
 * SmoothScroll are their own client islands, and the page-mount fade is the
 * CSS `.v4-page-fade` class (globals.css) so the page paints before hydration.
 */
export default function ServicePageShell({ children, syncScrollTrigger = true }: ServicePageShellProps) {
  return (
    <>
      <V4SmoothScroll syncScrollTrigger={syncScrollTrigger} />
      <div
        className="v4-page-fade"
        style={{ minHeight: '100vh', backgroundColor: '#F5EFE6' }}
      >
        <V4Navbar />
        {children}
        <V4FooterSection />
      </div>
    </>
  );
}
