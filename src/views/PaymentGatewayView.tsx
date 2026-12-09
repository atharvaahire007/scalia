import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PaymentTransaction, Contract } from '../types';
import { scoreToStars } from '../lib/ratings';
import { 
  Building2, 
  CreditCard, 
  Lock, 
  CheckCircle2, 
  ArrowDownRight, 
  ArrowUpRight, 
  ShieldCheck, 
  Clock, 
  QrCode, 
  RefreshCw, 
  Download, 
  Search, 
  Filter, 
  ExternalLink, 
  Zap, 
  FileText, 
  AlertCircle, 
  ChevronRight, 
  Eye, 
  X, 
  Check, 
  ShieldAlert, 
  Landmark, 
  Smartphone,
  ArrowRight,
  Receipt,
  Percent,
  RotateCcw,
  UserCheck,
  CheckCheck,
  Sparkles,
  Printer,
  ArrowDownLeft,
  Copy,
  CheckSquare,
  Truck,
  Activity,
  Briefcase
} from 'lucide-react';

import { WorkDeliveryTracker } from '../components/WorkDeliveryTracker';
import { WorkDeliveryTrackerModal } from '../components/WorkDeliveryTrackerModal';
import { WithdrawalPanel } from '../components/WithdrawalPanel';
import { AdminWithdrawalQueue } from '../components/AdminWithdrawalQueue';

interface PaymentGatewayViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
  initialTab?: string;
}

