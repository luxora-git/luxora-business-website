/**
 * Content for the Google Ads landing page /lp/interior-design-jaipur (v3).
 *
 * Design: the owner-approved Claude Design mockup (rich, Bonito/Livspace
 * style) in the luxora.in colour theme. Positioning: full home interiors
 * (whole homes, villas, complete renovations) in Jaipur. By the owner's
 * instruction there is NO price on this page; budget is asked in the form only.
 *
 * Rules for anyone editing this file:
 *  • Every claim must already be stated in lib/content/global/stats.ts or on
 *    luxora.in. No invented reviews, awards, press or client names.
 *  • Banned anywhere on the page: "turnkey", "affordable", "all-inclusive",
 *    "no hidden costs", "transparent pricing", any ₹ figure (the budget chips
 *    in the form are the only exception), refunds/cancellations, urgency.
 *  • Images are real Luxora project renders (client-approved 3D designs) from
 *    public/img/PROJECT BASED, never the AI images. Captions describe what is
 *    visible and never name a client, locality, BHK count or area.
 */

const encode = (p: string) => p.split('/').map(encodeURIComponent).join('/');
export const project = (p: string) => `/img/PROJECT%20BASED/${encode(p)}`;

export interface LpImg {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position. */
  pos?: string;
}

const RENDER = ', a 3D design by Luxora';

/* ── Hero ─────────────────────────────────────────────────────────── */

export type LpHeadlineKey = 'default' | 'villa' | 'apartment' | 'renovation';

/** H1 variants, picked server-side from a whitelisted ?h= value. `accent` is set in gold italic. */
export const lpHeadlines: Record<LpHeadlineKey, { before: string; accent: string; after: string }> = {
  default: { before: 'Full Home Interiors in Jaipur, ', accent: 'designed and built', after: ' by one team' },
  villa: { before: 'Villa and Independent House Interiors in Jaipur, ', accent: 'designed and built', after: ' by one team' },
  apartment: { before: '3BHK and 4BHK Apartment Interiors in Jaipur, ', accent: 'designed and built', after: ' by one team' },
  renovation: { before: 'Complete Home Renovation in Jaipur, ', accent: 'designed and built', after: ' by one team' },
};

export const lpHero = {
  badge: "Jaipur's full home interior studio",
  lede: 'For 3BHK and 4BHK apartments, independent houses, villas and complete renovations. See every room in 3D before any work begins.',
  mobile: {
    src: project('LIVING ROOM DESIGN/Paritosh ji Living A01_View050000.webp'),
    width: 901,
    height: 1600,
    pos: '50% 40%',
    alt: `Living room interior${RENDER}`,
  },
  desktop: {
    src: project('LIVING ROOM DESIGN/Vizora House G.F. A01_View010000.webp'),
    width: 1600,
    height: 1000,
    pos: '60% 60%',
    alt: `Living room interior${RENDER}`,
  },
};

/* ── The Luxora promise ───────────────────────────────────────────── */

export type LpIconName = 'home' | 'cube' | 'lock' | 'person';

export const lpPromise: { icon: LpIconName; title: string; text: string }[] = [
  { icon: 'home', title: 'Free site visit', text: 'A designer visits, measures every room and understands how your family lives.' },
  { icon: 'cube', title: '3D design of every room', text: 'See your whole home in photorealistic 3D and refine it before anything is built.' },
  { icon: 'lock', title: 'Quote locked at sign-off', text: 'Approve the design and materials and your quote is locked. No surprise add-ons.' },
  { icon: 'person', title: 'One project manager', text: 'A single point of contact from the first visit to the day you move in.' },
];

/* ── Stat tiles (every figure from stats.ts) ──────────────────────── */

export const lpStats: { figure: string; line: string; tone: 'espresso' | 'brown' | 'deep' | 'gold' | 'muted' | 'ivory' }[] = [
  { figure: '500+', line: 'Homes designed and delivered', tone: 'espresso' },
  { figure: '10+ Years', line: 'Of designing and building complete homes', tone: 'brown' },
  { figure: '45 Days', line: 'Average full-home delivery, confirmed at sign-off', tone: 'deep' },
  { figure: '10-Year', line: 'Structural warranty on our work', tone: 'gold' },
  { figure: '150-Point', line: 'Quality check on every room before handover', tone: 'muted' },
  { figure: '50+', line: 'In-house design experts', tone: 'ivory' },
];

/* ── Home types (with form presets) ───────────────────────────────── */

export type LpPlanLabel =
  | 'Complete home interiors'
  | 'A new villa or house'
  | 'Full renovation of my home'
  | 'Just a kitchen or a few rooms';
export type LpHomeType = 'Apartment' | 'Independent House / Villa';

export interface LpPreset {
  plan: LpPlanLabel;
  homeType?: LpHomeType;
}

