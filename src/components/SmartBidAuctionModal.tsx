import React, { useState, useEffect } from 'react';
import { Project, Proposal } from '../types';
import { useApp } from '../context/AppContext';
import { scoreToStars } from '../lib/ratings';
import { X, Clock, AlertTriangle, TrendingDown, ShieldAlert, Award, ArrowRight, CheckCircle2, Star } from 'lucide-react';

interface SmartBidAuctionModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

export const SmartBidAuctionModal: React.FC<SmartBidAuctionModalProps> = ({ project, isOpen, onClose }) => {
  const { proposals, submitAuctionBid, currentUser, openAuthModal } = useApp();
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 13,
    minutes: 45,
    seconds: 20
  });

  const auction = project.auctionSettings;
  const projectProposals = proposals.filter(p => p.projectId === project.id && p.isAuctionBid);

  // Initialize recommended bid
  useEffect(() => {
    if (auction) {
      const minStep = auction.lowestCurrentBidINR - auction.minDecrementINR;
      setBidAmount(Math.max(auction.floorPriceINR, minStep));
    }
  }, [auction]);

  // Live timer tick
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isOpen || !auction) return null;

  const handlePlaceBid = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const res = submitAuctionBid(project.id, Number(bidAmount));
    if (!res.success) {
      setErrorMsg(res.message);
    } else {
      setSuccessMsg(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-white flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-emerald-400" />
                <span>SmartBid™ Competitive Auction Console</span>
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Live Reverse Auction
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 line-clamp-1">{project.title}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Auction Ticker & Countdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50 border-b border-slate-200">
          <div className="p-4">
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Auction Closes In</span>
            </span>
            <div className="text-xl font-mono font-bold text-slate-900 tabular-nums mt-1">
              {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
            </div>
            <span className="text-[11px] text-slate-500">Fixed closing time</span>
          </div>

          <div className="p-4">
            <span className="text-xs text-slate-500">Current Lowest Bid</span>
            <div className="text-xl font-mono font-bold text-emerald-700 tabular-nums mt-1">
              ₹{auction.lowestCurrentBidINR.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500">{auction.activeBidsCount} qualifying bids received</span>
          </div>

          <div className="p-4">
            <span className="text-xs text-slate-500">Protection Floor Price</span>
            <div className="text-xl font-mono font-bold text-slate-900 tabular-nums mt-1">
              ₹{auction.floorPriceINR.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500">Protects fair market compensation</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Fair Evaluation Banner (Mandated by Section 2.B & 8) */}
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <span className="font-semibold">SmartBid Selection Rule:</span> This project will <span className="font-semibold underline">not</span> be automatically awarded to the lowest bidder. The client makes the final decision based on verified 5-star client reviews, milestone execution architecture, and portfolio relevance.
            </div>
          </div>

          {/* Place a Bid Form (If freelancer) */}
          {!currentUser ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-2">
              <p className="text-xs text-slate-700">Please sign in as a verified Freelancer to place auction bids.</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal('freelancer');
                }}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-xs"
              >
                Sign In as Freelancer
              </button>
            </div>
          ) : currentUser.role === 'freelancer' ? (
            <form onSubmit={handlePlaceBid} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-800">
                  Submit Revised Bid (Minimum step: -₹{auction.minDecrementINR.toLocaleString('en-IN')})
                </label>
                <span className="text-[11px] text-slate-500">Floor: ₹{auction.floorPriceINR.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">₹</span>
                  <input
                    type="number"
                    step={500}
                    min={auction.floorPriceINR}
                    max={auction.lowestCurrentBidINR - auction.minDecrementINR}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 text-xs font-mono font-medium border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <span>Place Bid</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {errorMsg && (
                <p className="text-xs text-rose-600 font-medium">{errorMsg}</p>
              )}
              {successMsg && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{successMsg}</span>
                </div>
              )}
            </form>
          ) : (
            <div className="p-3 bg-slate-100 border border-slate-200 rounded-md text-xs text-slate-600">
              You are currently viewing as <span className="font-semibold text-slate-900">{currentUser.name} ({currentUser.role})</span>. Switch to a Freelancer profile to place a competitive bid.
            </div>
          )}

          {/* Bid History Table / Audit Log */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Transparent Bid Log</h3>
              <span className="text-xs text-slate-500 font-mono">Audit trail</span>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 border-b border-slate-200 text-slate-600 font-medium">
                  <tr>
                    <th className="py-2.5 px-3">Freelancer</th>
                    <th className="py-2.5 px-3">Rating</th>
                    <th className="py-2.5 px-3">Bid Amount</th>
                    <th className="py-2.5 px-3">Delivery Timeline</th>
                    <th className="py-2.5 px-3">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {projectProposals.map((prop, idx) => (
                    <tr key={prop.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 flex items-center gap-2">
                        <img src={prop.freelancerAvatar} alt={prop.freelancerName} className="w-5 h-5 rounded-full object-cover" />
                        <span className="font-semibold text-slate-900">{prop.freelancerName}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-amber-700 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {scoreToStars(prop.kaamScore).toFixed(1)} / 5.0
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 tabular-nums">
                        ₹{prop.proposedAmountINR.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {prop.deliveryTimelineDays} days
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {prop.submittedAt}
                      </td>
                    </tr>
                  ))}
                  {projectProposals.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-slate-500">
                        No public bids placed yet. Be the first to place an opening quote!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">Enforced by SmartBid Rules Engine</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
