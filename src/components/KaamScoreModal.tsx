import React, { useState } from 'react';
import { KaamScoreBreakdown } from '../types';
import { useApp } from '../context/AppContext';
import { getFreelancerRatingSummary } from '../lib/ratings';
import { ShieldCheck, CheckCircle2, Clock, Star, X, MessageSquare, Send } from 'lucide-react';

interface KaamScoreModalProps {
  score: KaamScoreBreakdown;
  freelancerName: string;
  freelancerId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const KaamScoreModal: React.FC<KaamScoreModalProps> = ({
  score,
  freelancerName,
  freelancerId,
  isOpen,
  onClose
}) => {
  const { freelancers, reviews, contracts, addFreelancerReview, showToast } = useApp();

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [projectTitle, setProjectTitle] = useState('');
  const [comment, setComment] = useState('');

  if (!isOpen) return null;

  const matchedFreelancer = freelancers.find(
    (f) =>
      (freelancerId && (f.id === freelancerId || f.userId === freelancerId)) ||
      f.name.toLowerCase() === freelancerName.toLowerCase()
  );

  const resolvedRevieweeId = matchedFreelancer?.id || freelancerId || '';

  const completedContractsForFreelancer = contracts.filter(
    (c) =>
      resolvedRevieweeId &&
      (c.freelancerId === resolvedRevieweeId || (matchedFreelancer?.userId && c.freelancerId === matchedFreelancer.userId)) &&
      (c.status === 'completed' || c.milestones.some((m) => m.status === 'approved_released'))
  );
  const hasCompletedWork = completedContractsForFreelancer.length > 0 || (score.totalCompletedProjects || 0) > 0;

  const summary = getFreelancerRatingSummary(
    {
      id: resolvedRevieweeId,
      userId: matchedFreelancer?.userId || resolvedRevieweeId,
      name: freelancerName,
      kaamScore: score
    },
    reviews
  );

  const totalDistCount = Object.values(summary.distribution).reduce((a, b) => a + b, 0) || 1;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 10) {
      showToast('Review Too Short', 'Please write at least 10 characters about working with this freelancer.', 'warning');
      return;
    }

    addFreelancerReview({
      revieweeId: resolvedRevieweeId,
      projectTitle: projectTitle.trim() || 'Verified SCALIA Project',
      overallRating: selectedStars,
      skillRating: selectedStars,
      communicationRating: selectedStars,
      adherenceRating: selectedStars,
      comment: comment.trim()
    });