export const lpHomes: {
  key: string;
  tag: string;
  title: string;
  text: string;
  preset: LpPreset;
  image: LpImg;
}[] = [
  {
    key: 'apartment',
    tag: '3BHK and 4BHK',
    title: 'Apartments',
    text: 'Every room planned around how your family lives.',
    preset: { plan: 'Complete home interiors', homeType: 'Apartment' },
    image: {
      src: project('MODULAR KITCHEN/DD khandelwal kitchen A01.webp'),
      width: 1600,
      height: 1600,
      pos: '60% 60%',
      alt: `Modular kitchen with a breakfast counter${RENDER}`,
    },
  },
  {
    key: 'villa',
    tag: 'Multi-floor homes',
    title: 'Villas and independent houses',
    text: 'Staircases, double-height rooms, pooja rooms and terraces, designed as one.',
    preset: { plan: 'A new villa or house', homeType: 'Independent House / Villa' },
    image: {
      src: project('LIVING ROOM DESIGN/Paritosh ji Living A01_View040000.webp'),
      width: 901,
      height: 1600,
      pos: '40% 35%',
      alt: `Double-height living room with a staircase${RENDER}`,
    },
  },
  {
    key: 'renovation',
    tag: 'Live-in friendly',
    title: 'Complete renovations',
    text: 'Your current home, redone end to end, room by room if you stay in.',
    preset: { plan: 'Full renovation of my home' },
    image: {
      src: project('LIVING ROOM DESIGN/Rakesh ji living A01_View010000.webp'),
      width: 1600,
      height: 1600,
      pos: '40% 60%',
      alt: `Formal living room with panelled walls${RENDER}`,
    },
  },
];

/* ── Room gallery ─────────────────────────────────────────────────── */

export interface LpRoom {
  room: string;
  caption: string;
  image: LpImg;
  /** Extra scale (from `origin`) to push a watermark or appliance logo out of frame. */
  zoom?: number;
  origin?: string;
}

export const lpRooms: LpRoom[] = [
  {
    room: 'Living',
    caption: 'Living area divided by a cane and metal screen',
    image: { src: project('LIVING ROOM DESIGN/Ved Prakash Living dining B_View010000.webp'), width: 1600, height: 942, pos: '45% 50%', alt: `Living area divided by a cane and metal screen${RENDER}` },
  },
  {
    room: 'Entrance',
    caption: 'Entrance hall with an inlaid floor and bronze-toned double doors',
    image: { src: project('FOYER DESIGN/krish ji entrance+kitchen+dining area A01_View020100 lux.webp'), width: 1600, height: 1600, pos: '50% 0%', alt: `Entrance hall with an inlaid floor and bronze-toned double doors${RENDER}` },
    // The bottom of this render carries a watermark: anchor to the top and zoom from there.
    zoom: 1.12,
    origin: '50% 0%',
  },
  {
    room: 'Dining',
    caption: 'Dining room with arched doorways and lit crockery units',
    image: { src: project('DINING ROOM DESIGN/Rakesh ji living C01_View020000.webp'), width: 1600, height: 1600, pos: '50% 50%', alt: `Dining room with arched doorways and lit crockery units${RENDER}` },
  },
  {
    room: 'Kitchen',
    caption: 'Kitchen with a curved island and fluted cabinets',
    image: { src: project('MODULAR KITCHEN/Krish ji C01_View010000.webp'), width: 1600, height: 1600, pos: '100% 60%', alt: `Kitchen with a curved island and fluted cabinets${RENDER}` },
    // Zoom toward the right so the branded hood on the far left leaves the frame.
    zoom: 1.2,
    origin: '100% 60%',
  },
  {
    room: 'Bedroom',
    caption: 'Canopy bed with an oxblood headboard and panelled wall',
    image: { src: project('MASTER BEDROOM DESIGN/Vizora House G.F. A01_View070000.webp'), width: 1600, height: 1000, pos: '50% 50%', alt: `Canopy bed with an oxblood headboard and panelled wall${RENDER}` },
  },
  {
    room: 'Dressing room',
    caption: 'Walk-in dressing room with glass-fronted wardrobes',
    image: { src: project('WARDROBE DESIGN/GAUTMA JI M. BEDROOM DRESSING A01.webp'), width: 1600, height: 1000, pos: '50% 50%', alt: `Walk-in dressing room with glass-fronted wardrobes${RENDER}` },
  },
  {
    room: 'Bathroom',
    caption: 'Bathroom with a floating vanity and a lit towel shelf',
    image: { src: project('BATHROOM DESIGN/Krish ji Dressing A01_View060000.webp'), width: 900, height: 1600, pos: '50% 45%', alt: `Bathroom with a floating vanity and a lit towel shelf${RENDER}` },
  },
  {
    room: 'Pooja room',
    caption: 'Pooja room with a scalloped arch and lotus ceiling',
    image: { src: project('POOJA ROOM DESIGN/Krish ji f.f. mandir A01.webp'), width: 1600, height: 1600, pos: '50% 50%', alt: `Pooja room with a scalloped arch and lotus ceiling${RENDER}` },
  },
];

/* ── 360° tour ────────────────────────────────────────────────────── */

export const LP_VR = {
  url: 'https://vr.luxora.in/viewer/index.php?code=c4ca4238a0b923820dcc509a6f75849b',
  cover: {
    src: project('LIVING ROOM DESIGN/Karamveer ji G.F. A01_View070000.webp'),
    width: 1600,
    height: 1600,
    pos: '50% 55%',
    alt: `Living room with arched lit niches${RENDER}`,
  } as LpImg,
};

