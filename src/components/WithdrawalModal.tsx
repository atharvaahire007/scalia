import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ArrowDownRight, Building2, QrCode, CheckCircle2, ShieldCheck, Download } from 'lucide-react';
import { Form16ATdsModal } from './Form16ATdsModal';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalanceINR: number;
}

export const WithdrawalModal: React.FC<WithdrawalModalProps> = ({
  isOpen,
  onClose,
  availableBalanceINR
}) => {
  const { currentUser, requestFreelancerPayout } = useApp();
  const [method, setMethod] = useState<'UPI' | 'NEFT_IMPS'>('UPI');
  const [amount, setAmount] = useState<number>(availableBalanceINR);
  const [upiId, setUpiId] = useState(currentUser?.upiId || '');
  const [bankAccount, setBankAccount] = useState(currentUser?.bankAccount || '');
  const [ifsc, setIfsc] = useState(currentUser?.ifscCode || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successUtr, setSuccessUtr] = useState<string | null>(null);
  const [isTdsModalOpen, setIsTdsModalOpen] = useState(false);

  if (!isOpen || !currentUser) return null;

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > availableBalanceINR) return;

    setIsProcessing(true);
    setTimeout(() => {
      const dest = method === 'UPI' ? upiId : `${bankAccount} (${ifsc})`;
      const res = requestFreelancerPayout(currentUser.id, amount, method, dest);
      setIsProcessing(false);
      setSuccessUtr(res.utr);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowDownRight className="w-5 h-5 text-emerald-400" />
            <span className="text-base font-bold text-white">Freelancer Earnings Withdrawal</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Available Balance */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-600">Available for Payout</span>
          <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">
            ₹{availableBalanceINR.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Content Body */}
        {successUtr ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Payout Initiated Successfully!</h3>
              <p className="text-xs text-slate-600 mt-1">
                ₹{amount.toLocaleString('en-IN')} dispatched to your {method === 'UPI' ? 'UPI ID' : 'Bank Account'}.
              </p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-left space-y-1">
              <div className="text-slate-500">Bank UTR Reference:</div>
              <div className="font-bold text-slate-900 select-all">{successUtr}</div>
              <div className="text-[11px] text-emerald-700 font-sans">Settled via RBI RTGS/IMPS Nodal Gateway</div>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsTdsModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>View Form 16A TDS Slip</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleWithdraw} className="p-6 space-y-4 text-xs">
            {/* Method Segment */}
            <div>
              <label className="block text-slate-700 font-medium mb-1.5">Choose Withdrawal Method</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod('UPI')}
                  className={`p-3 border rounded-lg text-left transition-all ${
                    method === 'UPI' ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 font-semibold shadow-xs' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-indigo-600" />
                    <span>Instant UPI</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">24x7 instant credit, zero fee</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('NEFT_IMPS')}
                  className={`p-3 border rounded-lg text-left transition-all ${
                    method === 'NEFT_IMPS' ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 font-semibold shadow-xs' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    <span>Direct Bank (IMPS)</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">NEFT/IMPS to verified account</span>
                </button>
              </div>
            </div>

            {/* Destination inputs */}
            {method === 'UPI' ? (
              <div>
                <label className="block text-slate-700 font-medium mb-1">Registered UPI VPA</label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Bank Account Number</label>
                  <input
                    type="text"
                    required
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">IFSC Code</label>
                  <input
                    type="text"
                    required
                    value={ifsc}
                    onChange={(e) => setIfsc(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs uppercase focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>
            )}

            {/* Amount Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-700 font-medium">Withdrawal Amount (₹)</label>
                <button
                  type="button"
                  onClick={() => setAmount(availableBalanceINR)}
                  className="text-indigo-600 hover:text-indigo-800 text-[11px] font-semibold"
                >
                  Withdraw All
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500 font-mono">₹</span>
                <input
                  type="number"
                  min={500}
                  max={availableBalanceINR}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-md font-mono text-xs font-semibold focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
            </div>

            {/* Tax Info */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-2.5 text-slate-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                <span className="font-semibold text-slate-900">Tax Deducted at Source (TDS):</span> 1% TDS u/s 194-O was withheld at milestone approval and credited to your PAN <span className="font-mono text-slate-800 font-semibold">{currentUser?.panNumber || 'ABCPS1234F'}</span>. Form 16A is available quarterly.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing || amount <= 0 || amount > availableBalanceINR}
                className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors disabled:opacity-50"
              >
                {isProcessing ? 'Processing Transfer...' : `Withdraw ₹${amount.toLocaleString('en-IN')}`}
              </button>
            </div>
          </form>
        )}
      </div>

      <Form16ATdsModal
        isOpen={isTdsModalOpen}
        onClose={() => setIsTdsModalOpen(false)}
        freelancerName={currentUser.name}
        panNumber={currentUser.panNumber || ''}
      />
    </div>
  );
};