    setProjectTitle('');
    setComment('');
    setSelectedStars(5);
    setShowReviewForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Single-Color Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>5-Star Ratings &amp; Verified Client Reviews</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {freelancerName}&apos;s client feedback and milestone delivery record
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors"
            aria-label="Close ratings modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 bg-white">
          {/* Overall 5-Star Summary Card */}
          <div className="p-4 border border-slate-200 rounded-md bg-white grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 sm:border-r border-slate-200 sm:pr-5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                Overall Client Rating
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-extrabold text-slate-900 tabular-nums">
                  {summary.rating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500 font-medium">/ 5.0</span>
              </div>
              <div className="flex items-center gap-1 mt-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(summary.rating)
                        ? 'text-amber-500 fill-amber-400'
                        : 'text-slate-200 fill-slate-100'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Based on <strong className="text-slate-800">{summary.reviewCount}</strong> verified reviews ·{' '}
                <strong className="text-slate-800">{score.onTimeDeliveryPercentage}%</strong> on-time delivery
              </p>
            </div>

            {/* 5-Star Breakdown Bars */}
            <div className="sm:col-span-7 space-y-1.5 text-xs">
              {([5, 4, 3, 2, 1] as const).map((starLevel) => {
                const count = summary.distribution[starLevel] || 0;
                const pct = Math.round((count / totalDistCount) * 100);
                return (
                  <div key={starLevel} className="flex items-center gap-2.5">
                    <span className="w-8 font-mono font-semibold text-slate-700 text-[11px]">
                      {starLevel} ★
                    </span>
                    <div className="flex-1 h-2 bg-slate-100 border border-slate-200 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-[11px] text-slate-500 tabular-nums">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Metrics Row */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 border border-slate-200 rounded-md bg-white">
              <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-600" />
                <span>Completed Jobs</span>
              </div>
              <div className="text-base font-bold text-slate-900 mt-1 font-mono">
                {score.totalCompletedProjects}
              </div>
            </div>
            <div className="p-3 border border-slate-200 rounded-md bg-white">
              <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                <Clock className="w-3.5 h-3.5 text-slate-600" />
                <span>On-Time Rate</span>
              </div>
              <div className="text-base font-bold text-slate-900 mt-1 font-mono">
                {score.onTimeDeliveryPercentage}%
              </div>
            </div>
            <div className="p-3 border border-slate-200 rounded-md bg-white">
              <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
                <span>Avg Response</span>
              </div>
              <div className="text-base font-bold text-slate-900 mt-1 font-mono">
                {score.avgResponseTimeHours}h
              </div>
            </div>
          </div>

          {/* Write a Review Toggle / Form */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-slate-600" />
                <span>Client Reviews ({summary.freelancerReviews.length})</span>
              </h3>
              {hasCompletedWork ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!projectTitle && completedContractsForFreelancer[0]) {
                      setProjectTitle(completedContractsForFreelancer[0].projectTitle);
                    }
                    setShowReviewForm(!showReviewForm);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
                >
                  {showReviewForm ? 'Cancel Review' : 'Write a Review'}
                </button>
              ) : (
                <span className="text-[11px] text-slate-500 font-medium">
                  Reviews unlock after completed work
                </span>
              )}
            </div>

            {showReviewForm && (
              <form
                onSubmit={handleReviewSubmit}
                className="p-4 border border-slate-200 rounded-md bg-white space-y-3 text-xs"
              >
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Select Your Star Rating *
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverStars(star)}
                        onMouseLeave={() => setHoverStars(0)}
                        onClick={() => setSelectedStars(star)}
                        className="p-1 focus:outline-hidden"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            star <= (hoverStars || selectedStars)
                              ? 'text-amber-500 fill-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-semibold text-slate-700">
                      {selectedStars}.0 / 5.0 Stars
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Project / Deliverable Title
                  </label>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. Payment Gateway Integration Sprint"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Your Review *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={`Share your experience working with ${freelancerName}...`}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish 5-Star Review</span>
                  </button>
                </div>
              </form>
            )}

            {/* Reviews List */}
            {summary.freelancerReviews.length > 0 ? (
              <div className="space-y-3">
                {summary.freelancerReviews.map((rev) => (
                  <div key={rev.id} className="p-4 border border-slate-200 rounded-md bg-white space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{rev.projectTitle}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {rev.reviewerName} · {rev.createdAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= Math.round(rev.overallRating)
                                  ? 'text-amber-500 fill-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-mono font-bold text-xs text-slate-900 ml-1">
                          {rev.overallRating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] text-slate-500">
                      <span>Quality: <strong className="text-slate-800">{rev.skillRating}/5</strong></span>
                      <span>Communication: <strong className="text-slate-800">{rev.communicationRating}/5</strong></span>
                      <span>On-Time: <strong className="text-slate-800">{rev.adherenceRating}/5</strong></span>
                      {rev.verifiedProject && (
                        <span className="text-slate-700 font-semibold">✓ Verified Project Vault Contract</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 border border-slate-200 rounded-md text-center text-xs text-slate-500">
                {hasCompletedWork
                  ? 'No written reviews yet. Click Write a Review above to publish the first verified client review.'
                  : '0 reviews yet. Ratings and reviews update automatically once work is completed on SCALIA.'}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-white flex items-center justify-between">
          <span className="text-[11px] text-slate-500">Verified SCALIA Client Reviews · Zero Paid Boosts</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
