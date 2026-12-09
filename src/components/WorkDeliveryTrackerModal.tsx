import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { WorkDeliveryTracker } from './WorkDeliveryTracker';
import { 
  X, 
  Truck, 
  Package, 
  ChevronRight, 
  Layers, 
  CheckCircle2, 
  Clock, 
  Search
} from 'lucide-react';

interface WorkDeliveryTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialContractId?: string;
  navigate?: (route: string, params?: Record<string, string>) => void;
}

export const WorkDeliveryTrackerModal: React.FC<WorkDeliveryTrackerModalProps> = ({
  isOpen,
  onClose,
  initialContractId,
  navigate
}) => {
  const { contracts, currentUser } = useApp();

  const [selectedContractId, setSelectedContractId] = useState<string>(
    initialContractId || contracts[0]?.id || ''
  );

  if (!isOpen) return null;

  const currentContract = contracts.find(c => c.id === selectedContractId) || contracts[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 max-h-[92vh] flex flex-col">
        {/* Modal Top Bar */}
        <div className="px-6 py-3.5 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm tracking-tight text-white font-sans">
                  Assigned Project Work Tracker
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-400 text-slate-950">
                  Live Work Trail
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Track actions performed, problems faced & solved, deliverables, and milestone payouts
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Close Tracker"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contract Switcher Strip if multiple active deals */}
        {contracts.length > 1 && (
          <div className="bg-slate-100/80 px-6 py-2.5 border-b border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0 text-xs">
            <span className="text-slate-500 font-semibold shrink-0">Select Assigned Deal:</span>
            {contracts.map(c => {
              const isSelected = c.id === currentContract.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedContractId(c.id)}
                  className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Package className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-300' : 'text-slate-400'}`} />
                  <span className="line-clamp-1 max-w-[200px]">{c.projectTitle}</span>
                  <span className={`text-[10px] font-mono px-1 rounded ${isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-600'}`}>
                    ₹{(c.totalAmountPaise / 100).toLocaleString('en-IN')}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Tracker Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-[#F8FAFC]">
          {currentContract ? (
            <WorkDeliveryTracker
              contract={currentContract}
              onNavigateToTransactions={() => {
                onClose();
                if (navigate) {
                  navigate('payment-gateway', { tab: 'transactions' });
                }
              }}
              onClose={onClose}
              isModal={true}
            />
          ) : (
            <div className="p-8 text-center text-slate-500">No active work contracts found.</div>
          )}
        </div>
      </div>
    </div>
  );
};