export const PaymentGatewayView: React.FC<PaymentGatewayViewProps> = ({ 
  navigate, 
  initialTab = 'deposit' 
}) => {
  const { 
    currentUser, 
    contracts, 
    transactions, 
    payouts, 
    freelancers, 
    registeredUsers,
    depositToPaymentVault, 
    releasePayoutToFreelancer, 
    refundClientDeposit,
    withdrawPayoutToBankAccount, 
    submitMilestoneDeliverable,
    adminOverrideVault, 
    adminRejectMilestonePayment,
    openAuthModal,
    openAdminLoginModal,
    showToast 
  } = useApp();

  // Normalize initialTab from navigation
  const normalizedInitialTab = (initialTab as any) === 'admin_vault' 
    ? 'admin_vault' 
    : (initialTab as any) || (currentUser?.role === 'freelancer' ? 'withdraw' : 'deposit');

  const [activeTab, setActiveTab] = useState<'transactions' | 'deposit' | 'admin_vault' | 'payout' | 'charges' | 'delivery_tracker' | 'withdraw'>(
    normalizedInitialTab
  );

  useEffect(() => {
    if (initialTab && ['transactions', 'deposit', 'admin_vault', 'payout', 'charges', 'delivery_tracker', 'withdraw'].includes(initialTab)) {
      setActiveTab(initialTab as any);
    }
  }, [initialTab]);

  // Search and filter for transaction log
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [perspectiveFilter, setPerspectiveFilter] = useState<'all' | 'client' | 'freelancer'>(
    currentUser?.role === 'freelancer' ? 'freelancer' : currentUser?.role === 'client' ? 'client' : 'all'
  );
  const [dealFilter, setDealFilter] = useState<string>('all');
  const [highlightedTxId, setHighlightedTxId] = useState<string | null>(null);
  const [copiedUtr, setCopiedUtr] = useState<string | null>(null);
  const [selectedTxForReceipt, setSelectedTxForReceipt] = useState<PaymentTransaction | null>(null);

  // Client Deal Selection & Deposit Form State
  const [selectedDealId, setSelectedDealId] = useState<string>(contracts[0]?.id || '');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(
    contracts[0]?.milestones.find(m => m.status === 'funded_in_vault' || m.status === 'proposed')?.id || contracts[0]?.milestones[0]?.id || ''
  );

  const activeContract = contracts.find(c => c.id === selectedDealId) || contracts[0];
  const activeMilestone = activeContract?.milestones.find(m => m.id === selectedMilestoneId) || activeContract?.milestones[0];

  const defaultDepositAmount = activeMilestone ? Math.round(activeMilestone.amountPaise / 100) : 0;
  const [depositAmountINR, setDepositAmountINR] = useState<number>(defaultDepositAmount);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'netbanking' | 'nodal' | 'card'>('upi');
  const [upiVpa, setUpiVpa] = useState(currentUser?.upiId || '');
  const [selectedBank, setSelectedBank] = useState(currentUser?.bankName || 'HDFC Bank');
  const [isProcessingDeposit, setIsProcessingDeposit] = useState(false);

  // Refund / Withdrawal Modal State for Client
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundReason, setRefundReason] = useState('Mutual agreement with freelancer to cancel milestone before work started');

  // Freelancer Bank Payout & Assigned Deals State (Client Perspective)
  const [selectedPayoutDealId, setSelectedPayoutDealId] = useState<string>(contracts[0]?.id || '');
  const [selectedPayoutMilestoneId, setSelectedPayoutMilestoneId] = useState<string>(
    contracts[0]?.milestones.find(m => m.status === 'submitted' || m.status === 'funded_in_vault')?.id || contracts[0]?.milestones[0]?.id || ''
  );
  const [payoutTransferMethod, setPayoutTransferMethod] = useState<'upi' | 'netbanking' | 'card'>('upi');
  const [isProcessingVaultTransfer, setIsProcessingVaultTransfer] = useState(false);
  const [isProcessingFinalCredit, setIsProcessingFinalCredit] = useState(false);
  const [finalCreditSuccessData, setFinalCreditSuccessData] = useState<{
    contractTitle: string;
    freelancerName: string;
    milestoneTitle: string;
    grossAmountINR: number;
    tdsAmountINR: number;
    platformFeeINR: number;
    netCreditINR: number;
    utr: string;
    bankName: string;
    accountMasked: string;
    upiId: string;
    timestamp: string;
  } | null>(null);

  // Helper mapping real freelancer bank details from verified accounts
  const getFreelancerBankInfo = (freelancerId?: string, freelancerName?: string) => {
    const flProfile = freelancers.find(
      f => (freelancerId && (f.id === freelancerId || f.userId === freelancerId)) || (freelancerName && f.name === freelancerName)
    );
    const flUser = registeredUsers.find(
      u => (freelancerId && u.id === freelancerId) || (flProfile && u.id === flProfile.userId) || (freelancerName && u.name === freelancerName)
    );
    const rawAcc = flUser?.bankAccount || '';
    const maskedAcc = rawAcc.length >= 4 ? `•••• •••• ${rawAcc.slice(-4)}` : 'Not Linked';
    return {
      bankName: flUser?.bankName || 'Not Linked',
      accountNumberMasked: maskedAcc,
      accountNumberRaw: rawAcc,
      ifscCode: flUser?.ifscCode || '—',
      accountType: flUser?.accountType === 'current' ? 'Current Account' : 'Savings Account',
      upiId: flUser?.upiId || 'Not Linked',
      kaamScore: flProfile?.kaamScore?.overall || 0,
      specialty: flProfile?.title || flUser?.title || 'Verified SCALIA Freelancer'
    };
  };

  // Admin override modal
  const [adminActionModalContract, setAdminActionModalContract] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');

  // Active role
  const isFreelancer = currentUser?.role === 'freelancer';
  const isClient = currentUser?.role === 'client';
  const isAdmin = currentUser?.role === 'admin';

  // Metrics
  const totalLockedPaise = contracts.reduce((acc, c) => acc + c.vaultAmountPaise, 0);
  const totalReleasedPaise = transactions
    .filter(t => t.type === 'milestone_release')
    .reduce((acc, t) => acc + t.amountPaise, 0);
  const totalBankPayoutsPaise = transactions
    .filter(t => t.type === 'freelancer_payout')
    .reduce((acc, t) => acc + t.amountPaise, 0);

  // Available balance for freelancer
  const freelancerAvailableINR = 32900;

  // Fee calculation helper
  const calculateCharges = (baseAmountINR: number) => {
    const platformFeeRate = 0.015; // 1.5% platform fee
    const platformFeeINR = Math.round(baseAmountINR * platformFeeRate);
    const gstRate = 0.18; // 18% GST on platform fee
    const gstINR = Math.round(platformFeeINR * gstRate);
    const gatewayFeeINR = paymentMethod === 'upi' ? 0 : Math.round(baseAmountINR * 0.009); // 0% UPI, 0.9% Cards/Netbanking
    const totalPayableINR = baseAmountINR + platformFeeINR + gstINR + gatewayFeeINR;
    
    // Freelancer side deductions (handled during payout release)
    const tds194OINR = Math.round(baseAmountINR * 0.01); // 1% Section 194-O TDS
    const freelancerServiceFee = Math.round(baseAmountINR * 0.05); // 5% freelancer fee
    const netPayoutINR = baseAmountINR - tds194OINR - freelancerServiceFee;

    return {
      baseAmountINR,
      platformFeeINR,
      gstINR,
      gatewayFeeINR,
      totalPayableINR,
      tds194OINR,
      freelancerServiceFee,
      netPayoutINR
    };
  };

  const charges = calculateCharges(depositAmountINR);

  // Financial Overview Aggregates
  const totalClientDebitsPaise = transactions
    .filter(t => t.type === 'milestone_fund' || (t.entryType === 'debit' && t.category === 'deposit'))
    .reduce((acc, t) => acc + t.amountPaise, 0);

  const totalFreelancerCreditsPaise = transactions
    .filter(t => t.type === 'freelancer_payout' || t.category === 'payout_credit')
    .reduce((acc, t) => acc + (t.netCreditPaise || t.amountPaise), 0);

  const totalPlatformFeesPaise = transactions
    .filter(t => t.type === 'platform_fee')
    .reduce((acc, t) => acc + t.amountPaise, 0);

  const totalTdsPaise = transactions
    .filter(t => t.type === 'tds_deduction')
    .reduce((acc, t) => acc + t.amountPaise, 0);

  const totalVaultSecuredPaise = contracts.reduce((acc, c) => acc + (c.vaultAmountPaise || 0), 0);

  // Filter transactions
  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = 
      tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.referenceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.utrNumber && tx.utrNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      tx.payerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.payeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.contractTitle && tx.contractTitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (tx.freelancerName && tx.freelancerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (tx.clientName && tx.clientName.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    // Filter by Deal
    if (dealFilter !== 'all' && tx.contractId !== dealFilter) {
      return false;
    }

    // Filter by Perspective
    if (perspectiveFilter === 'client') {
      // Client perspective: shows their deposits (debits), vault releases, and direct deal settlements
      if (tx.type === 'tds_deduction') return false; // Statutory deduction on freelancer side
    } else if (perspectiveFilter === 'freelancer') {
      // Freelancer perspective: shows their bank payout credits, 5% fee deducted, 1% TDS deducted, and releases
    }

    // Filter by Type
    if (filterType === 'credit') return tx.entryType === 'credit' || tx.type === 'freelancer_payout' || tx.type === 'milestone_release';
    if (filterType === 'debit') return tx.entryType === 'debit' || tx.type === 'milestone_fund' || tx.type === 'refund';
    if (filterType === 'deposit') return tx.type === 'milestone_fund';
    if (filterType === 'release') return tx.type === 'milestone_release';
    if (filterType === 'payout') return tx.type === 'freelancer_payout';
    if (filterType === 'tds') return tx.type === 'tds_deduction';
    if (filterType === 'fee') return tx.type === 'platform_fee';
    return true;
  });

  // Handle Client Deal Payment Deposit
  const handleExecuteDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeContract?.dealClosed) {
      showToast('Deal Closed', 'This deal is finalized and closed. No further deposits can be made.', 'warning');
      return;
    }

    setIsProcessingDeposit(true);

    const gatewayLabel = 
      paymentMethod === 'upi' ? `UPI Instant (${upiVpa})` :
      paymentMethod === 'netbanking' ? `Net Banking (${selectedBank})` :
      paymentMethod === 'nodal' ? 'Corporate Nodal Direct Transfer' :
      'Cards (RuPay / Visa / Mastercard)';

    setTimeout(() => {
      if (depositToPaymentVault) {
        depositToPaymentVault(
          selectedDealId,
          selectedMilestoneId,
          depositAmountINR,
          gatewayLabel,
          { bankName: selectedBank, upiId: upiVpa }
        );
      }
      setIsProcessingDeposit(false);
      showToast(
        'Payment Deposited to Admin Vault',
        `₹${depositAmountINR.toLocaleString('en-IN')} deposited for ${activeContract?.freelancerName}. Held securely by Admin until project submission.`,
        'success'
      );
      setActiveTab('transactions');
    }, 1100);
  };

  // Handle Deal Selection by Client
  const handleSelectDeal = (contract: Contract) => {
    setSelectedDealId(contract.id);
    const targetMilestone = contract.milestones.find(m => m.status === 'funded_in_vault' || m.status === 'proposed') || contract.milestones[0];
    if (targetMilestone) {
      setSelectedMilestoneId(targetMilestone.id);
      setDepositAmountINR(Math.round(targetMilestone.amountPaise / 100));
    } else {
      setDepositAmountINR(Math.round(contract.totalAmountPaise / 100));
    }
  };

  // Handle Client Withdrawal / Refund
  const handleConfirmRefund = () => {
    if (!activeContract) return;
    refundClientDeposit(activeContract.id, depositAmountINR, refundReason);
    setIsRefundModalOpen(false);
    setActiveTab('transactions');
  };

  // Select deal for Freelancer Bank Payout
  const handleSelectPayoutDeal = (deal: Contract) => {
    setSelectedPayoutDealId(deal.id);
    const target = deal.milestones.find(m => m.status === 'submitted' || m.status === 'funded_in_vault') || deal.milestones[0];
    if (target) {
      setSelectedPayoutMilestoneId(target.id);
    }
  };

  // Transfer amount to Protected Vault for Freelancer Deal
  const handleTransferToVaultForFreelancer = (deal: Contract, milestone: any) => {
    setIsProcessingVaultTransfer(true);
    const amountINR = Math.round(milestone.amountPaise / 100);
    const gatewayLabel = payoutTransferMethod === 'upi' ? 'Instant Corporate UPI (0% Fee)' : 'Corporate Netbanking (HDFC Bank)';
    
    setTimeout(() => {
      if (depositToPaymentVault) {
        depositToPaymentVault(
          deal.id,
          milestone.id,
          amountINR,
          gatewayLabel,
          { bankName: currentUser?.bankName || selectedBank, upiId: currentUser?.upiId || upiVpa }
        );
      }
      setIsProcessingVaultTransfer(false);
      showToast(
        'Transferred to Protected Vault',
        `₹${amountINR.toLocaleString('en-IN')} transferred to protected vault for ${deal.freelancerName}. Funds will be credited after final status sign-off.`,
        'success'
      );
    }, 800);
  };

  // Simulate deliverable submission for testing
  const handleSimulateDeliverableSubmission = (deal: Contract, milestone: any) => {
    submitMilestoneDeliverable(
      deal.id,
      milestone.id,
      'https://staging-work.scalia-demo.internal',
      `Completed all assigned deliverables for "${milestone.title}". Deployed to staging with test credentials.`
    );
    showToast(
      'Deliverables Submitted',
      `Work deliverables submitted for ${deal.freelancerName}. Ready for client review and final status approval.`,
      'info'
    );
  };

  // Approve Final Status & Credit directly to Freelancer Bank Account
  const handleApproveFinalStatusAndCreditFreelancer = (deal: Contract, milestone: any) => {
    // Client approval only sends the payment to the admin. Admin accepts to release money.
    if (!isAdmin) {
      if (releasePayoutToFreelancer) {
        releasePayoutToFreelancer(deal.id, milestone.id, false);
      }
      return;
    }
    setIsProcessingFinalCredit(true);
    const bankInfo = getFreelancerBankInfo(deal.freelancerId, deal.freelancerName);
    const grossPaise = milestone.amountPaise;
    const grossINR = Math.round(grossPaise / 100);
    const tdsINR = Math.round(grossINR * 0.01);
    const platformFeeINR = Math.round(grossINR * 0.05);
    const netCreditINR = grossINR - tdsINR - platformFeeINR;
    const generatedUtr = `UTR${new Date().getFullYear()}${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', Today';

    setTimeout(() => {
      // 1. Release payout from vault and close deal permanently
      if (releasePayoutToFreelancer) {
        releasePayoutToFreelancer(deal.id, milestone.id, false);
      }

      // 2. Bank payout now happens only when the freelancer requests a withdrawal and the admin approves it.

      setIsProcessingFinalCredit(false);
      setHighlightedTxId(generatedUtr);

      // 3. Set receipt modal
      setFinalCreditSuccessData({
        contractTitle: deal.projectTitle,
        freelancerName: deal.freelancerName,
        milestoneTitle: milestone.title,
        grossAmountINR: grossINR,
        tdsAmountINR: tdsINR,
        platformFeeINR: platformFeeINR,
        netCreditINR,
        utr: generatedUtr,
        bankName: bankInfo.bankName,
        accountMasked: bankInfo.accountNumberMasked,
        upiId: bankInfo.upiId,
        timestamp: timeNow
      });

      showToast(
        'Payment Accepted — Added to Freelancer Balance',
        `₹${netCreditINR.toLocaleString('en-IN')} added to ${deal.freelancerName}'s balance. They can now request a withdrawal to their bank account. Deal closed.`,
        'success'
      );
    }, 1100);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header with Role Switcher & Protected Payments Station */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0 shadow-xs">
              <Landmark className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold tracking-wider text-indigo-800 bg-indigo-100/70 border border-indigo-200 uppercase px-2.5 py-0.5 rounded-full">
                  RBI Nodal Protected Payment Gateway
                </span>
                <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Admin-Secured Multi-Party Protection</span>
                </span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Payment Gateway & Protected Settlements
              </h1>
              <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                Select your active freelancer deal, deposit funds directly into the Admin Protected Vault via UPI or Bank Transfer, and have the Admin release the payout once the project is successfully submitted and verified.
              </p>
            </div>
          </div>

          {/* Role Context Pill Switcher */}
          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <span className="text-[11px] font-semibold text-slate-500">
              Interactive View Mode:
            </span>
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  if (!isClient) {
                    openAuthModal('client', 'login');
                    return;
                  }
                  setActiveTab('deposit');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  isClient ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Deposit Money</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('payout');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'payout' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Landmark className="w-3.5 h-3.5 text-emerald-600" />
                <span>Freelancer Bank Payout (Assigned Deals)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isAdmin) {
                    openAdminLoginModal();
                    return;
                  }
                  setActiveTab('admin_vault');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  isAdmin ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Admin (Payment Vault)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Freelancer Role Notice Banner */}
        {isFreelancer && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 text-amber-900 rounded-lg shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
              </div>
              <div>
                <span className="font-bold text-amber-950 text-sm block">
                  Freelancer Account View: Payment Vault & Deposits are Managed by Clients
                </span>
                <p className="text-amber-800 text-xs mt-0.5">
                  Freelancers do not manage vault funds, deposits, or platform payment gateways. You deal for the agreed milestone money and can withdraw your approved earnings anytime directly to your bank account or UPI.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('dashboard-freelancer', { tab: 'contracts' })}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-900 bg-white border border-amber-300 hover:bg-amber-100/70 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <Briefcase className="w-3.5 h-3.5 text-slate-700" />
                <span>My Deals</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('dashboard-freelancer', { tab: 'earnings' })}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <ArrowDownRight className="w-3.5 h-3.5 text-emerald-200" />
                <span>Withdraw Funds</span>
              </button>
            </div>
          </div>
        )}

        {/* 4-Step Payment & Deal Closure Flow Diagram */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-start gap-2.5">
              <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center font-bold text-indigo-700 text-[11px] shrink-0">
                1
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-slate-900 block">Client Selects Deal</span>
                <p className="text-[11px] text-slate-500">Pick active freelancer deal with visible agreed amount.</p>
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-start gap-2.5">
              <div className="w-6 h-6 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center font-bold text-amber-700 text-[11px] shrink-0">
                2
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-slate-900 block">Funds Sent to Admin Vault</span>
                <p className="text-[11px] text-slate-500">Held in Admin Protected Vault. Work begins safely.</p>
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-start gap-2.5">
              <div className="w-6 h-6 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-700 text-[11px] shrink-0">
                3
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-slate-900 block">Deliverables Submitted</span>
                <p className="text-[11px] text-slate-500">Freelancer submits project deliverables for audit review.</p>
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-start gap-2.5">
              <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center font-bold text-emerald-700 text-[11px] shrink-0">
                4
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-slate-900 block">Admin Releases & Deal Closes</span>
                <p className="text-[11px] text-slate-500">Admin releases payout. Deal closes permanently with no edits.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Admin-Protected Vault Pool</span>
          </span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            ₹{(totalLockedPaise / 100).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-amber-700 font-semibold block">
            Held in RBI Nodal Account
          </span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Total Payouts Settled</span>
          </span>
          <div className="text-2xl font-mono font-bold text-emerald-700 tabular-nums">
            ₹{(totalReleasedPaise / 100).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-500 block">
            Approved milestone deliveries
          </span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <Landmark className="w-3.5 h-3.5 text-blue-600" />
            <span>Direct Bank Transfers</span>
          </span>
          <div className="text-2xl font-mono font-bold text-blue-700 tabular-nums">
            ₹{(totalBankPayoutsPaise / 100).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block">
            100% UTR Settled via IMPS/NEFT
          </span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <Percent className="w-3.5 h-3.5 text-indigo-600" />
            <span>Platform Service Fee</span>
          </span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            1.5%
          </div>
          <span className="text-[11px] text-slate-500 block">
            Zero Hidden Markups · 100% Transparent
          </span>
        </div>
      </div>

      {/* 3. Section Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('deposit')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'deposit' 
              ? 'bg-slate-900 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Deposit Money (Select Deal)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('charges')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'charges' 
              ? 'bg-slate-900 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Transaction & Payout Charges</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('admin_vault')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'admin_vault' 
              ? 'bg-slate-900 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
          <span>Admin Payment Vault & Payout Releases</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('payout')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'payout' 
              ? 'bg-slate-900 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Landmark className="w-3.5 h-3.5 text-emerald-600" />
          <span>Freelancer Bank Payout (Assigned Deals)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('withdraw')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'withdraw' 
              ? 'bg-slate-900 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Landmark className="w-3.5 h-3.5 text-indigo-600" />
          <span>Withdraw Funds</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'transactions' 
              ? 'bg-slate-900 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Synchronized Transaction Log ({transactions.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('delivery_tracker')}
          className={`px-4 py-2 font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'delivery_tracker' 
              ? 'bg-indigo-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-emerald-300" />
          <span>Track Assigned Work</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-400 text-slate-950">
            Live
          </span>
        </button>
      </div>

      {/* 4. TAB CONTENT: DEPOSIT MONEY & SELECT DEAL WITH FREELANCER */}
      {activeTab === 'deposit' && (
        <div className="space-y-6 text-xs">
          {/* Header Banner */}
          <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-indigo-950 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Select Freelancer Deal for Payout Deposit</span>
              </h2>
              <p className="text-xs text-indigo-800 mt-0.5">
                The agreed contract amount is visible on each deal card below. Select a particular freelancer to deposit the funds to the Admin Vault. Admin releases payout upon verified submission, closing the deal permanently.
              </p>
            </div>
            {activeContract && (
              <span className="text-[11px] font-semibold text-indigo-700 bg-white px-3 py-1.5 rounded-lg border border-indigo-200 shrink-0">
                Selected: <strong>{activeContract.freelancerName}</strong>
              </span>
            )}
          </div>

          {/* DEAL SELECTION CARDS LIST */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 text-sm">
                Active Client Deals with Freelancers ({contracts.length})
              </span>
              <span className="text-slate-500 text-[11px]">Click a deal card to select for payment</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {contracts.map((contract) => {
                const isSelected = contract.id === selectedDealId;
                const isDealClosed = contract.dealClosed || contract.status === 'closed';
                const hasPendingSubmission = contract.milestones.some(m => m.status === 'submitted');
                const agreedTotalINR = Math.round(contract.totalAmountPaise / 100);
                const currentMilestone = contract.milestones.find(m => m.status === 'funded_in_vault' || m.status === 'proposed') || contract.milestones[0];
                const milestoneAmountINR = currentMilestone ? Math.round(currentMilestone.amountPaise / 100) : agreedTotalINR;

                return (
                  <div
                    key={contract.id}
                    onClick={() => {
                      if (!isDealClosed) {
                        handleSelectDeal(contract);
                      }
                    }}
                    className={`p-4 rounded-xl border transition-all text-left relative ${
                      isDealClosed 
                        ? 'bg-slate-100/80 border-slate-300 opacity-80 cursor-not-allowed'
                        : isSelected
                        ? 'bg-indigo-50/90 border-indigo-500 shadow-md ring-2 ring-indigo-400 cursor-pointer'
                        : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50/80 cursor-pointer shadow-xs'
                    }`}
                  >
                    {/* Top Status & Deal ID */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wide">
                        Deal #{contract.id}
                      </span>
                      {isDealClosed ? (
                        <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCheck className="w-3 h-3 text-slate-600" />
                          <span>Deal Closed & Paid</span>
                        </span>
                      ) : hasPendingSubmission ? (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>Submitted for Release</span>
                        </span>
                      ) : contract.vaultAmountPaise > 0 ? (
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Lock className="w-3 h-3 text-blue-600" />
                          <span>Secured in Vault</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          Ready for Deposit
                        </span>
                      )}
                    </div>

                    {/* Freelancer Profile Row */}
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-200/60 mb-3">
                      <img 
                        src={contract.freelancerAvatar} 
                        alt={contract.freelancerName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-300 shrink-0" 
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-slate-900 text-sm truncate">{contract.freelancerName}</h4>
                        <p className="text-[11px] text-slate-500 truncate">{contract.category}</p>
                      </div>
                    </div>

                    {/* Project Title */}
                    <div className="mb-3">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Project Deal</span>
                      <p className="font-semibold text-slate-800 text-xs line-clamp-1">{contract.projectTitle}</p>
                    </div>

                    {/* Prominent Visible Agreed Amount */}
                    <div className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between font-mono mb-3 shadow-2xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-sans">AGREED DEAL AMOUNT</span>
                        <span className="text-base font-bold text-indigo-700">
                          ₹{agreedTotalINR.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-sans">NEXT MILESTONE</span>
                        <span className="text-xs font-bold text-slate-900">
                          ₹{milestoneAmountINR.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Selection Indicator Button */}
                    <div className="pt-1">
                      {isDealClosed ? (
                        <div className="w-full py-1.5 bg-slate-200 text-slate-600 rounded-lg text-center font-bold text-[11px]">
                          Deal Closed & Finalized
                        </div>
                      ) : isSelected ? (
                        <div className="w-full py-1.5 bg-indigo-600 text-white rounded-lg text-center font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-xs">
                          <Check className="w-3.5 h-3.5 text-white" />
                          <span>Selected for Payment</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-center font-semibold text-[11px] transition-colors"
                        >
                          Select for Payout Deposit
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACTIVE DEAL PAYMENT & DEPOSIT FORM + CHARGES BREAKDOWN */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Milestone Selection & Payment Gateway Form */}
            <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Deposit Money for {activeContract?.freelancerName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Deal #{activeContract?.id} · {activeContract?.projectTitle}
                  </p>
                </div>
                {activeContract?.dealClosed && (
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 border border-slate-300 rounded-full font-bold text-[10px]">
                    Deal Status: Closed & Finalized
                  </span>
                )}
              </div>

              {/* Deal Payout Structure & Milestones */}
              <div className="space-y-2.5">
                <label className="font-semibold text-slate-700 block">
                  1. Payout Structure & Milestones for this Deal:
                </label>
                <div className="space-y-2">
                  {activeContract?.milestones.map((m, idx) => {
                    const isMSelected = m.id === selectedMilestoneId;
                    const isMReleased = m.status === 'approved_released';
                    const isMFunded = m.status === 'funded_in_vault';
                    const isMSubmitted = m.status === 'submitted';

                    return (
                      <div
                        key={m.id}
                        onClick={() => {
                          if (!isMReleased && !activeContract.dealClosed) {
                            setSelectedMilestoneId(m.id);
                            setDepositAmountINR(Math.round(m.amountPaise / 100));
                          }
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                          isMReleased
                            ? 'bg-slate-50 border-slate-200 opacity-70'
                            : isMSelected
                            ? 'bg-indigo-50/70 border-indigo-400 ring-1 ring-indigo-300 cursor-pointer'
                            : 'bg-white border-slate-200 hover:bg-slate-50 cursor-pointer'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 truncate">
                              Milestone {idx + 1}: {m.title}
                            </span>
                            {isMReleased && (
                              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                                Released ✓
                              </span>
                            )}
                            {isMFunded && !isMReleased && (
                              <span className="text-[10px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full">
                                Funded in Vault
                              </span>
                            )}
                            {isMSubmitted && (
                              <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                                Submitted for Review
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">{m.description}</p>
                        </div>

                        <div className="text-right font-mono shrink-0">
                          <span className="text-xs font-bold text-slate-900 block">
                            ₹{(m.amountPaise / 100).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {isMReleased ? 'Completed' : isMSelected ? 'Selected' : 'Click to select'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Deposit Form */}
              <form onSubmit={handleExecuteDeposit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">
                    2. Amount to Deposit into Admin Vault (INR):
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 font-bold text-slate-500">₹</span>
                    <input
                      type="number"
                      disabled={activeContract?.dealClosed}
                      value={depositAmountINR}
                      onChange={(e) => setDepositAmountINR(Number(e.target.value))}
                      className="w-full pl-8 pr-4 py-2 border border-slate-300 rounded-lg font-mono text-sm font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden disabled:bg-slate-100"
                    />
                  </div>
                </div>

                {/* Indian Payment Gateway Mode Selection */}
                <div className="space-y-2">
                  <label className="font-semibold text-slate-700 block">
                    3. Select Payment Gateway Method:
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      disabled={activeContract?.dealClosed}
                      onClick={() => setPaymentMethod('upi')}
                      className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                        paymentMethod === 'upi'
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <Smartphone className="w-5 h-5 text-indigo-600 mx-auto" />
                      <span className="font-bold text-slate-900 block">UPI Instant</span>
                      <span className="text-[10px] text-slate-500 block">GPay · PhonePe · QR</span>
                    </button>

                    <button
                      type="button"
                      disabled={activeContract?.dealClosed}
                      onClick={() => setPaymentMethod('netbanking')}
                      className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                        paymentMethod === 'netbanking'
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <Landmark className="w-5 h-5 text-indigo-600 mx-auto" />
                      <span className="font-bold text-slate-900 block">Net Banking</span>
                      <span className="text-[10px] text-slate-500 block">HDFC · ICICI · SBI</span>
                    </button>

                    <button
                      type="button"
                      disabled={activeContract?.dealClosed}
                      onClick={() => setPaymentMethod('nodal')}
                      className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                        paymentMethod === 'nodal'
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <Building2 className="w-5 h-5 text-indigo-600 mx-auto" />
                      <span className="font-bold text-slate-900 block">Bank Transfer</span>
                      <span className="text-[10px] text-slate-500 block">Direct RTGS / NEFT</span>
                    </button>

                    <button
                      type="button"
                      disabled={activeContract?.dealClosed}
                      onClick={() => setPaymentMethod('card')}
                      className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                        paymentMethod === 'card'
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <CreditCard className="w-5 h-5 text-indigo-600 mx-auto" />
                      <span className="font-bold text-slate-900 block">Corporate Card</span>
                      <span className="text-[10px] text-slate-500 block">RuPay · Visa · MC</span>
                    </button>
                  </div>
                </div>

                {/* Method Specific Inputs */}
                {paymentMethod === 'upi' && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">Your UPI Virtual Payment Address (VPA):</span>
                      <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        0% Gateway Surcharge
                      </span>
                    </div>
                    <input
                      type="text"
                      disabled={activeContract?.dealClosed}
                      value={upiVpa}
                      onChange={(e) => setUpiVpa(e.target.value)}
                      placeholder="yourname@okaxis or yourphone@paytm"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                    />
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <QrCode className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Dynamic UPI QR code will also be presented on payment authorization.</span>
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <span className="font-semibold text-slate-800 block">Select Primary Bank:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Bank', 'Punjab National Bank'].map(bank => (
                        <button
                          key={bank}
                          type="button"
                          disabled={activeContract?.dealClosed}
                          onClick={() => setSelectedBank(bank)}
                          className={`p-2 rounded-lg border text-left font-medium transition-colors ${
                            selectedBank === bank ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {paymentMethod === 'nodal' && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <span className="font-semibold text-slate-800 block">SCALIA Virtual Nodal Settlement Account:</span>
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="text-slate-400 block text-[10px]">VIRTUAL A/C NUMBER:</span>
                        <strong className="text-slate-900">SCALIA991208941</strong>
                      </div>
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="text-slate-400 block text-[10px]">IFSC CODE:</span>
                        <strong className="text-slate-900">HDFC0000001 (NODAL)</strong>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Direct RTGS/NEFT deposits are reconciled automatically and secured in the Admin Vault.
                    </p>
                  </div>
                )}

                {/* Submit Deposit Button */}
                <button
                  type="submit"
                  disabled={isProcessingDeposit || activeContract?.dealClosed}
                  className="w-full py-3 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2"
                >
                  {isProcessingDeposit ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-indigo-300" />
                      <span>Processing Deposit & Securing in Admin Vault...</span>
                    </>
                  ) : activeContract?.dealClosed ? (
                    <>
                      <CheckCheck className="w-4 h-4 text-slate-300" />
                      <span>Deal Closed & Completed — No Further Deposits Allowed</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-emerald-400" />
                      <span>Deposit ₹{charges.totalPayableINR.toLocaleString('en-IN')} to Admin Vault</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Transaction & Payout Charges Breakdown */}
            <div className="space-y-5">
              <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-bold text-sm">Transaction & Payout Charges</h3>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    GST-Compliant
                  </span>
                </div>

                <div className="p-4 bg-slate-800/90 rounded-xl border border-slate-700/60 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Deal / Milestone Amount:</span>
                    <span className="font-mono font-bold text-white">₹{depositAmountINR.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Platform Processing Fee (1.5%):</span>
                    <span className="font-mono text-slate-200">₹{charges.platformFeeINR.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>GST on Service Fee (18%):</span>
                    <span className="font-mono text-slate-200">₹{charges.gstINR.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Payment Gateway Charges:</span>
                    <span className="font-mono text-emerald-400">
                      {paymentMethod === 'upi' ? '₹0 (0% UPI)' : `₹${charges.gatewayFeeINR.toLocaleString('en-IN')}`}
                    </span>
                  </div>

                  <div className="pt-2.5 border-t border-slate-700 flex items-center justify-between text-sm font-bold text-white">
                    <span>Total Deposit Required:</span>
                    <span className="font-mono text-emerald-400">₹{charges.totalPayableINR.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Payout Structure for Freelancer (TDS 194-O) */}
                <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/40 text-[11px] text-slate-300 space-y-1.5">
                  <span className="font-bold text-slate-200 block text-xs">Freelancer Payout Structure:</span>
                  <div className="flex justify-between text-slate-400">
                    <span>Gross Milestone Value:</span>
                    <span className="font-mono text-slate-200">₹{depositAmountINR.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Section 194-O TDS (1% to CBDT):</span>
                    <span className="font-mono text-amber-300">-₹{charges.tds194OINR.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Freelancer Service Fee (5%):</span>
                    <span className="font-mono text-slate-300">-₹{charges.freelancerServiceFee.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-400 pt-1 border-t border-slate-700">
                    <span>Net Payout to Freelancer:</span>
                    <span className="font-mono">₹{charges.netPayoutINR.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Client Withdrawal / Refund Guarantee */}
                <div className="pt-2 border-t border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                    <RotateCcw className="w-4 h-4 text-emerald-400" />
                    <span>Client Deposit Withdrawal & Refund Guarantee</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    If deliverables are not submitted or the contract is canceled by mutual agreement, you can withdraw your full deposit back to your corporate bank account.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsRefundModalOpen(true)}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-xs font-semibold text-slate-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Request Deposit Refund / Cancel Deal</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. TAB CONTENT: TRANSACTION & PAYOUT CHARGES DETAILED BREAKDOWN */}
      {activeTab === 'charges' && (
        <div className="space-y-6 text-xs">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Transaction Fees, Payout Structure & GST Invoicing Schedule
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              SCALIA provides complete fee transparency with zero hidden markups. All platform fees include GST tax credit invoices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Client Deposit Structure</h3>
              <ul className="space-y-2 text-slate-600 text-xs">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>1.5% Platform Fee:</strong> Covers contracts, vault security, and automated deliverables tracking.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>0% UPI Surcharge:</strong> Instant free deposits via GPay, PhonePe, Paytm, or BHIM.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>18% GST Input Credit:</strong> Registered business GSTINs receive official B2B tax invoices.</span>
                </li>
              </ul>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <Landmark className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Freelancer Payout Structure</h3>
              <ul className="space-y-2 text-slate-600 text-xs">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>1% TDS Section 194-O:</strong> Automatically deducted and deposited to CBDT with quarterly Form 16A certificates.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>5% Freelancer Service Fee:</strong> Covers 5-star verified credentials and dispute protection.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Instant 24x7 Bank Payouts:</strong> Direct IMPS/NEFT transfers with official banking UTR tracking.</span>
                </li>
              </ul>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
                <RotateCcw className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Deposit Withdrawal Guarantee</h3>
              <ul className="space-y-2 text-slate-600 text-xs">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>100% Refundable:</strong> If work does not begin or milestone is canceled, full deposit is returned.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Direct Reversal:</strong> Funds return directly to your original bank account within 2-4 business hours.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Neutral Arbitration:</strong> Admin ensures fair resolution for both client and freelancer.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB CONTENT: ADMIN PAYMENT VAULT & PAYOUT RELEASES */}
      {activeTab === 'admin_vault' && (
        <div className="space-y-6 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-600" />
                <span>Admin Payment Vault & Payout Releases</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Client deposits are held securely in the Admin Protected Vault. Admin releases the payout to the freelancer once the project is successfully submitted and verified. Once released, the deal closes permanently with no further changes allowed.
              </p>
            </div>
            {!isAdmin && (
              <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg shrink-0">
                Admin-Controlled Release Authority
              </span>
            )}
          </div>

          <div className="space-y-4">
            {contracts.map((contract) => {
              const isDealClosed = contract.dealClosed || contract.status === 'closed';

              return (
                <div 
                  key={contract.id} 
                  className={`p-6 rounded-2xl border shadow-xs space-y-4 transition-all ${
                    isDealClosed 
                      ? 'bg-slate-50/90 border-slate-300' 
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{contract.projectTitle}</span>
                        <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                          Deal #{contract.id}
                        </span>
                        {isDealClosed && (
                          <span className="text-[10px] font-bold text-slate-700 bg-slate-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Deal Closed & Finalized</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-slate-500 text-[11px] mt-1">
                        <span>Client: <strong>{contract.clientCompany || contract.clientName}</strong></span>
                        <span>·</span>
                        <span>Talent: <strong>{contract.freelancerName}</strong></span>
                        {contract.closedAt && (
                          <>
                            <span>·</span>
                            <span className="text-emerald-700 font-semibold">Closed on: {contract.closedAt}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-mono">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">TOTAL IN VAULT</span>
                        <span className="font-bold text-indigo-700 text-sm">
                          ₹{(contract.vaultAmountPaise / 100).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Milestones in this Deal */}
                  <div className="space-y-2.5">
                    <span className="font-semibold text-slate-700 block">Milestones & Deliverable Submissions:</span>
                    {contract.milestones.map((m) => {
                      const isFunded = m.status === 'funded_in_vault';
                      const isSubmitted = m.status === 'submitted';
                      const isReleased = m.status === 'approved_released';

                      return (
                        <div 
                          key={m.id}
                          className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                            isReleased
                              ? 'bg-emerald-50/40 border-emerald-200'
                              : isSubmitted
                              ? 'bg-amber-50/50 border-amber-300 ring-1 ring-amber-200'
                              : isFunded
                              ? 'bg-slate-50 border-slate-200'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">{m.title}</span>
                              {isReleased && (
                                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>Released to Freelancer · Closed</span>
                                </span>
                              )}
                              {isSubmitted && !isReleased && (
                                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  <span>{m.adminApprovalStatus === 'pending' ? 'Client Approved: Awaiting Admin Accept' : m.adminApprovalStatus === 'rejected' ? 'Admin Rejected: Needs Re-check' : 'Deliverables Submitted — Ready for Admin Payout Release'}</span>
                                </span>
                              )}
                              {isFunded && !isSubmitted && !isReleased && (
                                <span className="text-[10px] font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Lock className="w-3 h-3 text-indigo-600" />
                                  <span>Secured in Admin Vault</span>
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500">{m.description}</p>
                            {m.deliverableUrl && (
                              <div className="text-[11px] text-indigo-700 font-mono flex items-center gap-1 pt-0.5">
                                <ExternalLink className="w-3 h-3" />
                                <span>Deliverable Submission: {m.deliverableUrl}</span>
                              </div>
                            )}
                          </div>

                          {/* Amount & Admin Release Action */}
                          <div className="flex items-center gap-4 shrink-0">
                            <div className="text-right font-mono">
                              <span className="text-[10px] text-slate-400 block">AMOUNT</span>
                              <span className="font-bold text-slate-900 text-sm">
                                ₹{(m.amountPaise / 100).toLocaleString('en-IN')}
                              </span>
                            </div>

                            {/* Action: Admin Release Payout to Freelancer & Close Deal */}
                            {!isReleased && !isDealClosed && !isAdmin ? (
                              <div className="px-3 py-1.5 text-[11px] font-bold text-amber-800 bg-amber-100 rounded-lg">
                                {m.adminApprovalStatus === 'pending' ? 'Awaiting Admin Approval' : 'Admin Release Only'}
                              </div>
                            ) : !isReleased && !isDealClosed ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (releasePayoutToFreelancer) {
                                    releasePayoutToFreelancer(contract.id, m.id, true);
                                  }
                                }}
                                className="px-4 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" />
                                <span>{m.adminApprovalStatus === 'pending' ? 'Accept & Release Payout' : 'Release Payout & Close Deal'}</span>
                              </button>
                            ) : (
                              <div className="px-3 py-1.5 text-[11px] font-bold text-slate-500 bg-slate-200/80 rounded-lg">
                                Immutable & Closed ✓
                              </div>
                            )}

                            {isAdmin && m.adminApprovalStatus === 'pending' && !isReleased && !isDealClosed && (
                              <button
                                type="button"
                                onClick={() => adminRejectMilestonePayment(contract.id, m.id, 'Rejected by admin. Please re-verify the deliverables.')}
                                className="px-3 py-2 text-[11px] font-bold text-rose-800 bg-rose-100 hover:bg-rose-200 rounded-lg transition-colors"
                              >
                                Reject
                              </button>
                            )}

                            {/* Admin Override Controls */}
                            {isAdmin && !isReleased && !isDealClosed && (
                              <button
                                type="button"
                                onClick={() => {
                                  setAdminActionModalContract({ contract, milestone: m });
                                }}
                                className="px-2.5 py-2 text-[11px] font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors"
                              >
                                Arbitration Note
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. TAB CONTENT: FREELANCER BANK PAYOUT FOR ASSIGNED DEALS */}
      {activeTab === 'withdraw' && (
        <div className="space-y-6">
          {isFreelancer && <WithdrawalPanel />}
          {isAdmin && <AdminWithdrawalQueue />}
          {isClient && (
            <div className="p-6 bg-white border border-slate-200 rounded-2xl text-sm text-slate-600">
              Withdrawal requests are for freelancer earnings. Clients can use the refund option on their own deals.
            </div>
          )}
        </div>
      )}

      {activeTab === 'payout' && (() => {
        const selectedPayoutContract = contracts.find(c => c.id === selectedPayoutDealId) || contracts[0];
        const selectedMilestone = selectedPayoutContract?.milestones.find(m => m.id === selectedPayoutMilestoneId) 
          || selectedPayoutContract?.milestones.find(m => m.status === 'submitted' || m.status === 'funded_in_vault') 
          || selectedPayoutContract?.milestones[0];
        
        const bankInfo = getFreelancerBankInfo(selectedPayoutContract?.freelancerId, selectedPayoutContract?.freelancerName);
        const milestoneAmountINR = selectedMilestone ? Math.round(selectedMilestone.amountPaise / 100) : 25000;
        const tdsINR = Math.round(milestoneAmountINR * 0.01);
        const platformFeeINR = Math.round(milestoneAmountINR * 0.05);
        const netPayoutINR = milestoneAmountINR - tdsINR - platformFeeINR;
        const isDealClosed = !!selectedPayoutContract?.dealClosed;
        const isReadyForFinalCredit = selectedMilestone?.status === 'submitted' || selectedMilestone?.status === 'funded_in_vault';

        return (
          <div className="space-y-6 text-xs">
            {/* Header Banner */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 uppercase px-2.5 py-0.5 rounded-full">
                    Client Payout Dispatch Portal
                  </span>
                  <span className="text-xs text-slate-500 font-medium">Assigned Freelancer Work</span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Freelancer Bank Payout & Assigned Work Management
                </h2>
                <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                  Select a freelancer from your assigned deals to give the payout of the work done. The amount will be transferred into the protected vault, and after final status approval, credited directly to the freelancer's verified bank account or UPI. The deal will then close permanently.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left sm:text-right font-mono shrink-0">
                <span className="text-[11px] text-slate-500 block">Assigned Freelancers</span>
                <span className="text-lg font-bold text-slate-900">{contracts.length} Active Deals</span>
              </div>
            </div>

            {/* List of Assigned Freelancers & Work */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    1. Select Freelancer to Give Payout for Work Done
                  </h3>
                  <p className="text-slate-500 text-[11px]">
                    Choose from the list of freelancers with assigned deals and milestones.
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                  Showing {contracts.length} Assigned Freelancers
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {contracts.map((deal) => {
                  const dealBankInfo = getFreelancerBankInfo(deal.freelancerId, deal.freelancerName);
                  const isSelected = deal.id === selectedPayoutDealId;
                  const activeMs = deal.milestones.find(m => m.status === 'submitted' || m.status === 'funded_in_vault') || deal.milestones[0];
                  const dealClosed = !!deal.dealClosed;
                  const msAmountINR = activeMs ? Math.round(activeMs.amountPaise / 100) : 0;

                  return (
                    <div 
                      key={deal.id}
                      onClick={() => handleSelectPayoutDeal(deal)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                        isSelected 
                          ? 'border-emerald-600 bg-emerald-50/20 shadow-md ring-2 ring-emerald-600/20' 
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                      }`}
                    >
                      {/* Top Bar: Selection indicator & status badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img 
                            src={deal.freelancerAvatar} 
                            alt={deal.freelancerName}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-2xs"
                          />
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm">{deal.freelancerName}</h4>
                            <span className="text-[10px] text-slate-500 block truncate max-w-[140px]">
                              {dealBankInfo.specialty}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                                ★ {scoreToStars(dealBankInfo.kaamScore).toFixed(1)} / 5.0
                              </span>
                              <span className="text-[10px] text-slate-400">·</span>
                              <span className="text-[10px] text-emerald-700 font-medium flex items-center gap-0.5">
                                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                KYC
                              </span>
                            </div>
                          </div>
                        </div>

                        {isSelected ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white flex items-center gap-1 shrink-0 shadow-2xs">
                            <Check className="w-3 h-3" />
                            <span>Selected</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                            Select Deal
                          </span>
                        )}
                      </div>

                      {/* Work Assigned Details */}
                      <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1.5 text-[11px]">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                            Assigned Project
                          </span>
                          <span className="font-semibold text-slate-800 line-clamp-1">{deal.projectTitle}</span>
                        </div>
                        <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between">
                          <span className="text-slate-500">Milestone Task:</span>
                          <span className="font-medium text-slate-700 line-clamp-1 max-w-[150px]">{activeMs?.title}</span>
                        </div>
                      </div>

                      {/* Agreed Amount & Bank Account */}
                      <div className="space-y-1 pt-1 border-t border-slate-100">
                        <div className="flex items-baseline justify-between">
                          <span className="text-[11px] text-slate-500">Agreed Amount to Pay:</span>
                          <span className="text-base font-mono font-black text-slate-900 tabular-nums">
                            ₹{msAmountINR.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>Bank Credit A/C:</span>
                          <span className="text-slate-700 font-semibold">{dealBankInfo.bankName} ({dealBankInfo.accountNumberMasked})</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                          <span>UPI VPA:</span>
                          <span className="text-indigo-700 font-semibold">{dealBankInfo.upiId}</span>
                        </div>
                      </div>

                      {/* Status Indicator */}
                      <div className="pt-2">
                        {dealClosed ? (
                          <span className="w-full py-1 text-center text-[10px] font-bold text-slate-600 bg-slate-100 rounded-md block border border-slate-200">
                            Deal Closed & Paid ✓ (Immutable)
                          </span>
                        ) : activeMs?.status === 'submitted' ? (
                          <span className="w-full py-1 text-center text-[10px] font-bold text-emerald-800 bg-emerald-100/80 rounded-md block border border-emerald-200">
                            Work Submitted · Ready for Bank Payout
                          </span>
                        ) : activeMs?.status === 'funded_in_vault' ? (
                          <span className="w-full py-1 text-center text-[10px] font-bold text-indigo-800 bg-indigo-50 rounded-md block border border-indigo-200">
                            Funds in Protected Vault · Work in Progress
                          </span>
                        ) : (
                          <span className="w-full py-1 text-center text-[10px] font-bold text-amber-800 bg-amber-50 rounded-md block border border-amber-200">
                            Awaiting Transfer to Vault
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Freelancer Payout Action Station */}
            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <img 
                    src={selectedPayoutContract.freelancerAvatar} 
                    alt={selectedPayoutContract.freelancerName}
                    className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500 shadow-xs"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {selectedPayoutContract.freelancerName}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        Deal #{selectedPayoutContract.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Assigned Work: <strong className="text-slate-800">{selectedPayoutContract.projectTitle}</strong>
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono">
                  <span className="text-[11px] text-slate-500 block">Agreed Milestone Payout</span>
                  <span className="text-2xl font-black text-emerald-700 tabular-nums">
                    ₹{milestoneAmountINR.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Two-Stage Execution Flow */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* STAGE 1: Transfer Amount to Protected Vault */}
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-mono text-xs flex items-center justify-center">
                        1
                      </span>
                      <span>Transfer Amount to Protected Vault</span>
                    </span>
                    {selectedMilestone?.status === 'funded_in_vault' || selectedMilestone?.status === 'submitted' || selectedMilestone?.status === 'approved_released' ? (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded font-bold text-[10px] flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Transferred ✓</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-200 rounded font-bold text-[10px]">
                        Pending Transfer
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Client transfers the agreed amount into the protected vault. The funds remain protected and are only released after deliverables reach final status.
                  </p>

                  <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Milestone Task:</span>
                      <span className="font-semibold text-slate-800">{selectedMilestone?.title}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Agreed Amount:</span>
                      <span className="font-mono font-bold text-indigo-700">₹{milestoneAmountINR.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Payment Channel Options */}
                  <div className="space-y-2">
                    <span className="font-semibold text-slate-700 block text-[11px]">Select Deposit Channel:</span>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setPayoutTransferMethod('upi')}
                        className={`p-2 rounded-lg border text-center transition-colors ${
                          payoutTransferMethod === 'upi'
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-bold'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <QrCode className="w-4 h-4 mx-auto mb-1 text-indigo-600" />
                        <span className="block text-[10px]">UPI Instant (0%)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPayoutTransferMethod('netbanking')}
                        className={`p-2 rounded-lg border text-center transition-colors ${
                          payoutTransferMethod === 'netbanking'
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-bold'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <Landmark className="w-4 h-4 mx-auto mb-1 text-indigo-600" />
                        <span className="block text-[10px]">Net Banking</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPayoutTransferMethod('card')}
                        className={`p-2 rounded-lg border text-center transition-colors ${
                          payoutTransferMethod === 'card'
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-bold'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 mx-auto mb-1 text-indigo-600" />
                        <span className="block text-[10px]">Cards</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isProcessingVaultTransfer || selectedMilestone?.status === 'funded_in_vault' || selectedMilestone?.status === 'submitted' || isDealClosed}
                    onClick={() => handleTransferToVaultForFreelancer(selectedPayoutContract, selectedMilestone)}
                    className="w-full py-2.5 px-4 font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    {isProcessingVaultTransfer ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-200" />
                        <span>Transferring to Vault...</span>
                      </>
                    ) : selectedMilestone?.status === 'funded_in_vault' || selectedMilestone?.status === 'submitted' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Funds Transferred to Protected Vault ✓</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Transfer ₹{milestoneAmountINR.toLocaleString('en-IN')} to Protected Vault</span>
                      </>
                    )}
                  </button>
                </div>

                {/* STAGE 2: Final Status Verification & Direct Credit to Freelancer */}
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-mono text-xs flex items-center justify-center">
                        2
                      </span>
                      <span>Final Status Approval & Bank Payout</span>
                    </span>
                    {isDealClosed ? (
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-bold text-[10px]">
                        Closed & Settled ✓
                      </span>
                    ) : selectedMilestone?.status === 'submitted' ? (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded font-bold text-[10px]">
                        Ready for Final Approval
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-600 rounded font-medium text-[10px]">
                        In Execution
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    After final status verification, the client authorizes payout release. The amount is credited directly to the freelancer's bank account, and the deal closes permanently.
                  </p>

                  {/* Submitted Deliverables Preview */}
                  <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-[11px]">Submitted Work Package:</span>
                      {selectedMilestone?.deliverableUrl ? (
                        <a 
                          href={selectedMilestone.deliverableUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-indigo-600 hover:text-indigo-800 font-semibold text-[10px] flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Inspect Deliverable</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSimulateDeliverableSubmission(selectedPayoutContract, selectedMilestone)}
                          className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 underline"
                        >
                          + Simulate Work Submission
                        </button>
                      )}
                    </div>

                    <div className="p-2 bg-slate-50 rounded border border-slate-200 text-[11px] font-mono text-slate-700 break-all">
                      {selectedMilestone?.deliverableUrl || 'No deliverable link submitted yet'}
                    </div>

                    {selectedMilestone?.deliverableNotes && (
                      <p className="text-[11px] text-slate-600 italic">
                        "{selectedMilestone.deliverableNotes}"
                      </p>
                    )}
                  </div>

                  {/* Transparent Deductions & Net Payout Calculation */}
                  <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Gross Milestone Deal Value:</span>
                      <span className="font-mono font-bold text-slate-900">₹{milestoneAmountINR.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Platform Service Fee (5%):</span>
                      <span className="font-mono text-slate-700">-₹{platformFeeINR.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Section 194-O TDS Deduction (1%):</span>
                      <span className="font-mono text-slate-700">-₹{tdsINR.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                      <span className="font-bold text-slate-900">Net Credited to Freelancer:</span>
                      <span className="text-base font-mono font-black text-emerald-700">₹{netPayoutINR.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="pt-1 text-[10px] text-slate-500 font-mono flex items-center justify-between">
                      <span>Destination Bank:</span>
                      <span className="font-semibold text-slate-800">{bankInfo.bankName} ({bankInfo.accountNumberMasked})</span>
                    </div>
                  </div>

                  {/* Final Approval & Credit Action */}
                  {!isDealClosed ? (
                    <button
                      type="button"
                      disabled={isProcessingFinalCredit || !isReadyForFinalCredit || (!isAdmin && selectedMilestone?.adminApprovalStatus === 'pending')}
                      onClick={() => handleApproveFinalStatusAndCreditFreelancer(selectedPayoutContract, selectedMilestone)}
                      className="w-full py-2.5 px-4 font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
                    >
                      {isProcessingFinalCredit ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-200" />
                          <span>Crediting Freelancer Bank Account via IMPS...</span>
                        </>
                      ) : !isReadyForFinalCredit ? (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                          <span>Transfer to Vault First Before Final Approval</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {isAdmin
                              ? `Accept & Credit ₹${netPayoutINR.toLocaleString('en-IN')} to Freelancer`
                              : selectedMilestone?.adminApprovalStatus === 'pending'
                              ? 'Sent to Admin: Awaiting Approval'
                              : `Approve & Send to Admin for Payout (₹${netPayoutINR.toLocaleString('en-IN')})`}
                          </span>
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-100 rounded-lg border border-slate-200 text-center space-y-1">
                      <span className="font-bold text-slate-800 block text-xs">
                        Final Status Approved ✓ · Deal Closed Permanently
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        Net amount credited to {selectedPayoutContract.freelancerName}'s bank account. This deal is immutable.
                      </span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: FINAL BANK CREDIT CONFIRMATION RECEIPT */}
      {finalCreditSuccessData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-5 text-xs animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setFinalCreditSuccessData(null)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Bank Payout Credited & Deal Closed
                </h3>
                <span className="text-emerald-700 font-semibold text-[11px]">
                  IMPS Bank Settlement Confirmation · Deal Immutable
                </span>
              </div>
            </div>

            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
              <span className="text-[11px] text-emerald-800 font-semibold block">Official Banking UTR Number:</span>
              <div className="text-xl font-mono font-black text-emerald-950 tracking-wide select-all">
                {finalCreditSuccessData.utr}
              </div>
              <span className="text-[10px] text-emerald-700 block">
                Confirmed by Reserve Bank of India Nodal Settlement Network
              </span>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex justify-between text-slate-600">
                <span>Beneficiary Freelancer:</span>
                <span className="font-bold text-slate-900">{finalCreditSuccessData.freelancerName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Assigned Project:</span>
                <span className="font-semibold text-slate-800 text-right max-w-[260px] truncate">{finalCreditSuccessData.contractTitle}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Credited Account:</span>
                <span className="font-mono text-slate-800">{finalCreditSuccessData.bankName} ({finalCreditSuccessData.accountMasked})</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>UPI VPA:</span>
                <span className="font-mono text-indigo-700">{finalCreditSuccessData.upiId}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Gross Deal Value:</span>
                <span className="font-mono font-bold text-slate-900">₹{finalCreditSuccessData.grossAmountINR.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Section 194-O TDS Deducted (1%):</span>
                <span className="font-mono text-slate-700">-₹{finalCreditSuccessData.tdsAmountINR.toLocaleString('en-IN')} (Challan ITNS-281)</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Service Fee (5%):</span>
                <span className="font-mono text-slate-700">-₹{finalCreditSuccessData.platformFeeINR.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-black text-slate-900 text-sm">Net Credited to Account:</span>
                <span className="text-xl font-mono font-black text-emerald-700">
                  ₹{finalCreditSuccessData.netCreditINR.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-mono pt-1">
                <span>Timestamp:</span>
                <span>{finalCreditSuccessData.timestamp}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
              <strong>Deal Status:</strong> The deal is closed permanently. All milestones have been verified and settled. No further changes or revisions can be made.
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFinalCreditSuccessData(null);
                  setActiveTab('transactions');
                  setFilterType('all');
                  setPerspectiveFilter('all');
                  showToast('Transaction Log History Loaded', 'Latest bank settlement and payout credit displayed at the top of the ledger.', 'success');
                }}
                className="w-full sm:flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                <span>Track in Transaction Log History ➜</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFinalCreditSuccessData(null);
                  setActiveTab('delivery_tracker');
                }}
                className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                <Truck className="w-4 h-4 text-amber-300" />
                <span>Track in Work Delivery Tracker</span>
              </button>
              <button
                type="button"
                onClick={() => setFinalCreditSuccessData(null)}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7.5 TAB CONTENT: WORK DELIVERY TRACKER (AMAZON / FLIPKART STYLE) */}
      {activeTab === 'delivery_tracker' && (
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold tracking-wider text-amber-900 bg-amber-50 border border-amber-200 uppercase px-2.5 py-0.5 rounded-full">
                  Live Dispatch Pipeline
                </span>
                <span className="text-xs text-slate-500 font-medium">Amazon & Flipkart Style Delivery Tracker</span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Truck className="w-6 h-6 text-indigo-600" />
                <span>Work Delivery & Milestone Journey Tracker</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                Track assigned work progress from kickoff, vault deposit, development sprint, and deliverable review to final IMPS bank payout credit with live ETA countdown.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('transactions')}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>View Transaction Log</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {contracts.map(c => (
              <WorkDeliveryTracker
                key={c.id}
                contract={c}
                onNavigateToTransactions={() => setActiveTab('transactions')}
              />
            ))}
          </div>
        </div>
      )}

      {/* 8. TAB CONTENT: SYNCHRONIZED TRANSACTION LOG HISTORY (CLIENT & FREELANCER TRACKING) */}
      {activeTab === 'transactions' && (
        <div className="space-y-6">
          {/* Header Banner & Global Actions */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold tracking-wider text-indigo-800 bg-indigo-50 border border-indigo-200 uppercase px-2.5 py-0.5 rounded-full">
                  Dual-Party Financial Ledger
                </span>
                <span className="text-xs text-slate-500 font-medium">Synchronized Audit Trail</span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Transaction Log History
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Track full transaction movements for both client and freelancer. Monitor client deposit debits into the vault, freelancer bank payout credits, 5% platform fees, and 1% Section 194-O TDS statutory withholdings with confirmed banking UTRs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const csvRows = [
                    ['Transaction ID', 'Movement', 'Category', 'Deal Title', 'Gross (INR)', 'Platform Fee 5% (INR)', 'TDS 1% (INR)', 'Net Amount (INR)', 'Channel', 'UTR / Reference', 'Payer', 'Payee', 'Status', 'Timestamp'],
                    ...transactions.map(t => [
                      t.id,
                      t.entryType ? t.entryType.toUpperCase() : (t.type === 'milestone_fund' ? 'DEBIT' : 'CREDIT'),
                      t.category || t.type,
                      `"${t.contractTitle || 'Deal Contract'}"`,
                      ((t.grossAmountPaise || t.amountPaise) / 100).toFixed(2),
                      ((t.platformFeePaise || 0) / 100).toFixed(2),
                      ((t.tdsPaise || 0) / 100).toFixed(2),
                      ((t.netCreditPaise || t.amountPaise) / 100).toFixed(2),
                      `"${t.gateway}"`,
                      `"${t.utrNumber || t.referenceId}"`,
                      `"${t.payerName}"`,
                      `"${t.payeeName}"`,
                      t.status,
                      `"${t.timestamp}"`
                    ])
                  ];
                  const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
                  const encodedUri = encodeURI(csvContent);
                  const link = document.createElement('a');
                  link.setAttribute('href', encodedUri);
                  link.setAttribute('download', `scalia_transaction_ledger_${Date.now()}.csv`);
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  showToast('Transaction Log Exported', 'Downloaded complete CSV financial audit trail.', 'success');
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span>Export CSV Ledger</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span>Print Ledger</span>
              </button>
            </div>
          </div>

          {/* 5 Financial Overview Summary KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 text-xs">
            {/* 1. Client Debits */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Client Debits Paid</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  DEBIT
                </span>
              </div>
              <div className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                ₹{(totalClientDebitsPaise / 100).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 block truncate">
                Gross transfers funded into vault
              </span>
            </div>

            {/* 2. Freelancer Credits */}
            <div className="p-4 bg-white rounded-xl border border-emerald-200/80 bg-emerald-50/20 shadow-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-emerald-800 font-medium">Freelancer Bank Credits</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  CREDIT
                </span>
              </div>
              <div className="text-xl font-mono font-bold text-emerald-700 tabular-nums">
                ₹{(totalFreelancerCreditsPaise / 100).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-emerald-700 font-semibold block truncate">
                100% UTR Settled via IMPS/NEFT
              </span>
            </div>

            {/* 3. Platform Fee */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">SCALIA Platform Fee</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  5% FEE
                </span>
              </div>
              <div className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                ₹{(totalPlatformFeesPaise / 100).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-slate-500 block truncate">
                Service charge (incl. GST)
              </span>
            </div>

            {/* 4. Section 194-O TDS */}
            <div className="p-4 bg-white rounded-xl border border-amber-200/80 bg-amber-50/20 shadow-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-amber-800 font-medium">Section 194-O TDS</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  1% TDS
                </span>
              </div>
              <div className="text-xl font-mono font-bold text-amber-900 tabular-nums">
                ₹{(totalTdsPaise / 100).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-amber-800 block truncate">
                Challan ITNS-281 (Form 16A)
              </span>
            </div>

            {/* 5. Protected Vault Active */}
            <div className="p-4 bg-white rounded-xl border border-indigo-200/80 bg-indigo-50/20 shadow-xs space-y-1 col-span-2 md:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-indigo-900 font-medium">Active in Protected Vault</span>
                <Lock className="w-3.5 h-3.5 text-indigo-600" />
              </div>
              <div className="text-xl font-mono font-bold text-indigo-700 tabular-nums">
                ₹{(totalVaultSecuredPaise / 100).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-indigo-700 block truncate">
                RBI Nodal Protected Holding
              </span>
            </div>
          </div>

          {/* Perspective Selector & Filter Bar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
            {/* Top Row: Perspective Selector & Deal Filter */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              {/* Perspective Switcher */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700 text-xs shrink-0 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Tracking Perspective:</span>
                </span>
                <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setPerspectiveFilter('all')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      perspectiveFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Parties (Dual-Entry)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPerspectiveFilter('client')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      perspectiveFilter === 'client'
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Client Perspective (Debits)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPerspectiveFilter('freelancer')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      perspectiveFilter === 'freelancer'
                        ? 'bg-white text-emerald-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Freelancer Perspective (Credits)
                  </button>
                </div>
              </div>

              {/* Deal Filter Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-semibold text-[11px] shrink-0">Assigned Deal:</span>
                <select
                  value={dealFilter}
                  onChange={(e) => setDealFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">All Assigned Deals ({contracts.length})</option>
                  {contracts.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.freelancerName} — {c.projectTitle.slice(0, 28)}...
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bottom Row: Search & Type Filter Pills */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by UTR, Reference ID, Freelancer, Deal, or Bank..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
                <span className="text-slate-400 font-semibold mr-1 text-[11px]">Type:</span>
                <button
                  type="button"
                  onClick={() => setFilterType('all')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    filterType === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All ({transactions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('credit')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                    filterType === 'credit' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <ArrowDownLeft className="w-3 h-3" />
                  <span>Credits (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('debit')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                    filterType === 'debit' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                  }`}
                >
                  <ArrowUpRight className="w-3 h-3" />
                  <span>Debits (-)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('fee')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    filterType === 'fee' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Platform Fee 5% ({transactions.filter(t => t.type === 'platform_fee').length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('tds')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    filterType === 'tds' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  TDS 194-O ({transactions.filter(t => t.type === 'tds_deduction').length})
                </button>
              </div>
            </div>
          </div>

          {/* Transaction Ledger Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Movement & Category</th>
                    <th className="py-3 px-4">Deal & Description</th>
                    <th className="py-3 px-4">Banking Channel & UTR Reference</th>
                    <th className="py-3 px-4">Gross & Deductions (Fee/TDS)</th>
                    <th className="py-3 px-4">Net Settlement</th>
                    <th className="py-3 px-4">Parties (Payer ➜ Payee)</th>
                    <th className="py-3 px-4">Timestamp & Status</th>
                    <th className="py-3 px-4 text-right">Voucher</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-500">
                        <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <span className="font-semibold block text-slate-700">No transactions match your current filters</span>
                        <span className="text-[11px] text-slate-400">Try adjusting your search terms or perspective filters above.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => {
                      const isDeposit = tx.type === 'milestone_fund';
                      const isRelease = tx.type === 'milestone_release';
                      const isPayout = tx.type === 'freelancer_payout';
                      const isTds = tx.type === 'tds_deduction';
                      const isFee = tx.type === 'platform_fee';
                      const isRefund = tx.type === 'refund';
                      const isHighlighted = highlightedTxId && (tx.utrNumber === highlightedTxId || tx.referenceId === highlightedTxId || tx.id === highlightedTxId);

                      const grossINR = tx.grossAmountPaise ? Math.round(tx.grossAmountPaise / 100) : Math.round(tx.amountPaise / 100);
                      const feeINR = tx.platformFeePaise ? Math.round(tx.platformFeePaise / 100) : 0;
                      const tdsINR = tx.tdsPaise ? Math.round(tx.tdsPaise / 100) : 0;
                      const netINR = tx.netCreditPaise ? Math.round(tx.netCreditPaise / 100) : Math.round(tx.amountPaise / 100);

                      return (
                        <tr 
                          key={tx.id} 
                          className={`hover:bg-slate-50/80 transition-colors ${
                            isHighlighted ? 'bg-emerald-50/60 ring-2 ring-emerald-400 ring-inset animate-pulse' : ''
                          }`}
                        >
                          {/* 1. Movement & Category */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="space-y-1">
                              {isPayout ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 w-fit shadow-2xs">
                                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>CREDIT (+): Payout</span>
                                </span>
                              ) : isRelease ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>CREDIT: Vault Release</span>
                                </span>
                              ) : isDeposit ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 flex items-center gap-1 w-fit">
                                  <ArrowUpRight className="w-3.5 h-3.5 text-indigo-600" />
                                  <span>DEBIT (-): Vault Fund</span>
                                </span>
                              ) : isFee ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200 flex items-center gap-1 w-fit">
                                  <Percent className="w-3 h-3 text-slate-500" />
                                  <span>Platform Fee (5%)</span>
                                </span>
                              ) : isTds ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 w-fit">
                                  <span>TDS 194-O (1%)</span>
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200 w-fit">
                                  Client Refund
                                </span>
                              )}

                              <span className="text-[10px] text-slate-400 font-mono block">
                                #{tx.id}
                              </span>
                            </div>
                          </td>

                          {/* 2. Deal & Description */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5 max-w-[260px]">
                              {tx.contractTitle && (
                                <span className="font-bold text-slate-900 block truncate text-xs">
                                  {tx.contractTitle}
                                </span>
                              )}
                              <span className="text-[11px] text-slate-600 block line-clamp-2">
                                {tx.description}
                              </span>
                            </div>
                          </td>

                          {/* 3. Banking Channel & UTR Reference */}
                          <td className="py-3.5 px-4 font-mono text-[11px]">
                            <div className="space-y-1">
                              <span className="text-slate-900 font-semibold block text-xs">
                                {tx.gateway}
                              </span>
                              {tx.utrNumber ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                    UTR: {tx.utrNumber}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(tx.utrNumber || '');
                                      setCopiedUtr(tx.utrNumber || '');
                                      setTimeout(() => setCopiedUtr(null), 1500);
                                      showToast('UTR Copied', `${tx.utrNumber} copied to clipboard`, 'info');
                                    }}
                                    className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700"
                                    title="Copy official banking UTR"
                                  >
                                    {copiedUtr === tx.utrNumber ? (
                                      <Check className="w-3 h-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-slate-400 text-[10px] block">
                                  Ref: {tx.referenceId}
                                </span>
                              )}
                              {tx.bankAccountMasked && (
                                <span className="text-[10px] text-slate-500 block">
                                  Dest: {tx.bankAccountMasked}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* 4. Gross & Deductions */}
                          <td className="py-3.5 px-4 font-mono text-[11px]">
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between gap-2 text-slate-600">
                                <span className="text-[10px] text-slate-400 font-sans">Gross:</span>
                                <span>₹{grossINR.toLocaleString('en-IN')}</span>
                              </div>
                              {feeINR > 0 && (
                                <div className="flex items-center justify-between gap-2 text-slate-500">
                                  <span className="text-[10px] text-slate-400 font-sans">Fee (5%):</span>
                                  <span className="text-slate-600">-₹{feeINR.toLocaleString('en-IN')}</span>
                                </div>
                              )}
                              {tdsINR > 0 && (
                                <div className="flex items-center justify-between gap-2 text-amber-700">
                                  <span className="text-[10px] text-amber-600 font-sans">TDS (1%):</span>
                                  <span>-₹{tdsINR.toLocaleString('en-IN')}</span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* 5. Net Settlement Amount */}
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900 tabular-nums">
                            {isPayout ? (
                              <div className="text-left">
                                <span className="text-sm font-black text-emerald-700 block">
                                  +₹{netINR.toLocaleString('en-IN')}
                                </span>
                                <span className="text-[9px] font-sans text-emerald-800 font-medium block">
                                  Credited to Bank
                                </span>
                              </div>
                            ) : isDeposit ? (
                              <div className="text-left">
                                <span className="text-sm font-black text-indigo-700 block">
                                  -₹{grossINR.toLocaleString('en-IN')}
                                </span>
                                <span className="text-[9px] font-sans text-indigo-700 font-medium block">
                                  Debited to Vault
                                </span>
                              </div>
                            ) : isFee ? (
                              <span className="text-slate-700">
                                ₹{Math.round(tx.amountPaise / 100).toLocaleString('en-IN')}
                              </span>
                            ) : isTds ? (
                              <span className="text-amber-800">
                                ₹{Math.round(tx.amountPaise / 100).toLocaleString('en-IN')}
                              </span>
                            ) : (
                              <span className="text-slate-900">
                                ₹{Math.round(tx.amountPaise / 100).toLocaleString('en-IN')}
                              </span>
                            )}
                          </td>

                          {/* 6. Parties (Payer ➔ Payee) */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5 text-[11px] max-w-[200px]">
                              <div className="flex items-center gap-1 text-slate-700 truncate">
                                <span className="font-semibold text-slate-900">Payer:</span>
                                <span className="truncate">{tx.payerName}</span>
                              </div>
                              <div className="flex items-center gap-1 text-slate-500 truncate">
                                <span className="font-semibold text-slate-700">Payee:</span>
                                <span className="truncate text-indigo-700">{tx.payeeName}</span>
                              </div>
                            </div>
                          </td>

                          {/* 7. Timestamp & Status */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="space-y-1">
                              <span className="text-slate-600 block text-[11px]">
                                {tx.timestamp}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 inline-flex items-center gap-1">
                                <Check className="w-2.5 h-2.5 text-emerald-600" />
                                <span>Settled & Verified</span>
                              </span>
                            </div>
                          </td>

                          {/* 8. Voucher Receipt Action */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedTxForReceipt(tx)}
                              className="px-2.5 py-1 text-indigo-700 hover:text-indigo-950 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors inline-flex items-center gap-1 text-[11px] font-semibold border border-indigo-200"
                              title="View official digital transaction voucher"
                            >
                              <Receipt className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Voucher</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 9. OFFICIAL TRANSACTION VOUCHER & SETTLEMENT RECEIPT MODAL */}
      {selectedTxForReceipt && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 border border-slate-200 shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setSelectedTxForReceipt(null)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Official SCALIA Transaction Voucher
                </h3>
                <span className="text-[10px] text-slate-500 font-mono">
                  Reference: {selectedTxForReceipt.referenceId} · Idempotency: {selectedTxForReceipt.idempotencyKey}
                </span>
              </div>
            </div>

            {/* Banking UTR Banner (if applicable) */}
            {selectedTxForReceipt.utrNumber && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <span className="text-[10px] text-emerald-800 font-bold block uppercase tracking-wider">
                  RBI Nodal Banking UTR Reference:
                </span>
                <div className="text-base font-mono font-black text-emerald-950 tracking-wider select-all">
                  {selectedTxForReceipt.utrNumber}
                </div>
                <span className="text-[10px] text-emerald-700 block">
                  Settled via Interbank Mobile Payment System (IMPS) / NEFT Direct Credit
                </span>
              </div>
            )}

            {/* Core Financial Computation Details */}
            <div className="p-4 bg-slate-50 rounded-xl space-y-2.5 font-mono border border-slate-200">
              <div className="flex justify-between items-center text-slate-600 font-sans">
                <span>Transaction Category:</span>
                <span className="font-bold text-slate-900 capitalize font-mono">
                  {selectedTxForReceipt.type.replace('_', ' ')} ({selectedTxForReceipt.entryType ? selectedTxForReceipt.entryType.toUpperCase() : 'SETTLEMENT'})
                </span>
              </div>

              {selectedTxForReceipt.contractTitle && (
                <div className="flex justify-between items-center text-slate-600 font-sans">
                  <span>Assigned Work Deal:</span>
                  <span className="font-bold text-slate-900 font-sans text-right max-w-[260px] truncate">
                    {selectedTxForReceipt.contractTitle}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-slate-600 font-sans">
                <span>Payment Channel:</span>
                <span className="text-slate-800 font-semibold">{selectedTxForReceipt.gateway}</span>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Transaction Value:</span>
                  <strong className="text-slate-900 text-sm">
                    ₹{((selectedTxForReceipt.grossAmountPaise || selectedTxForReceipt.amountPaise) / 100).toLocaleString('en-IN')}
                  </strong>
                </div>

                {selectedTxForReceipt.platformFeePaise && selectedTxForReceipt.platformFeePaise > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>SCALIA Platform Fee (5%):</span>
                    <span className="text-slate-700">-₹{(selectedTxForReceipt.platformFeePaise / 100).toLocaleString('en-IN')} (GSTIN: 27AABCS9912C1Z8)</span>
                  </div>
                )}

                {selectedTxForReceipt.tdsPaise && selectedTxForReceipt.tdsPaise > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Section 194-O TDS (1%):</span>
                    <span className="text-amber-800">-₹{(selectedTxForReceipt.tdsPaise / 100).toLocaleString('en-IN')} (Challan ITNS-281)</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-black">
                  <span className="text-slate-900 text-xs">Net Settlement Amount:</span>
                  <span className="text-lg text-emerald-700">
                    ₹{((selectedTxForReceipt.netCreditPaise || selectedTxForReceipt.amountPaise) / 100).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1 text-[11px] font-sans">
                <div className="flex justify-between text-slate-600">
                  <span>Payer Entity:</span>
                  <span className="font-semibold text-slate-800">{selectedTxForReceipt.payerName}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Payee Beneficiary:</span>
                  <span className="font-semibold text-emerald-800">{selectedTxForReceipt.payeeName}</span>
                </div>
                {selectedTxForReceipt.bankAccountMasked && (
                  <div className="flex justify-between text-slate-600">
                    <span>Destination Account:</span>
                    <span className="font-mono text-slate-800">{selectedTxForReceipt.bankAccountMasked}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400 font-mono pt-0.5">
                  <span>Settlement Timestamp:</span>
                  <span>{selectedTxForReceipt.timestamp}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 leading-relaxed space-y-1">
              <div>
                <strong>Description:</strong> {selectedTxForReceipt.description}
              </div>
              <div className="text-[10px] text-slate-400">
                This digital voucher represents an irrevocable, timestamped entry in the SCALIA Nodal Payment Ledger compliant with RBI and CBDT Section 194-O regulations.
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>Print Voucher</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedTxForReceipt(null)}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10. CLIENT WITHDRAWAL / REFUND CONFIRMATION MODAL */}
      {isRefundModalOpen && activeContract && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 shadow-2xl relative text-xs">
            <button
              type="button"
              onClick={() => setIsRefundModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Confirm Deposit Refund / Withdrawal</h3>
                <span className="text-[10px] text-slate-500 font-mono">Deal #{activeContract.id}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to request a full withdrawal of <strong>₹{depositAmountINR.toLocaleString('en-IN')}</strong> from the Admin Protected Vault? The funds will be refunded directly to your registered corporate bank account.
            </p>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 block">Reason for Withdrawal / Deal Cancellation:</label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                rows={3}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
                placeholder="Explain the reason for refund..."
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsRefundModalOpen(false)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 rounded-lg font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRefund}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold shadow-xs"
              >
                Confirm Refund & Close Deal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};