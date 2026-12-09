import React from 'react';
import { ShieldCheck, Lock, Scale, FileCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SafetyViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const SafetyView: React.FC<SafetyViewProps> = ({ navigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Title */}
      <div className="text-center space-y-3">
        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Platform Integrity</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Trust & Safety Constitution
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          How SCALIA protects funds, verifies identities, prevents fake reviews, and arbitrates milestone disputes.
        </p>
      </div>

      {/* 4 Pillars of Safety */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* 1. Project Vault Payment Protection */}
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">1. Project Vault Payment Protection</h2>
          <p className="text-slate-600 leading-relaxed">
            Funds deposited by clients for milestones are held in an authorized nodal account arrangement with a scheduled commercial bank adhering to Reserve Bank of India (RBI) Payment Aggregator guidelines. Freelancers work knowing payment is locked, while clients retain inspection and revision rights before funds are released.
          </p>
        </div>

        {/* 2. Indian KYC & Identity */}
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
            <FileCheck className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">2. Aadhaar & PAN Identity Verification</h2>
          <p className="text-slate-600 leading-relaxed">
            Every professional on SCALIA undergoes identity validation matching official government databases. We cross-verify PAN, Aadhaar OTP authentication, and optional GSTIN records to ensure genuine individuals without sockpuppet accounts.
          </p>
        </div>

        {/* 3. Transparent Arbitration */}
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700">
            <Scale className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">3. Structured Dispute Arbitration</h2>
          <p className="text-slate-600 leading-relaxed">
            If a disagreement arises regarding scope or code quality, either party can freeze milestone funds and escalate to SCALIA arbitration officers. Rulings are issued strictly based on original milestone specifications, deliverable test logs, and platform communications.
          </p>
        </div>

        {/* 4. Anti-Manipulation */}
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-700">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">4. Zero Paid Reputation Manipulation</h2>
          <p className="text-slate-600 leading-relaxed">
            5-star ratings and reviews cannot be boosted by buying subscriptions or sponsored slots. Reviews can only be submitted after eligible, paid contract completions. Any collusion or fake review attempt results in immediate account disqualification.
          </p>
        </div>
      </div>

      {/* Compliance Box */}
      <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl space-y-3 text-xs">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Regulatory Compliance Notice</span>
        </h3>
        <p className="text-slate-300 leading-relaxed">
          SCALIA adheres to the Information Technology Act (2000), Digital Personal Data Protection Act (DPDP), and relevant Master Directions of the Reserve Bank of India on electronic payment settlements.
        </p>
      </div>
    </div>
  );
};
