import React, { useState } from 'react';
import { Contract, ContractMilestone } from '../types';
import { useApp } from '../context/AppContext';
import { RazorpaySandboxModal } from './RazorpaySandboxModal';
import { 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ExternalLink, 
  Send, 
  RotateCcw, 
  Scale, 
  Lock,
  ArrowRight,
  Receipt
} from 'lucide-react';

interface ProjectVaultModalProps {
  contract: Contract;
  selectedMilestoneId?: string;
  isOpen: boolean;
  onClose: () => void;
  navigate?: (route: string, params?: Record<string, string>) => void;
}

export const ProjectVaultModal: React.FC<ProjectVaultModalProps> = ({
  contract,
  selectedMilestoneId,
  isOpen,
  onClose,
  navigate
}) => {
  const { 
    currentUser, 
    fundMilestoneInVault, 
    submitMilestoneDeliverable, 
    requestMilestoneRevision, 
    approveAndReleaseMilestone,
    raiseDispute 
  } = useApp();

  const [activeMilestoneId, setActiveMilestoneId] = useState<string>(
    selectedMilestoneId || contract.milestones[0]?.id || ''
  );
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [deliverableNotes, setDeliverableNotes] = useState('');
  const [revisionNotes, setRevisionNotes] = useState('');
  const [isRevisionOpen, setIsRevisionOpen] = useState(false);
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('Scope non-compliance');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  if (!isOpen) return null;

  const currentMilestone = contract.milestones.find(m => m.id === activeMilestoneId) || contract.milestones[0];
  const amountINR = currentMilestone ? currentMilestone.amountPaise / 100 : 0;
  const isClient = currentUser ? (currentUser.role === 'client' || currentUser.id === contract.clientId) : false;
  const isFreelancer = currentUser ? (currentUser.role === 'freelancer' || currentUser.id === contract.freelancerId) : false;

  const getStatusBadge = (status: ContractMilestone['status']) => {
    switch (status) {
      case 'proposed':
        return <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-medium">Awaiting Vault Deposit</span>;
      case 'funded_in_vault':
        return <span className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded font-medium">Secured in Project Vault</span>;
      case 'submitted':
        return <span className="text-xs text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded font-medium">Deliverable Under Review</span>;
      case 'revision_requested':
        return <span className="text-xs text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded font-medium">Revision Requested</span>;
      case 'approved_released':
        return <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">Approved & Released</span>;
      case 'disputed':
        return <span className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded font-medium">In Arbitration</span>;
      default:
        return null;
    }
  };

  const handleDeliverableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverableUrl) return;
    submitMilestoneDeliverable(contract.id, currentMilestone.id, deliverableUrl, deliverableNotes);
    setDeliverableUrl('');
    setDeliverableNotes('');
  };

  const handleRevisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionNotes) return;
    requestMilestoneRevision(contract.id, currentMilestone.id, revisionNotes);
    setIsRevisionOpen(false);
    setRevisionNotes('');
  };

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeDesc) return;
    raiseDispute(contract.id, currentMilestone.id, disputeReason, disputeDesc, 'Submitted via Project Vault modal');
    setIsDisputeOpen(false);
    setDisputeDesc('');
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
        <div className="relative w-full max-w-3xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <span className="text-base font-bold text-white">Project Vault™ Milestone Protection</span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">{contract.projectTitle} · Contract #{contract.id}</p>
            </div>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Vault Financial Summary Strip */}
          <div className="grid grid-cols-3 divide-x divide-slate-200 bg-slate-50 border-b border-slate-200 text-xs py-3 px-6">
            <div>
              <span className="text-slate-500">Total Contract Value</span>
              <p className="font-mono font-bold text-slate-900 tabular-nums text-sm">
                ₹{(contract.totalAmountPaise / 100).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="px-4">
              <span className="text-slate-500">Currently in Protected Vault</span>
              <p className="font-mono font-bold text-indigo-700 tabular-nums text-sm">
                ₹{(contract.vaultAmountPaise / 100).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="px-4">
              <span className="text-slate-500">Released to Freelancer</span>
              <p className="font-mono font-bold text-emerald-700 tabular-nums text-sm">
                ₹{(contract.paidAmountPaise / 100).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Body: Left Milestone List + Right Detail Workspace */}
          <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {/* Left Milestone List */}
            <div className="p-4 bg-slate-50 overflow-y-auto space-y-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">Milestones</span>
              {contract.milestones.map((ms, idx) => (
                <button
                  key={ms.id}
                  onClick={() => {
                    setActiveMilestoneId(ms.id);
                    setIsRevisionOpen(false);
                    setIsDisputeOpen(false);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-all text-xs ${
                    activeMilestoneId === ms.id 
                      ? 'bg-white border-indigo-600 shadow-xs' 
                      : 'bg-white/60 border-slate-200 hover:bg-white text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-medium">
                    <span>0{idx + 1}. {ms.title}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 font-mono tabular-nums">
                    <span className="font-semibold text-slate-900">₹{(ms.amountPaise / 100).toLocaleString('en-IN')}</span>
                    <span className="text-[10px] text-slate-500 capitalize">{ms.status.replace('_', ' ')}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Right Milestone Detail */}
            <div className="md:col-span-2 p-6 overflow-y-auto space-y-5">
              {currentMilestone && (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{currentMilestone.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{currentMilestone.description}</p>
                    </div>
                    {getStatusBadge(currentMilestone.status)}
                  </div>

                  {/* Financial Breakdown Card */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5 font-mono">
                    <div className="flex justify-between text-slate-600">
                      <span>Milestone Gross Amount:</span>
                      <span className="font-semibold text-slate-900">₹{amountINR.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[11px]">
                      <span>Platform Fee (5% upon release):</span>
                      <span>-₹{(amountINR * 0.05).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[11px]">
                      <span>TDS Section 194-O (1% upon release):</span>
                      <span>-₹{(amountINR * 0.01).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                      <span>Net Freelancer Payout:</span>
                      <span className="text-emerald-700">₹{(amountINR * 0.94).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Submission Deliverables (if any) */}
                  {currentMilestone.deliverableUrl && (
                    <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-lg text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sky-950 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-sky-600" />
                          <span>Submitted Deliverable Link</span>
                        </span>
                        <span className="text-[11px] text-sky-700">{currentMilestone.submittedAt}</span>
                      </div>
                      <a
                        href={currentMilestone.deliverableUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-indigo-700 hover:text-indigo-900 font-mono text-xs underline break-all"
                      >
                        <span>{currentMilestone.deliverableUrl}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                      {currentMilestone.deliverableNotes && (
                        <p className="text-slate-700 text-xs bg-white/70 p-2 rounded border border-sky-100">
                          {currentMilestone.deliverableNotes}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Revision Notes (if any) */}
                  {currentMilestone.revisionNotes && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
                      <span className="font-semibold text-amber-900 block mb-1">Client Revision Request:</span>
                      <p className="text-amber-800">{currentMilestone.revisionNotes}</p>
                    </div>
                  )}

                  {/* Settled / Approved Milestone Transaction Log Tracking */}
                  {currentMilestone.status === 'approved_released' && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-emerald-950 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Payout Released & Credited to Bank</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold uppercase tracking-wider">
                          Settled via IMPS
                        </span>
                      </div>
                      <p className="text-emerald-800">
                        Funds of ₹{amountINR.toLocaleString('en-IN')} gross have been released. Net earnings were credited to the freelancer's verified bank account after 5% SCALIA service fee and 1% Section 194-O TDS.
                      </p>
                      {navigate && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              navigate('payment-gateway', { tab: 'transactions' });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-md text-xs shadow-xs transition-colors"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Track in Transaction Log History</span>
                            <ArrowRight className="w-3 h-3 ml-0.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Forms */}

                  {/* 1. Client needs to fund milestone */}
                  {currentMilestone.status === 'proposed' && (
                    <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-lg text-xs space-y-3">
                      <div className="flex items-start gap-2">
                        <Lock className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-indigo-950">Deposit Funds in Project Vault</span>
                          <p className="text-slate-600 mt-0.5">
                            Before work starts, client deposits ₹{amountINR.toLocaleString('en-IN')} into RBI-compliant protected vault. Funds are only paid out when you approve deliverables.
                          </p>
                        </div>
                      </div>
                      {isClient && (
                        <button
                          type="button"
                          onClick={() => setIsPaymentModalOpen(true)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-xs transition-colors"
                        >
                          Fund ₹{amountINR.toLocaleString('en-IN')} via Razorpay Sandbox
                        </button>
                      )}
                    </div>
                  )}

                  {/* 2. Freelancer submits deliverable */}
                  {isFreelancer && (currentMilestone.status === 'funded_in_vault' || currentMilestone.status === 'revision_requested') && (
                    <form onSubmit={handleDeliverableSubmit} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs">
                      <span className="font-semibold text-slate-900 block">Submit Milestone Deliverable</span>
                      <div>
                        <label className="block text-slate-600 mb-1">Work / Deliverable URL (GitHub, Figma, Google Drive, Vercel)</label>
                        <input
                          type="url"
                          required
                          value={deliverableUrl}
                          onChange={(e) => setDeliverableUrl(e.target.value)}
                          placeholder="https://github.com/..."
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 font-mono text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1">Submission Notes & Test Credentials</label>
                        <textarea
                          rows={2}
                          value={deliverableNotes}
                          onChange={(e) => setDeliverableNotes(e.target.value)}
                          placeholder="Details of implemented features, test instructions..."
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 text-xs bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit for Client Review</span>
                      </button>
                    </form>
                  )}

                  {/* 3. Client reviews submitted deliverable */}
                  {isClient && currentMilestone.status === 'submitted' && (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs">
                      <span className="font-semibold text-slate-900 block">Review & Action</span>
                      <p className="text-slate-600">
                        Inspect the submitted deliverable link. Once satisfied, release the payout funds to the freelancer, or request targeted revisions.
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => approveAndReleaseMilestone(contract.id, currentMilestone.id)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Release ₹{amountINR.toLocaleString('en-IN')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsRevisionOpen(!isRevisionOpen)}
                          className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Request Revision</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsDisputeOpen(!isDisputeOpen)}
                          className="px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-md transition-colors flex items-center gap-1.5"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span>Escalate Dispute</span>
                        </button>
                      </div>

                      {/* Revision Input Box */}
                      {isRevisionOpen && (
                        <form onSubmit={handleRevisionSubmit} className="pt-3 border-t border-slate-200 space-y-2">
                          <label className="block text-slate-700 font-medium">Specify Required Changes</label>
                          <textarea
                            rows={3}
                            required
                            value={revisionNotes}
                            onChange={(e) => setRevisionNotes(e.target.value)}
                            placeholder="Provide constructive, specific feedback..."
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setIsRevisionOpen(false)}
                              className="px-3 py-1.5 text-slate-600 hover:text-slate-900"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1.5 font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
                            >
                              Send Revision Request
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Dispute Input Box */}
                      {isDisputeOpen && (
                        <form onSubmit={handleDisputeSubmit} className="pt-3 border-t border-rose-200 space-y-2">
                          <label className="block text-rose-900 font-medium">Dispute Reason for SCALIA Arbitration</label>
                          <select
                            value={disputeReason}
                            onChange={(e) => setDisputeReason(e.target.value)}
                            className="w-full px-3 py-1.5 border border-slate-300 rounded-md text-xs bg-white"
                          >
                            <option>Scope non-compliance</option>
                            <option>Critical bugs or broken code</option>
                            <option>Missed deadline without notice</option>
                            <option>Incompatible deliverables</option>
                          </select>
                          <textarea
                            rows={2}
                            required
                            value={disputeDesc}
                            onChange={(e) => setDisputeDesc(e.target.value)}
                            placeholder="Explain the dispute details. SCALIA officer will arbitrate based on message history and contract terms."
                            className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setIsDisputeOpen(false)}
                              className="px-3 py-1.5 text-slate-600 hover:text-slate-900"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1.5 font-medium text-white bg-rose-600 rounded-md hover:bg-rose-700"
                            >
                              Confirm Dispute
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs text-slate-500">Milestone protected under SCALIA Terms & Conditions</span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Razorpay Sandbox modal for funding */}
      {isPaymentModalOpen && currentMilestone && (
        <RazorpaySandboxModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          milestoneTitle={currentMilestone.title}
          amountINR={amountINR}
          contractId={contract.id}
          milestoneId={currentMilestone.id}
          onPaymentSuccess={(method) => {
            fundMilestoneInVault(contract.id, currentMilestone.id, method);
          }}
        />
      )}
    </>
  );
};
