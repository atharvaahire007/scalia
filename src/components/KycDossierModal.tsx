import React from 'react';
import { FreelancerProfile } from '../types';
import { X, ShieldCheck, CheckCircle2, Building2, FileCheck, Hash, UserCheck, Calendar } from 'lucide-react';

interface KycDossierModalProps {
  freelancer: FreelancerProfile;
  isOpen: boolean;
  onClose: () => void;
}

export const KycDossierModal: React.FC<KycDossierModalProps> = ({ freelancer, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="text-sm font-bold text-white block">Government KYC Verification Dossier</span>
              <span className="text-[11px] text-slate-300 font-mono">UIDAI & NSDL Authentication Record</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Freelancer Identity Strip */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={freelancer.avatar} alt={freelancer.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
            <div>
              <span className="text-xs font-bold text-slate-900 block">{freelancer.name}</span>
              <span className="text-[11px] text-slate-500">{freelancer.city}, {freelancer.state} · Registered {freelancer.memberSince}</span>
            </div>
          </div>
          <span className="text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Passed Full KYC</span>
          </span>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Item 1: PAN Card Check */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-indigo-600" />
                <span>Permanent Account Number (PAN)</span>
              </span>
              <span className="font-mono text-emerald-700 font-bold text-[11px]">NSDL API Verified</span>
            </div>
            <div className="flex justify-between font-mono text-[11px] text-slate-600 pt-1">
              <span>PAN Reference: <span className="font-bold text-slate-900">ABCPS1234F</span></span>
              <span>Name Match: <span className="font-bold text-emerald-700">99.8% Exact</span></span>
            </div>
          </div>

          {/* Item 2: Aadhaar e-KYC */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>Aadhaar Biometric OTP e-KYC</span>
              </span>
              <span className="font-mono text-emerald-700 font-bold text-[11px]">UIDAI Validated</span>
            </div>
            <div className="flex justify-between font-mono text-[11px] text-slate-600 pt-1">
              <span>Masked UID: <span className="font-bold text-slate-900">XXXX XXXX 4920</span></span>
              <span>Address Verification: <span className="font-bold text-emerald-700">Confirmed (State of {freelancer.state})</span></span>
            </div>
          </div>

          {/* Item 3: Bank Account Penny Drop */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-indigo-600" />
                <span>Bank Account Ownership (Penny-Drop Test)</span>
              </span>
              <span className="font-mono text-emerald-700 font-bold text-[11px]">NPCI / IMPS Verified</span>
            </div>
            <div className="flex justify-between font-mono text-[11px] text-slate-600 pt-1">
              <span>Beneficiary Bank: <span className="font-bold text-slate-900">HDFC Bank Ltd</span></span>
              <span>Account Status: <span className="font-bold text-emerald-700">Active · Payout Eligible</span></span>
            </div>
          </div>

          {/* Item 4: GSTIN (if applicable) */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-indigo-600" />
                <span>Goods & Services Tax Identification Number (GSTIN)</span>
              </span>
              <span className="font-mono text-emerald-700 font-bold text-[11px]">GSTN Portal Active</span>
            </div>
            <div className="flex justify-between font-mono text-[11px] text-slate-600 pt-1">
              <span>GSTIN: <span className="font-bold text-slate-900">29ABCPS1234F1Z5</span></span>
              <span>ITC Compliance: <span className="font-bold text-emerald-700">GSTR-1 Regular</span></span>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
            This verification record is stored immutably under Section 65B of the Indian Evidence Act for compliance with RBI Payment Aggregator directives and Prevention of Money Laundering Act (PMLA) obligations.
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">SCALIA Trust & Identity Department</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
