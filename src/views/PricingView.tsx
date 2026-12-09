import React from 'react';
import { CheckCircle2, ShieldCheck, IndianRupee, HelpCircle, ArrowRight } from 'lucide-react';
import { FeeCalculator } from '../components/FeeCalculator';

interface PricingViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const PricingView: React.FC<PricingViewProps> = ({ navigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Title */}
      <div className="text-center space-y-3">
        <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Fee Transparency</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Clear, Predictable Pricing for Indian Freelancers & Clients
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          No hidden payment processing fees, no currency conversion penalties, and zero bid proposal purchase packs.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Card 1: For Clients */}
        <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">For Clients & Businesses</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-slate-900 font-mono">0%</span>
              <span className="text-xs text-slate-500">Posting & Platform Commission</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Post unlimited projects, compare proposals side-by-side, and access verified Indian talent without paying platform markup fees.
            </p>

            <div className="space-y-2.5 pt-4 border-t border-slate-100 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Unlimited project postings</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Project Scope & Milestone Builder</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>SmartBid reverse auction option</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Project Vault nodal account protection</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>GST Tax Invoices with your company GSTIN</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('dashboard-client')}
            className="w-full py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
          >
            Post a Project Free
          </button>
        </div>

        {/* Card 2: For Freelancers */}
        <div className="p-8 bg-indigo-600 text-white rounded-2xl shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-xs font-semibold text-indigo-100 uppercase tracking-wider">For Freelancers</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white font-mono">5.0%</span>
              <span className="text-xs text-indigo-100">Flat Service Fee</span>
            </div>
            <p className="text-xs text-indigo-100 leading-relaxed">
              Keep 95% of your contract value. Unlike overseas portals charging 10%–20% plus 3–5% forex markups, SCALIA is tailored for high retention in India.
            </p>

            <div className="space-y-2.5 pt-4 border-t border-indigo-500 text-xs text-white">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Verified 5-star ratings &amp; client review system</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Instant UPI & direct IMPS bank payouts</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Zero bid tokens or connects to purchase</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Automatic 1% Section 194-O TDS credit & Form 16A</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Protected milestone vault holding</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('projects')}
            className="w-full py-2.5 text-xs font-bold text-indigo-700 bg-white hover:bg-slate-50 rounded-lg transition-colors shadow-xs"
          >
            Start Finding Work
          </button>
        </div>
      </div>

      {/* Interactive Fee Simulator */}
      <FeeCalculator navigate={navigate} />

      {/* Statutory Tax Compliance Section (Section 10) */}
      <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-4 text-xs">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Statutory Tax & Regulatory Architecture</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-600 leading-relaxed">
          <div className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-1">
            <span className="font-semibold text-slate-900 block">Section 194-O TDS Compliance:</span>
            <p className="text-[11px]">
              As an e-commerce operator, SCALIA deducts 1% Tax Deducted at Source (TDS) on gross milestone releases. This amount is deposited directly to the Income Tax Department against your PAN, visible on your AIS/26AS and available for offset against your annual income tax liability.
            </p>
          </div>

          <div className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-1">
            <span className="font-semibold text-slate-900 block">GST Invoicing & Input Tax Credit (ITC):</span>
            <p className="text-[11px]">
              Platform service fees are subject to 18% GST (9% CGST + 9% SGST / 18% IGST). Clients and registered freelancers holding a valid GSTIN receive compliant tax invoices permitting full Input Tax Credit claims under Indian GST laws.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
