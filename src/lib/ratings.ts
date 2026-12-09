import { FreelancerProfile, KaamScoreBreakdown, Review } from '../types';

export interface FreelancerRatingSummary {
  rating: number;
  reviewCount: number;
  freelancerReviews: Review[];
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

/**
 * Convert legacy 0–100 score values to a 5-star scale (0.0 – 5.0).
 * New accounts with 0 score return 0.0 until real completed work is reviewed.
 */
export function scoreToStars(score100?: number): number {
  if (typeof score100 !== 'number' || Number.isNaN(score100) || score100 <= 0) return 0;
  if (score100 <= 5) return Number(Math.max(0, Math.min(5, score100)).toFixed(1));
  const mapped = score100 / 20;
  return Number(Math.max(0, Math.min(5.0, mapped)).toFixed(1));
}

export function getFreelancerRatingSummary(
  freelancer: Pick<FreelancerProfile, 'id' | 'userId' | 'name' | 'kaamScore'>,
  allReviews: Review[]
): FreelancerRatingSummary {
  const matched = allReviews.filter(
    (r) =>
      (freelancer.id && r.revieweeId === freelancer.id) ||
      (freelancer.userId && r.revieweeId === freelancer.userId)
  );

  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  if (matched.length > 0) {
    let sum = 0;
    matched.forEach((r) => {
      const clamped = Math.max(1, Math.min(5, Math.round(r.overallRating))) as 1 | 2 | 3 | 4 | 5;
      distribution[clamped] += 1;
      sum += r.overallRating;
    });
    return {
      rating: Number((sum / matched.length).toFixed(1)),
      reviewCount: matched.length,
      freelancerReviews: matched,
      distribution
    };
  }

  return {
    rating: 0,
    reviewCount: 0,
    freelancerReviews: [],
    distribution
  };
}

export function getBreakdownStarRating(score?: KaamScoreBreakdown): number {
  if (!score || score.overall <= 0) return 0;
  return scoreToStars(score.overall);
}
