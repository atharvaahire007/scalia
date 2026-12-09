import React from 'react';
import { ServicePackage, FreelancerProfile } from '../types';
import { useApp } from '../context/AppContext';
import { X, CheckCircle2, ShieldCheck, Lock, ArrowRight, IndianRupee } from 'lucide-react';

interface PackageSelectModalProps {
  packageItem: ServicePackage;
  freelancer: FreelancerProfile;
  isOpen: boolean;
  onClose: () => void;
  onProceedToContract: (pkg: ServicePackage) => void;
}

export const PackageSelectModal: React.FC<PackageSelectModalProps> = ({
  packageItem,
  freelancer,
  isOpen,
  onClose,
  onProceedToContract
}) => {
  const { currentUser, showToast } = useApp();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <div>
              <span className="text-sm font-bold text-white block">Initiate Service Package Engagement</span>
              <span className="text-[11px] text-slate-300">Protected by Project Vault</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Package Overview */}
        <div className="p-6 space-y-4 text-xs">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase bg-indigo-50 text-indigo-800 border border-indigo-200 px-2 py-0.5 rounded font-semibold">
                  {packageItem.tier} Tier
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">{packageItem.name}</h3>
                <span className="text-slate-500 text-[11px]">Provider: {freelancer.name}</span>
              </div>
              <div className="text-right font-mono">
                <span className="text-lg font-bold text-slate-900">₹{packageItem.priceINR.toLocaleString('en-IN')}</span>
                <span className="text-slate-500 text-[11px] block">{packageItem.deliveryDays} Calendar Days</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <span className="font-semibold text-slate-800 block mb-1">Included Deliverables:</span>
              <ul className="space-y-1 text-slate-600">
                {packageItem.features.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex items-start gap-2.5 text-indigo-950 text-[11px] leading-relaxed">
            <Lock className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Milestone Protection Guarantee:</span> Upon proceeding, a milestone contract for ₹{packageItem.priceINR.toLocaleString('en-IN')} will be created in your Client Dashboard. Funds are secured in the protected vault and only released after you inspect and sign off on deliverables.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onProceedToContract(packageItem);
              showToast(
                'Package Contract Configured',
                `Contract for ${packageItem.name} with ${freelancer.name} initialized in your Client Dashboard.`,
                'success'
              );
              onClose();
            }}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <span>Confirm & Proceed to Vault</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
