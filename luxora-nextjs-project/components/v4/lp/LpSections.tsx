import Image, { getImageProps } from 'next/image';
import { luxoraContact, luxoraLegalEntity } from '@/lib/content/global/contact';
import { luxoraStats } from '@/lib/content/global/stats';
import {
  lpHero,
  lpPromise,
  lpStats,
  lpHomes,
  lpRooms,
  LP_VR,
  lpProcess,
  lpProcessFootnote,
  lpCompare,
  lpFaq,
  lpStudioImages,
  lpFinalImage,
  LP_GOOGLE_PROFILE_URL,
} from '@/lib/content/lp/fullHomeJaipur';
import { LP_REVIEWS_ARE_REAL, lpReviews } from '@/lib/content/lp/reviews';
import LpLeadForm from './LpLeadForm';
import LpGallery from './LpGallery';
import { LpCallLink, LpCtaButton, LpPresetButton, LpWhatsAppLink } from './LpLinks';
import { LpIcon, LpPlayIcon, LpPinIcon, LpStars } from './LpIcons';

/**
 * Landing page sections (server components), in page order, following the
 * owner-approved Claude Design mockup in the luxora.in colour theme.
 * Interactive pieces (form, gallery tabs, sheet triggers, contact links)
 * are client islands imported from sibling files.
 */

function Accent({ children }: { children: React.ReactNode }) {
  return <span className="lp-accent">{children}</span>;
}

/* ── Hero ─────────────────────────────────────────────────────────── */

