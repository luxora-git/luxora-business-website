/**
 * Google reviews shown on the landing page.
 *
 * Paste verbatim Google reviews here, with the reviewer's consent. Never
 * invent, edit or paraphrase a review. While LP_REVIEWS_ARE_REAL is false or
 * the list is empty, the page shows only the rating, the review count and a
 * link to the Google profile.
 */
export interface LpReview {
  quote: string;
  firstName: string;
  /** e.g. "apartment owner", "villa owner". */
  homeType: string;
  /** e.g. "March 2026". */
  monthYear: string;
  sourceUrl: string;
}

export const LP_REVIEWS_ARE_REAL = false;

export const lpReviews: LpReview[] = [];
