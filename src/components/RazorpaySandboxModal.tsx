import React, { useState } from 'react';
import { X, ShieldCheck, QrCode, Building, CreditCard, CheckCircle2, ArrowRight } from 'lucide-react';

interface RazorpaySandboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  milestoneTitle: string;
  amountINR: number;
  contractId: string;
  milestoneId: string;
  onPaymentSuccess: (method: string) => void;
}

export const RazorpaySandboxModal: React.FC<RazorpaySandboxModalProps> = ({
  isOpen,
  onClose,
  milestoneTitle,
  amountINR,
  onPaymentSuccess
}) => {
  const [activeTab, setActiveTab] = useState<'upi' | 'netbanking' | 'card'>('upi');
  const [upiId, setUpiId] = useState('priya.patel@okhdfcbank');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  if (!isOpen) return null;

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsDone(true);
      setTimeout(() => {
        setIsDone(false);
        onPaymentSuccess(activeTab === 'upi' ? `UPI (${upiId})` : activeTab === 'netbanking' ? `NetBanking (${selectedBank})` : 'Corporate Card (RuPay)');
        onClose();
      }, 1200);
    }, 1500);
  };

  const banks = [
    { name: 'HDFC Bank', code: 'HDFC' },
    { name: 'State Bank of India', code: 'SBIN' },
    { name: 'ICICI Bank', code: 'ICIC' },
    { name: 'Axis Bank', code: 'UTIB' },
    { name: 'Kotak Mahindra', code: 'KKBK' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header with Razorpay Sandbox Badge */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 font-bold text-sm">
              ₹
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-white">Project Vault Payment Checkout</span>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-400/30 px-1.5 py-0.5 rounded">
                  Sandbox
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">Authorized RBI Nodal Vault Settlement Simulation</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Amount Summary */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Securing Milestone:</span>
            <p className="text-xs font-semibold text-slate-800 line-clamp-1">{milestoneTitle}</p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500">Amount</span>
            <p className="text-lg font-mono font-bold text-slate-900 tabular-nums">
              ₹{amountINR.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Content Body */}
        {isDone ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Milestone Secured in Project Vault!</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Funds are safely locked in the protected vault account. Freelancer has been notified that work can begin.
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('upi')}
                className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activeTab === 'upi' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>UPI / QR</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('netbanking')}
                className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activeTab === 'netbanking' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Net Banking</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('card')}
                className={`flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activeTab === 'card' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
            </div>

            {/* Tab Panels */}
            {activeTab === 'upi' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Enter UPI VPA / ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="username@okhdfcbank"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                  <div className="flex gap-2 mt-2">
                    {['@okhdfcbank', '@okaxis', '@paytm', '@ybl'].map(vpa => (
                      <button
                        key={vpa}
                        type="button"
                        onClick={() => setUpiId(upiId.split('@')[0] + vpa)}
                        className="text-[11px] text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors"
                      >
                        {vpa}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white border border-slate-200 rounded flex items-center justify-center">
                      <QrCode className="w-6 h-6 text-slate-700" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-900">Scan UPI QR Code</span>
                      <p className="text-[11px] text-slate-500">Compatible with Google Pay, PhonePe, Paytm, BHIM</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-indigo-600 font-medium">Instant</span>
                </div>
              </div>
            )}

            {activeTab === 'netbanking' && (
              <div className="space-y-3">
                <label className="block text-xs font-medium text-slate-700">Select Bank</label>
                <div className="grid grid-cols-1 gap-2">
                  {banks.map(bank => (
                    <label
                      key={bank.code}
                      className={`flex items-center justify-between p-2.5 border rounded-lg cursor-pointer text-xs transition-colors ${
                        selectedBank === bank.name ? 'border-indigo-600 bg-indigo-50/40 font-semibold text-indigo-900' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-slate-500" />
                        <span>{bank.name}</span>
                      </div>
                      <input
                        type="radio"
                        name="bank"
                        checked={selectedBank === bank.name}
                        onChange={() => setSelectedBank(bank.name)}
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'card' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    defaultValue="4111 ···· ···· 8920 (RuPay Corporate)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono bg-slate-50"
                    readOnly
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Valid Thru</label>
                    <input
                      type="text"
                      defaultValue="08/29"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono bg-slate-50"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">CVV</label>
                    <input
                      type="text"
                      defaultValue="882"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono bg-slate-50"
                      readOnly
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Regulatory Disclaimer */}
            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-lg flex items-start gap-2.5 text-xs text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                <span className="font-semibold">RBI Vault Mechanism:</span> Funds are credited to a nodal protected account. Release is authorized solely upon client approval of the milestone deliverable or formal SCALIA dispute arbitration.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePay}
                disabled={isProcessing}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-xs disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Securing in Vault...</span>
                ) : (
                  <>
                    <span>Fund ₹{amountINR.toLocaleString('en-IN')} in Vault</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
