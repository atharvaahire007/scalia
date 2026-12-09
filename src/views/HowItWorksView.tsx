import React from 'react';
import { 
  Award, 
  TrendingDown, 
  Lock, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  IndianRupee,
  FileCheck,
  Scale
} from 'lucide-react';

interface HowItWorksViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const HowItWorksView: React.FC<HowItWorksViewProps> = ({ navigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center space-y-4">
        <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">How SCALIA Works</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          A Transparent, Indian-First Freelancing Marketplace
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Designed from the ground up to eliminate unfair bidding, arbitrary account suspensions, hidden forex fees, and unverified reviews.
        </p>
      </div>

      {/* 3 Steps for Clients */}
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-900">For Clients: From Project Brief to Delivery</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
            <span className="text-2xl font-black text-indigo-600 font-mono">01</span>
            <h3 className="text-sm font-bold text-slate-900">Post Project Scope</h3>
            <p className="text-slate-600 leading-relaxed">
              Describe your project in simple words. Structured templates help break down deliverables into clear, fair milestones and recommend realistic Indian market budgets.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
            <span className="text-2xl font-black text-indigo-600 font-mono">02</span>
            <h3 className="text-sm font-bold text-slate-900">SmartBid Proposal Comparison</h3>
            <p className="text-slate-600 leading-relaxed">
              Compare shortlisted candidates side-by-side. Inspect verified 5-star client reviews, on-time delivery metrics, and government ID verification rather than relying on vanity profiles.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
            <span className="text-2xl font-black text-indigo-600 font-mono">03</span>
            <h3 className="text-sm font-bold text-slate-900">Project Vault Payment Release</h3>
            <p className="text-slate-600 leading-relaxed">
              Deposit milestone funds into compliant RBI nodal accounts. Inspect delivered work, request revisions, and release payment only when satisfied.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Steps for Freelancers */}
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-900">For Freelancers: Building Verifiable Reputation</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
            <span className="text-2xl font-black text-emerald-600 font-mono">01</span>
            <h3 className="text-sm font-bold text-slate-900">Verify Identity &amp; Earn 5-Star Reviews</h3>
            <p className="text-slate-600 leading-relaxed">
              Authenticate your Aadhaar and PAN. Newcomers receive our "Fair Start" qualification boost to compete on merit without needing years of platform history.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
            <span className="text-2xl font-black text-emerald-600 font-mono">02</span>
            <h3 className="text-sm font-bold text-slate-900">Bid Smart with Approach Notes</h3>
            <p className="text-slate-600 leading-relaxed">
              Submit structured proposals with alternative technical approaches. In reverse auctions, floor prices prevent predatory undercutting.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
            <span className="text-2xl font-black text-emerald-600 font-mono">03</span>
            <h3 className="text-sm font-bold text-slate-900">Instant UPI & Bank Payouts</h3>
            <p className="text-slate-600 leading-relaxed">
              No waiting days for international wire transfers. Receive instant 24x7 payouts directly to your UPI VPA or bank account with automated 1% TDS Section 194-O credit.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Strip */}
      <div className="p-8 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h3 className="text-lg font-bold text-white">Ready to experience transparent Indian freelancing?</h3>
          <p className="text-xs text-slate-300 mt-1">Join thousands of verified professionals and fast-growing Indian businesses.</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('dashboard-client')}
            className="px-5 py-2.5 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors shadow-xs"
          >
            Post a Project
          </button>
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
          >
            Find Work
          </button>
        </div>
      </div>
    </div>
  );
};
