import React, { useState } from 'react';
import { 
  X, 
  CreditCard, 
  ShieldCheck, 
  IndianRupee, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Building2, 
  Zap, 
  Landmark, 
  FileText,
  Lock,
  Copy,
  Check
} from 'lucide-react';
import { User, Contract } from '../types';
import { useApp } from '../context/AppContext';

interface AdminGatewayTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedUser?: User | null;
}

export const AdminGatewayTransferModal: React.FC<AdminGatewayTransferModalProps> = ({
  isOpen,
  onClose,
  preselectedUser
}) => {
  const { 
    registeredUsers, 
    contracts, 
    platformSettings, 
    adminDirectGatewayTransfer 
  } = useApp();

  const [fromUserId, setFromUserId] = useState<string>('nodal_vault');
  const [toUserId, setToUserId] = useState<string>(preselectedUser?.id || '');
  const [selectedContractId, setSelectedContractId] = useState<string>('');
  const [amountINR, setAmountINR] = useState<number>(25000);
  const [purpose, setPurpose] = useState<string>('Contract Milestone Fast-Track Payout');
  const [gatewayProvider, setGatewayProvider] = useState<'razorpay' | 'cashfree' | 'icici_nodal' | 'upi_direct'>('razorpay');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [transferReceipt, setTransferReceipt] = useState<{
    utr: string;
    referenceId: string;
    amountINR: number;
    timestamp: string;
    fromName: string;
    toName: string;
    deductions: {
      platformFeeINR: number;
      tdsINR: number;
      netAmountINR: number;
    };
  } | null>(null);

  const [copiedUtr, setCopiedUtr] = useState(false);

  React.useEffect(() => {
    if (preselectedUser) {
      setToUserId(preselectedUser.id);
    } else if (!toUserId && registeredUsers.length > 0) {
      const fl = registeredUsers.find(u => u.role === 'freelancer') || registeredUsers[0];
      setToUserId(fl.id);
    }
  }, [preselectedUser, registeredUsers]);

  if (!isOpen) return null;

  const toUser = registeredUsers.find(u => u.id === toUserId);
  const fromUser = fromUserId === 'nodal_vault' 
    ? { id: 'nodal_vault', name: 'SCALIA Protected RBI Nodal Vault', role: 'admin' }
    : registeredUsers.find(u => u.id === fromUserId);

  // Financial breakdown
  const isPayeeFreelancer = toUser?.role === 'freelancer';
  const feePercent = platformSettings.freelancerFeePercent || 5.0;
  const tdsPercent = platformSettings.tdsPercent || 1.0;

  const platformFeeINR = isPayeeFreelancer ? Math.round(amountINR * (feePercent / 100)) : 0;
  const tdsINR = isPayeeFreelancer ? Math.round(amountINR * (tdsPercent / 100)) : 0;
  const netPayableINR = amountINR - platformFeeINR - tdsINR;

  const handleExecuteTransfer = () => {
    if (amountINR <= 0) return;
    setIsProcessing(true);

    setTimeout(() => {
      const res = adminDirectGatewayTransfer(
        fromUserId,
        toUserId,
        amountINR,
        purpose,
        selectedContractId || undefined
      );

      setTransferReceipt({
        utr: res.utr,
        referenceId: res.referenceId,
        amountINR,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        fromName: fromUser?.name || 'Protected Project Vault',
        toName: toUser?.name || 'Beneficiary User',
        deductions: {
          platformFeeINR,
          tdsINR,
          netAmountINR: netPayableINR
        }
      });
      setIsProcessing(false);
    }, 600);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUtr(true);
    setTimeout(() => setCopiedUtr(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        role="dialog"
        aria-modal="true"
        className="relative bg-white w-full max-w-2xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 rounded-lg">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Admin Payment Gateway Settlement Hub
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Dispatch funds from protected project vaults or execute inter-party transfers with automated TDS & GST.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          {transferReceipt ? (
            /* Success Receipt View */
            <div className="space-y-6 text-center animate-in fade-in">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70 px-3 py-1 rounded-md">
                  Gateway Transfer Dispatched & Settled
                </span>
                <h3 className="text-2xl font-bold font-mono text-slate-900 mt-3 tabular-nums">
                  ₹{transferReceipt.deductions.netAmountINR.toLocaleString('en-IN')}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Gross: ₹{transferReceipt.amountINR.toLocaleString('en-IN')} · Net remitted to {transferReceipt.toName}
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-left space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-sans">RBI Nodal UTR Number</span>
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <span>{transferReceipt.utr}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(transferReceipt.utr)}
                      className="p-1 hover:bg-slate-200 rounded text-slate-500"
                      title="Copy UTR"
                    >
                      {copiedUtr ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-sans">Gateway Reference</span>
                  <span className="text-slate-700">{transferReceipt.referenceId}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-sans">Source Account</span>
                  <span className="text-slate-700">{transferReceipt.fromName}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-sans">Beneficiary</span>
                  <span className="text-slate-900 font-bold">{transferReceipt.toName}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-sans">Platform Fee (5%)</span>
                  <span className="text-emerald-700 font-bold">₹{transferReceipt.deductions.platformFeeINR.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-sans">Section 194-O TDS (1%)</span>
                  <span className="text-indigo-700 font-bold">₹{transferReceipt.deductions.tdsINR.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-sans">Timestamp</span>
                  <span className="text-slate-600">{transferReceipt.timestamp}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setTransferReceipt(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                >
                  Initiate Another Transfer
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* Form View */
            <div className="space-y-5 text-xs">
              {/* Route Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* From Account */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-slate-500" />
                    <span>Originating Account / Vault</span>
                  </label>
                  <select
                    value={fromUserId}
                    onChange={(e) => setFromUserId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 font-medium"
                  >
                    <option value="nodal_vault">SCALIA Protected RBI Nodal Vault (Platform)</option>
                    <optgroup label="Active Clients">
                      {registeredUsers.filter(u => u.role === 'client').map(c => (
                        <option key={c.id} value={c.id}>
                          {c.companyName || c.name} (Client · {c.city || 'India'})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* To Account */}
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                    <span>Beneficiary Account</span>
                  </label>
                  <select
                    value={toUserId}
                    onChange={(e) => setToUserId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 font-medium"
                  >
                    <optgroup label="Freelancers">
                      {registeredUsers.filter(u => u.role === 'freelancer').map(f => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.title || 'Freelancer'} · KYC: {f.kycStatus})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Clients">
                      {registeredUsers.filter(u => u.role === 'client').map(c => (
                        <option key={c.id} value={c.id}>
                          {c.companyName || c.name} (Client Refund / Credit)
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              {/* Related Contract (Optional) */}
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Link to Project Contract (Optional)
                </label>
                <select
                  value={selectedContractId}
                  onChange={(e) => setSelectedContractId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                >
                  <option value="">-- No Direct Contract Linked (Stand-alone Settlement) --</option>
                  {contracts.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.projectTitle} (Vault: ₹{(c.vaultAmountPaise / 100).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount & Purpose */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">Gross Transfer Amount (INR)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      min={100}
                      step={500}
                      value={amountINR}
                      onChange={(e) => setAmountINR(Math.max(0, parseInt(e.target.value, 10) || 0))}
                      className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-slate-900 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">Payment Gateway Rail</label>
                  <select
                    value={gatewayProvider}
                    onChange={(e) => setGatewayProvider(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 font-medium"
                  >
                    <option value="razorpay">Razorpay Indian Payouts Rail</option>
                    <option value="cashfree">Cashfree Nodal Auto-Collect</option>
                    <option value="icici_nodal">ICICI Nodal Bank Direct API</option>
                    <option value="upi_direct">NPCI UPI 2.0 Direct Settlement</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">Statutory Audit Purpose</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g. Contract Milestone Fast-Track Payout, Dispute Adjustment..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              {/* Automatic Deductions Summary Card */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Automated Gateway Breakdown & Statutory Withholding
                </span>
                
                <div className="flex items-center justify-between text-slate-700">
                  <span>Gross Transfer Amount:</span>
                  <span className="font-mono font-bold">₹{amountINR.toLocaleString('en-IN')}</span>
                </div>

                {isPayeeFreelancer ? (
                  <>
                    <div className="flex items-center justify-between text-emerald-700">
                      <span>Platform Service Commission (5%):</span>
                      <span className="font-mono font-bold">- ₹{platformFeeINR.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center justify-between text-indigo-700">
                      <span>Section 194-O TDS Remittance (1%):</span>
                      <span className="font-mono font-bold">- ₹{tdsINR.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-slate-900 text-sm font-bold">
                      <span>Net Remittance to Freelancer Bank:</span>
                      <span className="font-mono text-emerald-600 text-base">₹{netPayableINR.toLocaleString('en-IN')}</span>
                    </div>
                  </>
                ) : (
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-slate-900 text-sm font-bold">
                    <span>Direct Credit to Client Account:</span>
                    <span className="font-mono text-slate-900 text-base">₹{amountINR.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>

              {/* Warning note */}
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Execution creates an immutable double-entry ledger record, triggers statutory TDS computation, and issues an instant RBI 12-digit UTR confirmation.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {!transferReceipt && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isProcessing || amountINR <= 0}
              onClick={handleExecuteTransfer}
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg shadow-xs flex items-center gap-2 transition-colors"
            >
              {isProcessing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing Gateway Rail...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Execute Gateway Transfer (₹{amountINR.toLocaleString('en-IN')})</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