function HeroPicture() {
  const common = { alt: lpHero.desktop.alt, quality: 72 };
  const {
    props: { srcSet: desktopSet },
  } = getImageProps({ ...common, src: lpHero.desktop.src, width: lpHero.desktop.width, height: lpHero.desktop.height, sizes: '100vw' });
  const { props: mobileProps } = getImageProps({
    ...common,
    alt: lpHero.mobile.alt,
    src: lpHero.mobile.src,
    width: lpHero.mobile.width,
    height: lpHero.mobile.height,
    sizes: '100vw',
    priority: true,
  });
  return (
    <picture>
      <source media="(min-width: 900px)" srcSet={desktopSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img
        {...mobileProps}
        className="lp-hero__img"
        style={{ ['--lp-pos-m' as string]: lpHero.mobile.pos, ['--lp-pos-d' as string]: lpHero.desktop.pos }}
      />
    </picture>
  );
}

export function LpHero({ headline }: { headline: { before: string; accent: string; after: string } }) {
  return (
    <section id="lp-hero" className="lp-hero">
      <HeroPicture />
      <div className="lp-hero__shade" aria-hidden="true" />
      <div className="lp-wrap lp-hero__grid">
        <div className="lp-hero__copy">
          <span className="lp-pill lp-pill--gold">{lpHero.badge}</span>
          <h1 className="lp-hero__title">
            {headline.before}
            <span className="lp-hero__accent">{headline.accent}</span>
            {headline.after}
          </h1>
          <p className="lp-hero__lede">{lpHero.lede}</p>
          <div className="lp-hero__tiles">
            <a href={LP_GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="lp-hero__tile">
              <span className="lp-hero__tilefig">{luxoraStats.clientRating}★</span>
              <span className="lp-hero__tileline">Google rating, {luxoraStats.googleReviewCount} reviews</span>
            </a>
            <div className="lp-hero__tile">
              <span className="lp-hero__tilefig">{luxoraStats.homesDelivered}</span>
              <span className="lp-hero__tileline">Homes delivered</span>
            </div>
            <div className="lp-hero__tile">
              <span className="lp-hero__tilefig">{luxoraStats.warrantyYears} yr</span>
              <span className="lp-hero__tileline">Structural warranty</span>
            </div>
            <div className="lp-hero__tile">
              <span className="lp-hero__tilefig">{luxoraStats.avgDeliveryDays} days</span>
              <span className="lp-hero__tileline">Average delivery</span>
            </div>
          </div>
        </div>
        <div className="lp-hero__form">
          <LpLeadForm placement="hero" />
        </div>
      </div>
    </section>
  );
}

/* ── The Luxora promise ───────────────────────────────────────────── */

export function LpPromise() {
  return (
    <section className="lp-promise">
      <div className="lp-wrap">
        <div className="lp-sechead lp-sechead--split">
          <div>
            <p className="lp-kicker lp-kicker--gold">The Luxora promise</p>
            <h2 className="lp-h2">Every Luxora home includes</h2>
          </div>
          <LpCtaButton location="lp_promise" className="lp-btn lp-btn--gold lp-btn--pill">
            Claim your free site visit
          </LpCtaButton>
        </div>
        <div className="lp-promise__grid">
          {lpPromise.map((p) => (
            <div key={p.title} className="lp-promise__card">
              <span className="lp-promise__icon">
                <LpIcon name={p.icon} />
              </span>
              <h3 className="lp-h3">{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Stat tiles ───────────────────────────────────────────────────── */

export function LpStats() {
  return (
    <section className="lp-sec lp-sec--cream">
      <div className="lp-wrap">
        <div className="lp-sechead lp-sechead--center">
          <h2 className="lp-h2">
            Jaipur trusts Luxora with the <Accent>whole home</Accent>
          </h2>
          <p className="lp-lead">Design, materials, carpentry and finishing, under one roof and one team.</p>
        </div>
        <div className="lp-stats">
          {lpStats.map((s) => (
            <div key={s.figure} className={`lp-stat lp-stat--${s.tone}`}>
              <span className="lp-stat__fig">{s.figure}</span>
              <span className="lp-stat__line">{s.line}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Home types ───────────────────────────────────────────────────── */

export function LpHomes() {
  return (
    <section className="lp-sec lp-sec--cream lp-sec--flushtop">
      <div className="lp-wrap">
        <div className="lp-sechead">
          <h2 className="lp-h2">Which home are we designing for you?</h2>
          <p className="lp-lead">Pick your home type and get a free quote for the whole home.</p>
        </div>
        <div className="lp-homes">
          {lpHomes.map((h) => (
            <LpPresetButton key={h.key} preset={h.preset} location={`lp_homes_${h.key}`} className="lp-home">
              <Image
                src={h.image.src}
                alt={h.image.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 700px) 50vw, 100vw"
                quality={70}
                className="lp-cover"
                style={{ objectPosition: h.image.pos }}
              />
              <span className="lp-home__shade" aria-hidden="true" />
              <span className="lp-home__body">
                <span className="lp-pill lp-pill--solid">{h.tag}</span>
                <span className="lp-home__title">{h.title}</span>
                <span className="lp-home__text">{h.text}</span>
                <span className="lp-home__cta">Get a free quote</span>
              </span>
            </LpPresetButton>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Room gallery ─────────────────────────────────────────────────── */

export function LpRoomsSection() {
  return (
    <section className="lp-sec lp-sec--sand">
      <div className="lp-wrap">
        <div className="lp-sechead lp-sechead--split">
          <div>
            <h2 className="lp-h2">
              Real Luxora homes, <Accent>room by room</Accent>
            </h2>
            <p className="lp-lead">Client-approved 3D designs from our Jaipur projects. Tap a room.</p>
          </div>
          <LpWhatsAppLink
            message="Hi Luxora, I would like to share my floor plan for a full home interior."
            location="lp_gallery"
            className="lp-btn lp-btn--waline lp-btn--pill"
          >
            Send us your floor plan
          </LpWhatsAppLink>
        </div>
        <div className="lp-gallery">
          <LpGallery rooms={lpRooms} />
          <aside className="lp-gallery__side">
            <div>
              <p className="lp-gallery__sidetitle">Want this level of detail in your home?</p>
              <p className="lp-gallery__sidetext">Every room of your home is designed in 3D, like these, before work begins.</p>
            </div>
            <div className="lp-gallery__sideactions">
              <LpCtaButton location="lp_gallery" className="lp-btn lp-btn--gold lp-btn--block">
                Book a free site visit
              </LpCtaButton>
              <LpCallLink location="lp_gallery" className="lp-btn lp-btn--ghostlight lp-btn--block" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ── 360° tour ────────────────────────────────────────────────────── */

export function LpTour() {
  return (
    <section className="lp-sec lp-sec--deep">
      <div className="lp-wrap lp-tour">
        <div className="lp-tour__copy">
          <span className="lp-pill lp-pill--gold">Virtual walkthrough</span>
          <h2 className="lp-h2">
            Step inside a Luxora home in <span className="lp-accent--gold">360°</span>
          </h2>
          <p className="lp-lead lp-lead--light">Walk through the rooms and look in any direction, at your own pace, from your phone.</p>
          <div className="lp-actions">
            <a href={LP_VR.url} target="_blank" rel="noopener noreferrer" data-cta-location="lp_vr" className="lp-btn lp-btn--gold lp-btn--pill">
              <LpPlayIcon />
              Start the 360° tour
            </a>
            <LpWhatsAppLink
              message="Hi Luxora, I saw your 360° tour and would like to talk about my home."
              location="lp_vr"
              className="lp-btn lp-btn--ghostlight lp-btn--pill"
            >
              Ask about a home like this
            </LpWhatsAppLink>
          </div>
        </div>
        <a href={LP_VR.url} target="_blank" rel="noopener noreferrer" data-cta-location="lp_vr_cover" className="lp-tour__cover">
          <Image
            src={LP_VR.cover.src}
            alt={LP_VR.cover.alt}
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            quality={70}
            className="lp-cover"
            style={{ objectPosition: LP_VR.cover.pos }}
          />
          <span className="lp-tour__veil" aria-hidden="true" />
          <span className="lp-tour__play">
            <span className="lp-tour__ring">
              <LpPlayIcon />
            </span>
            <span className="lp-tour__label">360° Virtual Tour</span>
          </span>
          <span className="lp-tour__note">Cover image from a Luxora design. The tour opens in a new window.</span>
        </a>
      </div>
    </section>
  );
}

/* ── Process ──────────────────────────────────────────────────────── */

export function LpProcess() {
  return (
    <section className="lp-sec lp-sec--cream">
      <div className="lp-wrap">
        <div className="lp-sechead lp-sechead--center">
          <h2 className="lp-h2">
            From first visit to handover in <Accent>5 steps</Accent>
          </h2>
        </div>
        <ol className="lp-process">
          {lpProcess.map((s, i) => (
            <li key={s.title} className="lp-process__step">
              <span className="lp-process__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="lp-h3">{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="lp-footnote">{lpProcessFootnote}</p>
        <div className="lp-center">
          <LpCtaButton location="lp_process" className="lp-btn lp-btn--dark lp-btn--pill">
            Start with a free site visit
          </LpCtaButton>
        </div>
      </div>
    </section>
  );
}

/* ── Comparison ───────────────────────────────────────────────────── */

export function LpCompare() {
  return (
    <section className="lp-sec lp-sec--cream lp-sec--flushtop">
      <div className="lp-wrap lp-wrap--narrow">
        <div className="lp-sechead lp-sechead--center">
          <h2 className="lp-h2 lp-h2--sm">One studio, or managing contractors yourself?</h2>
        </div>
        <div className="lp-compare">
          <table>
            <thead>
              <tr>
                <th scope="col">
                  <span className="lp-sr">Topic</span>
                </th>
                <th scope="col">Managing it yourself</th>
                <th scope="col" className="lp-compare__lux">
                  With Luxora
                </th>
              </tr>
            </thead>
            <tbody>
              {lpCompare.map((r) => (
                <tr key={r.row}>
                  <th scope="row">{r.row}</th>
                  <td data-label="Managing it yourself">{r.yourself}</td>
                  <td data-label="With Luxora" className="lp-compare__lux">
                    {r.luxora}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ── Reviews ──────────────────────────────────────────────────────── */

export function LpReviews() {
  const showQuotes = LP_REVIEWS_ARE_REAL && lpReviews.length > 0;
  return (
    <section className="lp-sec lp-sec--sand">
      <div className="lp-wrap lp-reviews">
        <div className="lp-reviews__card">
          <div>
            <p className="lp-reviews__over">Rated on Google</p>
            <p className="lp-reviews__score">
              <span>{luxoraStats.clientRating}</span>
              <LpStars className="lp-stars--lg" />
            </p>
            <p className="lp-reviews__count">From {luxoraStats.googleReviewCount} Google reviews</p>
          </div>
          <a href={LP_GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" data-cta-location="lp_reviews" className="lp-btn lp-btn--light lp-btn--block">
            Read all reviews on Google
          </a>
        </div>
        {showQuotes ? (
          <div className="lp-reviews__list">
            {lpReviews.slice(0, 3).map((r) => (
              <figure key={r.sourceUrl} className="lp-review">
                <LpStars />
                <blockquote>{r.quote}</blockquote>
                <figcaption>
                  {r.firstName}, {r.homeType}, {r.monthYear}.{' '}
                  <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer">
                    View on Google
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="lp-reviews__cta">
            <h2 className="lp-h2 lp-h2--sm">Rated {luxoraStats.clientRating} on Google, from {luxoraStats.googleReviewCount} reviews</h2>
            <p className="lp-lead">Read every review in full on our Google profile, then see the work for yourself at a free site visit.</p>
            <div className="lp-actions">
              <LpCtaButton location="lp_reviews" className="lp-btn lp-btn--dark lp-btn--pill">
                Book your free site visit
              </LpCtaButton>
              <LpWhatsAppLink message="Hi Luxora, I would like to discuss interior design for my home." location="lp_reviews" className="lp-btn lp-btn--waline lp-btn--pill">
                WhatsApp us
              </LpWhatsAppLink>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ── Studio ───────────────────────────────────────────────────────── */

export function LpStudio() {
  return (
    <section className="lp-sec lp-sec--cream">
      <div className="lp-wrap lp-studio">
        <div className="lp-studio__collage">
          {lpStudioImages.map((img) => (
            <div key={img.src} className="lp-studio__img">
              <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 22vw, 50vw" quality={70} className="lp-cover" style={{ objectPosition: img.pos }} />
            </div>
          ))}
        </div>
        <div className="lp-studio__card">
          <p className="lp-kicker">Visit us</p>
          <h2 className="lp-h2 lp-h2--sm">See materials in person at our Vaishali Nagar studio</h2>
          <p className="lp-lead">Bring your floor plan, touch the finishes and meet the designers who would work on your home.</p>
          <address className="lp-studio__addr">
            <LpPinIcon />
            <span>{luxoraLegalEntity.address}</span>
          </address>
          <div className="lp-actions">
            <LpWhatsAppLink message="Hi Luxora, I would like to visit your studio in Vaishali Nagar." location="lp_studio" className="lp-btn lp-btn--wa lp-btn--pill">
              Book a studio visit
            </LpWhatsAppLink>
            <a href={LP_GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="lp-btn lp-btn--outline lp-btn--pill">
              Get directions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── FAQ ──────────────────────────────────────────────────────────── */

export function LpFaq() {
  return (
    <section className="lp-sec lp-sec--cream lp-sec--flushtop">
      <div className="lp-wrap lp-wrap--faq">
        <div className="lp-sechead lp-sechead--center">
          <h2 className="lp-h2 lp-h2--sm">Questions homeowners ask</h2>
        </div>
        <div className="lp-faq">
          {lpFaq.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                <span>{f.q}</span>
                <span className="lp-faq__sign" aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <p className="lp-faq__more">
          Have another question?{' '}
          <LpWhatsAppLink message="Hi Luxora, I have a question about full home interiors." location="lp_faq" className="lp-inlinelink" icon={false}>
            Ask us on WhatsApp
          </LpWhatsAppLink>
        </p>
      </div>
    </section>
  );
}

/* ── Final ────────────────────────────────────────────────────────── */

export function LpFinal() {
  return (
    <section id="lp-final" className="lp-final">
      <Image src={lpFinalImage.src} alt="" fill sizes="100vw" quality={60} className="lp-cover" style={{ objectPosition: lpFinalImage.pos }} />
      <div className="lp-final__shade" aria-hidden="true" />
      <div className="lp-wrap lp-final__grid">
        <div className="lp-final__copy">
          <h2 className="lp-final__title">
            See your whole home in 3D. <span className="lp-hero__accent">Start with a free site visit.</span>
          </h2>
          <p className="lp-lead lp-lead--light">A designer measures your home, understands how your family lives and starts your 3D design.</p>
          <div className="lp-actions">
            <LpWhatsAppLink location="lp_final" className="lp-btn lp-btn--wa lp-btn--pill">
              WhatsApp us
            </LpWhatsAppLink>
            <LpCallLink location="lp_final" className="lp-btn lp-btn--ghostlight lp-btn--pill" />
          </div>
        </div>
        <div className="lp-final__form">
          <LpLeadForm placement="final" />
        </div>
      </div>
    </section>
  );
}

/* ── Footer ───────────────────────────────────────────────────────── */

export function LpFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap lp-footer__grid">
        <p>
          © {new Date().getFullYear()} {luxoraLegalEntity.name}. {luxoraLegalEntity.brandLine}.
        </p>
        <nav aria-label="Legal" className="lp-footer__links">
          <LpCallLink location="lp_footer" className="lp-footer__link">
            Call {luxoraContact.phone.display}
          </LpCallLink>
          <a href="/privacy-policy">Privacy policy</a>
          <a href="/terms-conditions">Terms</a>
          <a href="/disclaimer">Disclaimer</a>
        </nav>
      </div>
    </footer>
  );
}
