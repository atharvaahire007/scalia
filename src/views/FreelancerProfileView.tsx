import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KaamScoreModal } from '../components/KaamScoreModal';
import { InviteToProjectModal } from '../components/InviteToProjectModal';
import { PackageSelectModal } from '../components/PackageSelectModal';
import { getFreelancerRatingSummary } from '../lib/ratings';
import { ServicePackage } from '../types';
import { 
  ShieldCheck, 
  ShieldAlert,
  AlertCircle,
  MapPin, 
  Clock, 
  Star, 
  CheckCircle2, 
  Award, 
  ExternalLink, 
  ArrowLeft, 
  MessageSquare, 
  Briefcase, 
  Calendar, 
  Languages,
  Zap,
  Package
} from 'lucide-react';

interface FreelancerProfileViewProps {
  username: string;
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const FreelancerProfileView: React.FC<FreelancerProfileViewProps> = ({ username, navigate }) => {
  const { 
    freelancers, 
    reviews, 
    addFreelancerReview,
    createOrOpenConversation, 
    currentUser, 
    openAuthModal, 
    showToast 
  } = useApp();
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewProjectTitle, setReviewProjectTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  const freelancer = freelancers.find(f => f.userId === username || f.id === username) || freelancers[0];
  if (!freelancer) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto">
          <Briefcase className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Freelancer Profile Not Found</h2>
        <p className="text-xs text-slate-600">
          This freelancer profile is not available yet. Explore verified professionals in the SCALIA talent directory.
        </p>
        <button
          type="button"
          onClick={() => navigate('talent')}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
        >
          Browse Freelancers
        </button>
      </div>
    );
  }
  const ratingSummary = getFreelancerRatingSummary(freelancer, reviews);
  const freelancerReviews = ratingSummary.freelancerReviews;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('client');
      showToast('Sign In Required', 'Please sign in to submit a verified review.', 'info');
      return;
    }
    if (!reviewComment.trim()) return;
    addFreelancerReview({
      revieweeId: freelancer.id,
      projectTitle: reviewProjectTitle.trim() || 'SCALIA Project Engagement',
      overallRating: reviewRating,
      skillRating: reviewRating,
      communicationRating: reviewRating,
      adherenceRating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewProjectTitle('');
    setReviewComment('');
    setReviewRating(5);
    setShowReviewForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => navigate('talent')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Talent Directory</span>
        </button>
      </div>

      {/* Main Hero Card */}
      <div className="p-8 bg-white rounded-xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <img
              src={freelancer.avatar}
              alt={freelancer.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-slate-200 shadow-xs shrink-0"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{freelancer.name}</h1>
                {freelancer.kycVerified && (
                  <span className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Government ID Verified</span>
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-700">{freelancer.title}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{freelancer.city}, {freelancer.state}</span>
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Languages className="w-3.5 h-3.5 text-slate-400" />
                  <span>{freelancer.languages.join(', ')}</span>
                </span>
                <span>·</span>
                <span className="text-emerald-700 font-medium">{freelancer.availability}</span>
              </div>
            </div>
          </div>

          {/* 5-Star Rating & Rates Block */}
          <div className="flex flex-col sm:items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsScoreModalOpen(true)}
              className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-left sm:text-right transition-colors"
            >
              <div className="flex items-center sm:justify-end gap-1.5 text-slate-700 text-xs font-semibold">
                <span>Verified 5-Star Rating</span>
              </div>
              <div className="flex items-center sm:justify-end gap-2 mt-1">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(ratingSummary.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xl font-mono font-extrabold text-slate-900 tabular-nums">
                  {ratingSummary.rating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500 font-normal">/ 5.0</span>
              </div>
              <span className="text-[11px] text-indigo-600 font-semibold block mt-1">
                {ratingSummary.reviewCount} verified reviews · View breakdown
              </span>
            </button>

            <div className="text-left sm:text-right">
              <span className="text-xs text-slate-500">Hourly Rate</span>
              <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                ₹{freelancer.hourlyRateINR.toLocaleString('en-IN')}/hr
              </div>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-xs text-slate-600 font-mono">
            <div>
              <span className="text-slate-400 block text-[10px]">COMPLETED</span>
              <span className="font-bold text-slate-900">{freelancer.kaamScore.totalCompletedProjects} Projects</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">ON-TIME RATE</span>
              <span className="font-bold text-emerald-700">{freelancer.kaamScore.onTimeDeliveryPercentage}%</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">AVG RESPONSE</span>
              <span className="font-bold text-slate-900">{freelancer.kaamScore.avgResponseTimeHours} Hours</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  openAuthModal('client');
                  showToast('Sign In Required', 'Please sign in to message talent directly.', 'info');
                  return;
                }
                const convId = createOrOpenConversation(freelancer.id);
                navigate('messages', { conversationId: convId });
              }}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
              <span>Direct Message</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  openAuthModal('client');
                  showToast('Sign In Required', 'Please sign in to invite talent.', 'info');
                  return;
                }
                setIsInviteModalOpen(true);
              }}
              className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
            >
              Invite to Post a Project
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Left Bio & Portfolio + Right Service Packages & Credentials */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-8">
          {/* About / Bio */}
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">Professional Bio</h2>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              {freelancer.bio}
            </p>

            <div className="pt-3">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Technical Skills</span>
              <div className="flex flex-wrap gap-1.5">
                {freelancer.skills.map((skill, idx) => (
                  <span key={idx} className="text-xs text-slate-800 bg-slate-100 border border-slate-200 px-3 py-1 rounded">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Portfolio & Case Studies */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">Verified Portfolio & Case Studies</h2>
            <div className="space-y-4">
              {freelancer.portfolio.map((item) => (
                <div key={item.id} className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-slate-400 font-mono">{item.completedYear} · {item.category}</span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{item.title}</h3>
                    </div>
                    {item.clientOrOrg && (
                      <span className="text-[11px] text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded font-medium">
                        {item.clientOrOrg}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>

                  {item.metrics && (
                    <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-emerald-900 font-mono font-medium">
                      Outcome Metric: {item.metrics}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.skills.map((s, idx) => (
                      <span key={idx} className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Client Reviews & Write Review */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                  5-Star Client Reviews ({freelancerReviews.length})
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Average {ratingSummary.rating.toFixed(1)} out of 5.0 across verified SCALIA engagements
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
              >
                {showReviewForm ? 'Close Form' : 'Write a Review'}
              </button>
            </div>

            {showReviewForm && (
              <form
                onSubmit={handleReviewSubmit}
                className="p-5 bg-white rounded-lg border border-slate-200 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Rate {freelancer.name}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setReviewRating(starValue)}
                        className="p-0.5"
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            starValue <= reviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 hover:text-amber-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-1.5 font-mono font-bold text-slate-800">{reviewRating}.0 / 5.0</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Project / Deliverable Title
                  </label>
                  <input
                    type="text"
                    value={reviewProjectTitle}
                    onChange={(e) => setReviewProjectTitle(e.target.value)}
                    placeholder="e.g. Payment Gateway & GST Integration"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Your Written Review *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with delivery quality, communication, and timeliness..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md"
                  >
                    Publish Review
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {freelancerReviews.length === 0 ? (
                <div className="p-5 bg-white rounded-lg border border-slate-200 text-xs text-slate-500 text-center">
                  No written client reviews yet. Be the first to review {freelancer.name}.
                </div>
              ) : (
                freelancerReviews.map((rev) => (
                  <div key={rev.id} className="p-5 bg-white rounded-lg border border-slate-200 shadow-xs space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900">{rev.reviewerName}</span>
                        <span className="text-[11px] text-slate-400 ml-2 font-mono">{rev.createdAt}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= Math.round(rev.overallRating)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                        <span className="font-mono font-bold text-slate-800 ml-1">{rev.overallRating.toFixed(1)}</span>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-500 block font-mono">Contract: {rev.projectTitle}</span>
                    <p className="text-slate-700 leading-relaxed">"{rev.comment}"</p>
                    <div className="pt-1 flex items-center gap-1.5 text-[10px] text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Project Vault Payment Authenticated</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Fixed Packages & Badges */}
        <div className="space-y-6">
          {/* Service Packages */}
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Package className="w-4 h-4 text-indigo-600" />
              <span>Defined Service Packages</span>
            </h3>

            <div className="space-y-3">
              {freelancer.packages.map((pkg) => (
                <div key={pkg.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{pkg.name}</span>
                    <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                      {pkg.tier}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="text-lg font-bold text-slate-900">₹{pkg.priceINR.toLocaleString('en-IN')}</span>
                    <span className="text-slate-500 text-[11px]">/ {pkg.deliveryDays} days</span>
                  </div>

                  <ul className="space-y-1 text-slate-600 pt-1">
                    {pkg.features.map((f, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 text-[11px]">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        openAuthModal('client');
                        showToast('Sign In Required', 'Please sign in to order a service package.', 'info');
                        return;
                      }
                      setSelectedPackage(pkg);
                    }}
                    className="w-full mt-2 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors"
                  >
                    Select Package
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Authenticated Badges */}
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">Verified Trust Credentials</h3>
            <div className="space-y-2">
              {freelancer.kaamScore.verifiedBadges.map((badge, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-slate-800">{badge}</span>
                </div>
              ))}
            </div>

            {/* Statutory KYC Status Section */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Statutory KYC Status
              </span>
              <div className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                (currentUser?.kycStatus || 'verified') === 'verified'
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : (currentUser?.kycStatus || 'pending') === 'failed'
                  ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                  : (currentUser?.kycStatus || 'pending') === 'pending'
                  ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                  : 'bg-orange-50/70 border-orange-200 text-orange-950'
              }`}>
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5 capitalize">
                    {(currentUser?.kycStatus || 'verified') === 'verified' && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                    {(currentUser?.kycStatus || 'pending') === 'failed' && <ShieldAlert className="w-4 h-4 text-rose-600" />}
                    {(currentUser?.kycStatus || 'pending') === 'pending' && <Clock className="w-4 h-4 text-amber-600 animate-pulse" />}
                    {(currentUser?.kycStatus || 'incomplete') === 'incomplete' && <AlertCircle className="w-4 h-4 text-orange-600" />}
                    <span>Status: {currentUser?.kycStatus || 'verified'}</span>
                  </span>
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/80 border border-black/5">
                    194-O TDS
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed opacity-90">
                  {(currentUser?.kycStatus || 'verified') === 'verified'
                    ? 'PAN Card, Aadhaar, and Bank payout routing are audit-approved.'
                    : (currentUser?.kycStatus || 'pending') === 'failed'
                    ? 'Verification rejected. Action required on statutory documents.'
                    : (currentUser?.kycStatus || 'pending') === 'pending'
                    ? 'Compliance desk audit underway. Turnaround is ~1-2 hours.'
                    : 'Statutory documents incomplete. Re-upload missing records.'}
                </p>

                {currentUser && currentUser.id === freelancer.userId && (
                  <button
                    type="button"
                    onClick={() => navigate('dashboard-freelancer')}
                    className="w-full mt-1 py-1.5 font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg text-[11px] transition-colors shadow-2xs"
                  >
                    Manage KYC Documents in Workspace →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Star Ratings & Reviews Modal */}
      {isScoreModalOpen && (
        <KaamScoreModal
          score={freelancer.kaamScore}
          freelancerName={freelancer.name}
          freelancerId={freelancer.id}
          isOpen={isScoreModalOpen}
          onClose={() => setIsScoreModalOpen(false)}
        />
      )}

      {/* Invite To Project Modal */}
      {isInviteModalOpen && (
        <InviteToProjectModal
          freelancer={freelancer}
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
        />
      )}

      {/* Package Selection Modal */}
      {selectedPackage && (
        <PackageSelectModal
          packageItem={selectedPackage}
          freelancer={freelancer}
          isOpen={!!selectedPackage}
          onClose={() => setSelectedPackage(null)}
          onProceedToContract={() => {
            navigate('dashboard-client');
          }}
        />
      )}
    </div>
  );
};
