/**
 * Google reviews shown on the landing page.
 *
 * Quoted word for word from Luxora Interiors' public Google Business Profile
 * (screenshots supplied by the owner, 16 Dec 2026). Where Google cut a long
 * review short, or a sentence is left out, the quote shows "…" — never add,
 * edit or paraphrase words. No photos, surnames or localities.
 */
export interface LpReview {
  quote: string;
  /** First name and initial, as shown on Google. */
  name: string;
  /** Optional context the review itself states, e.g. "Showroom owner". */
  context?: string;
}

export const LP_REVIEWS_ARE_REAL = true;

export const lpReviews: LpReview[] = [
  {
    quote:
      'The interior style was exactly to my taste. The team at Luxora was very interactive and cooperative. … The work was finished almost a week before the finalised date and the final outcome was splendid. I would genuinely recommend them to others.',
    name: 'Shweta S.',
  },
  {
    quote:
      'Really happy with the work by the entire design team. They were professional, creative, responsive, and paid great attention to detail throughout the project. They understood our requirements perfectly and brought the vision to life …',
    name: 'Deepak P.',
  },
  {
    quote:
      'I had an excellent experience with Luxora’s interior consultancy. Their team provided great support in every technical aspect of execution, ensuring a smooth process. The teamwork was outstanding, and I highly recommend Luxora for top-quality interior solutions.',
    name: 'Amit C.',
  },
  {
    quote:
      'Excellent interior work by Luxora! The team was professional, creative, and attentive to every detail. They transformed our garment showroom beautifully with a perfect blend of modern design, functionality, and premium finishing.',
    name: 'Jai S.',
    context: 'Showroom owner',
  },
];