/* ── Process (a real sequence, so it is numbered) ─────────────────── */

export const lpProcess = [
  { title: 'Free site visit', text: 'We measure every room and learn how your family uses the home.' },
  { title: 'Your home in 3D', text: 'Every room designed in 3D and refined with your designer.' },
  { title: 'Quote locked', text: 'Approve the design and materials, and the quote is fixed.' },
  { title: 'Built by one team', text: 'One project manager runs the work, with weekly updates.' },
  { title: 'Checked and handed over', text: 'A 150-point check on every room before you move in.' },
];

export const lpProcessFootnote = 'Average full-home delivery is 45 days. Your designer confirms the timeline for your home at sign-off.';

/* ── Comparison ───────────────────────────────────────────────────── */

export const lpCompare = [
  { row: 'Design and build', yourself: 'Separate people, separate scopes', luxora: 'One studio for design and execution' },
  { row: 'Point of contact', yourself: 'You coordinate every trade', luxora: 'One designer and one project manager' },
  { row: 'Seeing the design', yourself: 'Drawings and reference photos', luxora: 'Every room in 3D before work begins' },
  { row: 'The quote', yourself: 'Separate quotes from each trade', luxora: 'One quote, locked at sign-off' },
  { row: 'Quality and warranty', yourself: 'Varies by contractor', luxora: '150-point check and a 10-year structural warranty' },
];

/* ── FAQ ──────────────────────────────────────────────────────────── */

export const lpFaq = [
  {
    q: 'How is the cost of a full home worked out?',
    a: 'It depends on the size of your home, the rooms you include and the materials you choose. We visit, measure and understand your brief first, then quote. Once you sign off the design and materials, the quote is locked.',
  },
  { q: 'Is the site visit really free?', a: 'Yes. A designer visits, measures every room and talks through how your family uses the home, at no charge.' },
  {
    q: 'Will we see the design before work starts?',
    a: 'Yes. Every room is designed in photorealistic 3D and you refine it with your designer before anything is built. The images on this page are 3D designs like the ones you will receive.',
  },
  { q: 'How long does a full home take?', a: 'Our average delivery time is 45 days. Your designer confirms the timeline for your home when the design is signed off.' },
  { q: 'Who will we deal with during the project?', a: 'One designer and one project manager, from the first visit to handover, with weekly progress updates.' },
  {
    q: 'Is the quoted price final?',
    a: 'Yes. Once your design and material selections are signed off, the quote is locked, with no surprise add-ons. Any change you ask for afterwards is quoted separately, before work on it begins.',
  },
  {
    q: 'Do you only take on complete homes?',
    a: 'Complete homes are what we specialise in. If you need a kitchen or a few rooms, choose that in the form and we will tell you how we can help.',
  },
  {
    q: 'Can we live at home during the work?',
    a: 'For full homes we recommend moving out, so the team can work in every room at once. If that is not possible, we phase the work room by room.',
  },
  {
    q: 'What warranty do you give?',
    a: 'Our work carries a 10-year structural warranty, and every room is checked against our 150-point list before handover.',
  },
  {
    q: 'Do you take on homes outside Jaipur?',
    a: 'Our studio is in Vaishali Nagar, Jaipur. If your home is outside the city, tell us in the form and we will confirm whether we can take it on.',
  },
];

/* ── Studio and final ─────────────────────────────────────────────── */

export const lpStudioImages: LpImg[] = [
  { src: project('POOJA ROOM DESIGN/Rakesh ji Maheshwari A02.webp'), width: 1600, height: 1600, alt: `Prayer room with a carved jaali arch${RENDER}` },
  { src: project('MASTER BEDROOM DESIGN/Vizora House F.F. A01_View180000_View02000.webp'), width: 1600, height: 1600, pos: '62% 50%', alt: `Bedroom with a backlit arched headboard wall${RENDER}` },
  { src: project('WARDROBE DESIGN/Krish ji Dressing A01_View030000.webp'), width: 900, height: 1600, pos: '50% 30%', alt: `Dressing room with a ribbon chandelier${RENDER}` },
  // (Not the D01/C01 kitchens here: their hoods carry an appliance brand logo that a square crop would show.)
  { src: project('FOYER DESIGN/Rakesh ji living A01_View040000.webp'), width: 1600, height: 1600, pos: '50% 55%', alt: `Console and screen in a panelled foyer${RENDER}` },
];

export const lpFinalImage: LpImg = {
  src: project('LIVING ROOM DESIGN/Karamveer ji G.F. A01_View110000.webp'),
  width: 1600,
  height: 1600,
  pos: '50% 50%',
  alt: '',
};

/** A callback window the team can keep, e.g. "24 hours". null = the page promises no time. */
export const LP_CALLBACK_PROMISE: string | null = null;

/** Google Maps search for the studio's Business Profile (rating, reviews, directions). */
export const LP_GOOGLE_PROFILE_URL = 'https://www.google.com/maps/search/?api=1&query=Luxora+Interiors+Vaishali+Nagar+Jaipur';
