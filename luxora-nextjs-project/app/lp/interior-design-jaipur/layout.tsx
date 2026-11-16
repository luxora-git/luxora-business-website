import '@fontsource/playfair-display/600-italic.css';
import './lp.css';

/**
 * Layout for the Google Ads landing page. Fonts (Playfair Display, Inter)
 * come from the site's global stylesheet; all landing-page styles are
 * scoped under `.lp`.
 */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return <div className="lp">{children}</div>;
}
