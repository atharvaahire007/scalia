import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KaamScoreModal } from '../components/KaamScoreModal';
import { WithdrawalPanel } from '../components/WithdrawalPanel';
import { Form16ATdsModal } from '../components/Form16ATdsModal';
import { getFreelancerRatingSummary } from '../lib/ratings';
import { 
  Briefcase, 
  Send, 
  Lock, 
  ArrowDownRight, 
  TrendingUp, 
  Award, 
  Star,
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  ChevronRight, 
  ExternalLink, 
  ShieldCheck, 
  ShieldAlert,
  Building, 
  CreditCard, 
  QrCode,
  Zap,
  Package,
  FileText,
  ArrowDownLeft,
  ArrowUpRight,
  Percent,
  Landmark,
  Truck,
  Sliders,
  Sparkles,
  Activity,
  Bug,
  Edit3,
  User
} from 'lucide-react';

import { KycDocumentManager } from '../components/KycDocumentManager';
import { WorkDeliveryTracker } from '../components/WorkDeliveryTracker';
import { WorkDeliveryTrackerModal } from '../components/WorkDeliveryTrackerModal';

interface FreelancerDashboardViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
  initialTab?: string;
}

export const FreelancerDashboardView: React.FC<FreelancerDashboardViewProps> = ({ navigate, initialTab }) => {
  const { 
    currentUser, 
    contracts, 
    proposals, 
    transactions, 
    payouts, 
    projects,
    freelancers,
    reviews,
    login,
    openAuthModal,
    openBankVerificationModal,
    withdrawalRequests,
    getAvailableWithdrawalBalancePaise
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'contracts' | 'delivery_tracker' | 'direct_work' | 'proposals' | 'earnings' | 'kaamscore' | 'kyc_documents'>(
    (initialTab as any) || 'overview'
  );

  React.useEffect(() => {
    if (initialTab && ['overview', 'contracts', 'delivery_tracker', 'direct_work', 'proposals', 'earnings', 'kaamscore', 'kyc_documents'].includes(initialTab)) {
      setActiveTab(initialTab as any);
    }
  }, [initialTab]);

  const [selectedContractForTracker, setSelectedContractForTracker] = useState<any>(null);
  const [isTrackerModalOpen, setIsTrackerModalOpen] = useState<boolean>(false);
  const [isScoreModalOpen, setIsScoreModalOpen] = useState<boolean>(false);
  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState<boolean>(false);
  const [isTdsModalOpen, setIsTdsModalOpen] = useState<boolean>(false);

  // Freelancer specific data
  const myContracts = contracts.filter(c => currentUser && c.freelancerId === currentUser.id);
  const myProposals = proposals.filter(p => currentUser && p.freelancerId === currentUser.id);
  const myDirectTasks = projects.filter(p => 
    p.workType === 'direct_task' && (currentUser && (p.assignedFreelancerId === currentUser.id || p.directSubmission?.freelancerId === currentUser.id))
  );
  const myFreelancerProfile = freelancers.find(f => currentUser && (f.userId === currentUser.id || f.id === currentUser.id)) || {
    id: currentUser?.id || '',
    userId: currentUser?.id || '',
    name: currentUser?.name || 'Freelancer',
    avatar: currentUser?.avatar || '',
    title: currentUser?.title || 'Freelancer',
    bio: currentUser?.bio || '',
    city: currentUser?.city || currentUser?.location?.split(',')[0]?.trim() || 'India',
    state: currentUser?.state || '',
    languages: ['English'],
    hourlyRateINR: currentUser?.hourlyRateINR || 0,
    category: 'General',
    subcategory: 'General',
    skills: currentUser?.skills || [],
    experienceLevel: 'Intermediate' as const,
    kaamScore: {
      overall: 0,
      identityVerified: 0,
      projectCompletion: 0,
      onTimeDelivery: 0,
      clientSatisfaction: 0,
      responsiveness: 0,
      skillDemonstration: 0,
      totalCompletedProjects: 0,
      repeatClientPercentage: 0,
      onTimeDeliveryPercentage: 0,
      avgResponseTimeHours: 0,
      isNewcomerBoost: false,
      verifiedBadges: []
    },
    packages: [],
    portfolio: [],
    availability: 'Available Now' as const,
    totalEarningsPaise: 0,
    kycVerified: currentUser?.kycStatus === 'verified',
    memberSince: currentUser?.memberSince || 'Just now'
  };
  const myRatingSummary = getFreelancerRatingSummary(myFreelancerProfile, reviews);

  // Financial calculations
  const totalEarnedINR = (myFreelancerProfile.totalEarningsPaise / 100);
  const securedInVaultINR = myContracts.reduce((acc, c) => acc + (c.vaultAmountPaise / 100), 0);
  // Real balance: earnings minus withdrawals that are pending or approved
  const availableBalanceINR = Math.floor(getAvailableWithdrawalBalancePaise(currentUser?.id) / 100);
  const pendingWithdrawalINR = Math.floor(
    withdrawalRequests.filter(r => currentUser && r.userId === currentUser.id && r.status === 'pending').reduce((a, r) => a + r.amountPaise, 0) / 100
  );

  if (!currentUser || currentUser.role !== 'freelancer') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 mx-auto shadow-xs">
          <Briefcase className="w-8 h-8" />
        </div>
        <div>
          <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider bg-indigo-100/70 px-2.5 py-1 rounded">
            Freelancer Workspace
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-3">Sign In to View Work & Track Earnings</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            Access your active milestone contracts, claim and submit direct work deliverables, review your 5-star client ratings, and initiate instant UPI payouts.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('freelancer', 'login')}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-xs flex items-center justify-center gap-2"
          >
            <Briefcase className="w-4 h-4" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('freelancer', 'signup')}
            className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
          >
            Create Freelancer Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Profile Bar */}
      <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div 
            onClick={() => navigate('profile-account')}
            className="relative cursor-pointer group"
            title="Click to open Account & Profile Console"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-14 h-14 rounded-lg object-cover border border-slate-200 group-hover:ring-2 group-hover:ring-indigo-500 transition-all"
            />
            <span className="absolute -bottom-1 -right-1 bg-indigo-600 text-white p-1 rounded shadow-xs group-hover:scale-110 transition-transform">
              <Edit3 className="w-2.5 h-2.5" />
            </span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900">{currentUser.name}</h1>
              <button
                type="button"
                onClick={() => setActiveTab('kyc_documents')}
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md flex items-center gap-1 transition-all cursor-pointer border ${
                  currentUser.kycStatus === 'verified'
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                    : currentUser.kycStatus === 'failed'
                    ? 'text-rose-800 bg-rose-50 border-rose-200 hover:bg-rose-100'
                    : currentUser.kycStatus === 'pending'
                    ? 'text-amber-800 bg-amber-50 border-amber-200 hover:bg-amber-100'
                    : 'text-orange-800 bg-orange-50 border-orange-200 hover:bg-orange-100'
                }`}
                title="Click to view and manage your KYC & statutory documents"
              >
                {currentUser.kycStatus === 'verified' && <ShieldCheck className="w-3 h-3 text-emerald-600" />}
                {currentUser.kycStatus === 'failed' && <ShieldAlert className="w-3 h-3 text-rose-600" />}
                {currentUser.kycStatus === 'pending' && <Clock className="w-3 h-3 text-amber-600" />}
                {currentUser.kycStatus === 'incomplete' && <AlertCircle className="w-3 h-3 text-orange-600" />}
                <span className="capitalize">KYC: {currentUser.kycStatus || 'pending'}</span>
              </button>

              {currentUser.kycStatus === 'verified' && !currentUser.bankVerified && (
                <button
                  type="button"
                  onClick={openBankVerificationModal}
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 transition-all cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white"
                  title="KYC completed! Choose UPI or Bank Account and verify with a ₹1 transaction"
                >
                  <Landmark className="w-3 h-3" />
                  <span>Verify Bank / UPI (₹1)</span>
                </button>
              )}

              {currentUser.kycStatus === 'verified' && currentUser.bankVerified && (
                <button
                  type="button"
                  onClick={openBankVerificationModal}
                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md flex items-center gap-1 transition-all cursor-pointer border text-emerald-800 bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
                  title="Bank / UPI account verified via ₹1 transaction"
                >
                  <Landmark className="w-3 h-3 text-emerald-600" />
                  <span>Bank / UPI Verified ✓</span>
                </button>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-0.5">{currentUser.title} · {currentUser.location}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('profile-account')}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
            title="Open full Account & Profile Console to manage personal, skills, PAN, bank and security settings"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Account &amp; Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setIsScoreModalOpen(true)}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-mono tabular-nums font-bold">{myRatingSummary.rating.toFixed(1)}</span>
            <span className="text-slate-500 font-normal">({myRatingSummary.reviewCount} reviews)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('contracts')}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
            title="View my agreed deals and contracts"
          >
            <Briefcase className="w-3.5 h-3.5 text-slate-600" />
            <span>My Deals</span>
          </button>

          <button
            type="button"
            onClick={() => setIsWithdrawalModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            title="Withdraw your released funds directly to your verified bank account or UPI"
          >
            <ArrowDownRight className="w-4 h-4 text-emerald-200" />
            <span>Withdraw Money</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Available for Payout</span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            ₹{availableBalanceINR.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block">
            {pendingWithdrawalINR > 0 ? `₹${pendingWithdrawalINR.toLocaleString('en-IN')} withdrawal pending admin approval` : 'Withdraw with admin approval'}
          </span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Locked in Project Vault</span>
          <div className="text-2xl font-mono font-bold text-indigo-700 tabular-nums">
            ₹{securedInVaultINR.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-500 block">Secured in client vault</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Active Contracts</span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            {myContracts.length}
          </div>
          <span className="text-[11px] text-slate-500 block">In progress</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Active Proposals</span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            {myProposals.length}
          </div>
          <span className="text-[11px] text-slate-500 block">Submitted bids</span>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'overview' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Overview & Recommendations
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('contracts')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'contracts' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Active Contracts ({myContracts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('delivery_tracker')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
            activeTab === 'delivery_tracker' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-emerald-300" />
          <span>Track Assigned Work</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-400 text-slate-950">
            Live
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('direct_work')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
            activeTab === 'direct_work' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-indigo-500" />
          <span>Direct Work ({myDirectTasks.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('proposals')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'proposals' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          My Proposals & SmartBids ({myProposals.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('earnings')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'earnings' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Earnings & TDS Ledger
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('kyc_documents')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
            activeTab === 'kyc_documents' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>KYC & Statutory Documents</span>
          {currentUser.kycStatus !== 'verified' && (
            <span className={`w-2 h-2 rounded-full ${
              currentUser.kycStatus === 'failed' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'
            }`} />
          )}
        </button>
      </div>

      {/* TAB CONTENT */}

      {/* 1. Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Non-verified KYC Notification Banner */}
          {currentUser.kycStatus !== 'verified' && (
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs ${
              currentUser.kycStatus === 'failed'
                ? 'bg-rose-50/80 border-rose-300 text-rose-900'
                : currentUser.kycStatus === 'pending'
                ? 'bg-amber-50/80 border-amber-300 text-amber-900'
                : 'bg-orange-50/80 border-orange-300 text-orange-900'
            }`}>
              <div className="flex items-start gap-2.5">
                {currentUser.kycStatus === 'failed' ? (
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <strong className="font-bold block">
                    {currentUser.kycStatus === 'failed'
                      ? 'Action Required: Statutory Verification Failed'
                      : currentUser.kycStatus === 'pending'
                      ? 'Statutory Verification Under Review (Avg ~1-2 Hours)'
                      : 'Statutory Documents Incomplete'}
                  </strong>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    {currentUser.kycRejectionReason || 'Complete your PAN, Aadhaar, and Bank payout mandate to unlock instant UPI withdrawals and verified freelancer status.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('kyc_documents')}
                className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors shrink-0 shadow-2xs"
              >
                Manage KYC Documents
              </button>
            </div>
          )}

          {/* Post-KYC Bank Verification Banner */}
          {currentUser.kycStatus === 'verified' && !currentUser.bankVerified && (
            <div className="p-4 rounded-xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-amber-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Landmark className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-bold text-slate-900">KYC Completed! Verify Your Bank via UPI or Account</strong>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                      ₹1 Verification
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Select either UPI ID or Bank Account &amp; IFSC and complete a refundable ₹1.00 verification transaction to enable instant payouts.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={openBankVerificationModal}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shrink-0 shadow-xs flex items-center gap-1.5"
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Verify Bank / UPI (₹1)</span>
              </button>
            </div>
          )}
          {/* Active Contract Alert Card */}
          {myContracts.length > 0 && (
            <div className="p-6 bg-white rounded-xl border border-indigo-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                  <h3 className="text-sm font-bold text-slate-900">Current Milestone in Progress</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedContractForTracker(myContracts[0]);
                    setIsTrackerModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors flex items-center gap-1.5 shadow-2xs"
                  title="Track real-time work delivery actions, problems, and milestones"
                >
                  <Activity className="w-3.5 h-3.5 text-slate-950" />
                  <span>Track Work ➜</span>
                </button>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm block">{myContracts[0].projectTitle}</span>
                  <span className="text-slate-500 mt-0.5 block">Client: {myContracts[0].clientCompany} ({myContracts[0].clientName})</span>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                      Milestone 2 Submitted · Under Client Approval
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono">
                  <span className="text-slate-500 text-[11px] block">Secured Deal Value</span>
                  <span className="text-lg font-bold text-slate-900 tabular-nums">
                    ₹{(myContracts[0].vaultAmountPaise / 100).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Recommended Projects Feed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recommended Projects for Your Skillset</h2>
              <button
                type="button"
                onClick={() => navigate('projects')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Browse All Projects
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.slice(0, 4).map((p) => (
                <div key={p.id} className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>{p.category}</span>
                      <span>{p.createdAt}</span>
                    </div>
                    <h3 
                      onClick={() => navigate('project-detail', { id: p.id })}
                      className="text-sm font-bold text-slate-900 hover:text-indigo-600 cursor-pointer transition-colors"
                    >
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">{p.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-slate-900">
                      ₹{p.budgetMinINR.toLocaleString('en-IN')} - ₹{p.budgetMaxINR.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('project-detail', { id: p.id })}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      View & Bid →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Active Contracts */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Active Milestone Contracts</h2>
          </div>

          <div className="space-y-4">
            {myContracts.map((c) => (
              <div key={c.id} className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-slate-400 font-mono">Contract #{c.id} · Started {c.startedAt}</span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{c.projectTitle}</h3>
                    <p className="text-xs text-slate-600 mt-1">Client: {c.clientCompany} ({c.clientName})</p>
                  </div>

                  <div className="text-left sm:text-right font-mono">
                    <span className="text-xs text-slate-500 block">Total Contract Value</span>
                    <span className="text-base font-bold text-slate-900 tabular-nums">
                      ₹{(c.totalAmountPaise / 100).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Assigned Project Work & Action Tracker Summary */}
                <div className="p-3.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-xl text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 border border-indigo-400/30">
                      <Activity className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] text-indigo-300 font-bold bg-indigo-500/20 px-1.5 py-0.5 rounded border border-indigo-400/30">
                          {c.projectWorkRef || `PRJ-${c.id.replace('cnt-', '')}92`}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-emerald-400 text-slate-950">
                          {c.deliveryStatus === 'delivered_credited' ? 'Completed & Settled' : c.deliveryStatus === 'shipped_review' ? 'Under Review' : 'Active Sprint'}
                        </span>
                        {(c.activeBlockerCount || 0) > 0 && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-amber-400 text-slate-950 animate-pulse flex items-center gap-1">
                            <Bug className="w-2.5 h-2.5" />
                            <span>{c.activeBlockerCount} Blocker</span>
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-white block mt-0.5">
                        {c.deliveryStatus === 'delivered_credited' 
                          ? 'Work Completed & Payout Credited via IMPS' 
                          : c.deliveryStatus === 'shipped_review'
                          ? 'Deliverables Submitted · Awaiting Client Sign-off'
                          : `Sprint Progress: ${c.workProgressPercent || 85}% complete · Handover in ${c.deliveryDaysRemaining || 5} days`}
                      </span>
                      {c.currentWorkFocus && (
                        <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1 italic">
                          Focus: {c.currentWorkFocus}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedContractForTracker(c);
                        setIsTrackerModalOpen(true);
                      }}
                      className="px-4 py-2 font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-all flex items-center gap-1.5 shrink-0 shadow-xs text-xs"
                      title="Log actions, report problems, and update work progress"
                    >
                      <Activity className="w-3.5 h-3.5 text-slate-900" />
                      <span>Track Work ➜</span>
                    </button>
                  </div>
                </div>

                {/* Milestones list */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Contract Milestones
                  </span>
                  {c.milestones.map((m, idx) => (
                    <div key={m.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">0{idx + 1}. {m.title}</span>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Status: <span className="font-semibold text-slate-700 capitalize">{m.status.replace('_', ' ')}</span>
                          {m.deliverableUrl && ` · Deliverable: ${m.deliverableUrl}`}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-slate-800 tabular-nums">
                          ₹{(m.amountPaise / 100).toLocaleString('en-IN')}
                        </span>
                        {m.status === 'approved_released' ? (
                          <button
                            type="button"
                            onClick={() => setIsWithdrawalModalOpen(true)}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded transition-colors flex items-center gap-1 shadow-2xs"
                            title="Withdraw released funds to bank or UPI"
                          >
                            <ArrowDownRight className="w-3 h-3 text-emerald-200" />
                            <span>Withdraw</span>
                          </button>
                        ) : m.status === 'funded_in_vault' ? (
                          <span className="px-2 py-0.5 text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded">
                            Secured in Vault
                          </span>
                        ) : m.status === 'submitted' ? (
                          <span className="px-2 py-0.5 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded">
                            Under Review
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 rounded">
                            Deal Agreed
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Work Delivery Tracker (Amazon / Flipkart Style) */}
      {activeTab === 'delivery_tracker' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-indigo-600" />
                <span>Live Work Delivery Tracker</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track assigned work, sprint milestones, delivery ETA, and payout clearance from kickoff to bank settlement.
              </p>
            </div>
          </div>

          {myContracts.length > 0 ? (
            <div className="space-y-6">
              {myContracts.map((c) => (
                <WorkDeliveryTracker
                  key={c.id}
                  contract={c}
                  onNavigateToTransactions={() => setActiveTab('earnings')}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 bg-white rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
              No active contracts found for delivery tracking.
            </div>
          )}
        </div>
      )}

      {/* 2.5 Direct Work Submissions */}
      {activeTab === 'direct_work' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Direct Work & Deliverables</h2>
              <p className="text-xs text-slate-500 mt-0.5">Tasks claimed or submitted without proposal bidding. Payout releases automatically upon client approval.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-indigo-600" />
              <span>Browse Direct Work</span>
            </button>
          </div>

          {myDirectTasks.length === 0 ? (
            <div className="p-8 bg-white rounded-xl border border-dashed border-slate-300 text-center space-y-3">
              <Zap className="w-8 h-8 text-indigo-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No Direct Work Claimed Yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Explore instant direct tasks with guaranteed fixed vault payouts. Complete the required deliverables and submit immediately without waiting for proposal rounds.
              </p>
              <button
                type="button"
                onClick={() => navigate('projects')}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-xs"
              >
                Find Direct Work
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myDirectTasks.map((task) => {
                const sub = task.directSubmission;
                const statusColor = 
                  sub?.status === 'approved' || task.status === 'completed'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : sub?.status === 'revision_requested'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : sub?.status === 'submitted'
                    ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200';

                return (
                  <div key={task.id} className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded flex items-center gap-1">
                            <Zap className="w-3 h-3 text-indigo-600" />
                            Direct Work (No Bidding)
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 text-[11px]">{task.clientCompany || task.clientName}</span>
                        </div>
                        <h3 
                          onClick={() => navigate('project-detail', { id: task.id })}
                          className="text-sm font-bold text-slate-900 hover:text-indigo-600 cursor-pointer"
                        >
                          {task.title}
                        </h3>
                        <p className="text-slate-600 line-clamp-2 mt-1">{task.description}</p>
                      </div>

                      <div className="text-left sm:text-right font-mono shrink-0">
                        <span className="text-slate-500 text-[11px] block">Guaranteed Payout</span>
                        <span className="text-base font-bold text-slate-900 tabular-nums">
                          ₹{(task.fixedPriceINR || task.budgetMaxINR).toLocaleString('en-IN')}
                        </span>
                        <span className={`text-[10px] font-sans font-semibold border px-2 py-0.5 rounded block mt-1 ${statusColor}`}>
                          {sub?.status === 'submitted' && 'Under Client Review'}
                          {sub?.status === 'revision_requested' && '⚠️ Revision Requested'}
                          {(sub?.status === 'approved' || task.status === 'completed') && '✅ Approved & Paid'}
                          {!sub && 'Task In Progress'}
                        </span>
                      </div>
                    </div>

                    {sub && (
                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] space-y-1">
                        <div className="flex items-center justify-between text-slate-700">
                          <span className="font-semibold">Submitted Deliverables ({sub.submittedAt}):</span>
                          <span className="font-mono text-indigo-700">{sub.deliverableUrl}</span>
                        </div>
                        {sub.notes && (
                          <p className="text-slate-600 italic">"{sub.notes}"</p>
                        )}
                        {sub.status === 'revision_requested' && sub.revisionNotes && (
                          <div className="p-2 bg-amber-50 border border-amber-200 rounded text-amber-900 font-medium mt-1">
                            Client feedback: {sub.revisionNotes}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-[11px] text-slate-500">
                        {task.deliverableRequirements?.length || 0} deliverable items specified
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('project-detail', { id: task.id })}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <span>{sub?.status === 'revision_requested' ? 'Submit Revisions' : sub ? 'View Deliverables' : 'Submit Work'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Proposals */}
      {activeTab === 'proposals' && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">Submitted Proposals & SmartBid Bids</h2>

          <div className="space-y-3">
            {myProposals.map((prop) => (
              <div key={prop.id} className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-slate-400 font-mono">Submitted {prop.submittedAt}</span>
                    <h3 
                      onClick={() => navigate('project-detail', { id: prop.projectId })}
                      className="text-sm font-bold text-slate-900 hover:text-indigo-600 cursor-pointer mt-0.5"
                    >
                      Project #{prop.projectId}
                    </h3>
                  </div>

                  <div className="text-right font-mono">
                    <span className="text-slate-500 text-[11px] block">Your Proposed Bid</span>
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      ₹{prop.proposedAmountINR.toLocaleString('en-IN')}
                    </span>
                    <span className={`text-[10px] font-sans font-semibold uppercase px-2 py-0.5 rounded block mt-0.5 ${
                      prop.status === 'accepted' ? 'bg-emerald-50 text-emerald-800' : prop.status === 'shortlisted' ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {prop.status}
                    </span>
                  </div>
                </div>

                <p className="text-slate-600 leading-relaxed line-clamp-2">
                  "{prop.coverLetter}"
                </p>

                {prop.alternativeApproach && (
                  <div className="p-2.5 bg-slate-50 rounded border border-slate-200 text-slate-700 text-[11px]">
                    <span className="font-semibold text-slate-900">Your Alternative Approach Note: </span>
                    {prop.alternativeApproach}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Earnings & Ledger: Freelancer Credit / Debit / Fee Tracking */}
      {activeTab === 'earnings' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 uppercase px-2 py-0.5 rounded-full">
                  Freelancer Financial Ledger
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900">Credit, Debit & Statutory TDS Records</h2>
              <p className="text-xs text-slate-500 mt-0.5">Dual-entry transaction log tracking bank payout credits, 5% platform fees, and Section 194-O TDS.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsWithdrawalModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                title="Withdraw released funds to bank account or UPI"
              >
                <ArrowDownRight className="w-3.5 h-3.5 text-emerald-200" />
                <span>Withdraw to Bank / UPI</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('contracts')}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
              >
                <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                <span>My Deals</span>
              </button>
              <button
                type="button"
                onClick={() => setIsTdsModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Form 16A TDS</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 text-[11px] block">Total Bank Payouts Credited</span>
              <span className="text-lg font-mono font-bold text-emerald-700 block tabular-nums">
                ₹{(transactions.filter(t => t.type === 'freelancer_payout').reduce((acc, t) => acc + (t.netCreditPaise || t.amountPaise), 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-emerald-700 font-medium block">Credited to Bank Account</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 text-[11px] block">Gross Milestones Released</span>
              <span className="text-lg font-mono font-bold text-slate-900 block tabular-nums">
                ₹{(transactions.filter(t => t.type === 'milestone_release').reduce((acc, t) => acc + t.amountPaise, 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-500 block">From Client Protected Vault</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 text-[11px] block">Platform Service Fees (5%)</span>
              <span className="text-lg font-mono font-bold text-slate-700 block tabular-nums">
                ₹{(transactions.filter(t => t.type === 'platform_fee').reduce((acc, t) => acc + t.amountPaise, 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-500 block">Includes 18% GST</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-amber-200 bg-amber-50/20 space-y-1">
              <span className="text-amber-800 text-[11px] block">Section 194-O TDS (1%)</span>
              <span className="text-lg font-mono font-bold text-amber-900 block tabular-nums">
                ₹{(transactions.filter(t => t.type === 'tds_deduction').reduce((acc, t) => acc + t.amountPaise, 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-amber-800 block">Deposited to ITD / Form 16A</span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th className="py-3 px-4">Transaction / Description</th>
                  <th className="py-3 px-4">Movement</th>
                  <th className="py-3 px-4">Gateway Reference / UTR</th>
                  <th className="py-3 px-4">Amount (INR)</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const isPayout = tx.type === 'freelancer_payout';
                  const isRelease = tx.type === 'milestone_release';
                  const isFee = tx.type === 'platform_fee';
                  const isTds = tx.type === 'tds_deduction';
                  const isDeposit = tx.type === 'milestone_fund';

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-900 block">{tx.description}</span>
                        {tx.contractTitle && (
                          <span className="text-[10px] text-slate-400 block">{tx.contractTitle}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isPayout ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                            <ArrowDownLeft className="w-3 h-3 text-emerald-600" />
                            <span>CREDIT (Payout)</span>
                          </span>
                        ) : isRelease ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>CREDIT (Released)</span>
                          </span>
                        ) : isFee ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 inline-flex items-center gap-1">
                            <Percent className="w-3 h-3 text-slate-500" />
                            <span>DEBIT (5% Fee)</span>
                          </span>
                        ) : isTds ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            <span>DEBIT (1% TDS)</span>
                          </span>
                        ) : isDeposit ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            <span>Client Vault Fund</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                            <span>{tx.type}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {tx.utrNumber ? (
                          <div>
                            <span className="text-emerald-700 font-bold block">UTR: {tx.utrNumber}</span>
                            <span className="text-[10px] text-slate-400">IMPS Bank Credit</span>
                          </div>
                        ) : (
                          <span>{tx.referenceId}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold tabular-nums">
                        {isPayout ? (
                          <span className="text-emerald-700">+₹{((tx.netCreditPaise || tx.amountPaise) / 100).toLocaleString('en-IN')}</span>
                        ) : isRelease ? (
                          <span className="text-emerald-700">+₹{(tx.amountPaise / 100).toLocaleString('en-IN')}</span>
                        ) : isFee ? (
                          <span className="text-slate-600">-₹{(tx.amountPaise / 100).toLocaleString('en-IN')}</span>
                        ) : isTds ? (
                          <span className="text-amber-800">-₹{(tx.amountPaise / 100).toLocaleString('en-IN')}</span>
                        ) : (
                          <span className="text-slate-800">₹{(tx.amountPaise / 100).toLocaleString('en-IN')}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px] whitespace-nowrap">
                        {tx.timestamp}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. KYC & Statutory Documents Management */}
      {activeTab === 'kyc_documents' && (
        <KycDocumentManager />
      )}



      {/* 5-Star Ratings & Reviews Modal */}
      {isScoreModalOpen && (
        <KaamScoreModal
          score={myFreelancerProfile.kaamScore}
          freelancerName={currentUser.name}
          freelancerId={myFreelancerProfile.id}
          isOpen={isScoreModalOpen}
          onClose={() => setIsScoreModalOpen(false)}
        />
      )}

      {/* Withdrawal Modal */}
      {isWithdrawalModalOpen && (
        <div className="fixed inset-0 z-[90] bg-slate-900/60 overflow-y-auto p-4">
          <div className="max-w-3xl mx-auto my-6 bg-slate-50 rounded-2xl p-5 relative">
            <button
              type="button"
              onClick={() => setIsWithdrawalModalOpen(false)}
              className="absolute top-3 right-3 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg"
            >
              Close ✕
            </button>
            <WithdrawalPanel />
          </div>
        </div>
      )}

      {/* Form 16A TDS Certificate Modal */}
      {isTdsModalOpen && (
        <Form16ATdsModal
          isOpen={isTdsModalOpen}
          onClose={() => setIsTdsModalOpen(false)}
          freelancerName={currentUser.name}
          panNumber={currentUser.panNumber || 'ABCPS1234F'}
        />
      )}

      {/* Work Delivery Tracker Modal */}
      {isTrackerModalOpen && selectedContractForTracker && (
        <WorkDeliveryTrackerModal
          isOpen={isTrackerModalOpen}
          onClose={() => setIsTrackerModalOpen(false)}
          initialContractId={selectedContractForTracker.id}
          navigate={navigate}
        />
      )}

      {/* Floating Mini Alert Card: Verify Your Bank (crisp single-color rectangular card, colored button only) */}
      {currentUser.kycStatus === 'verified' && !currentUser.bankVerified && (
        <div className="fixed bottom-6 right-6 z-40 animate-in slide-in-from-bottom-4 fade-in duration-300">
          <div className="w-72 bg-white border border-slate-200 rounded-lg shadow-xl p-3.5 space-y-3">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                <Landmark className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  Verify Bank or UPI Account
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  KYC approved. Complete a refundable ₹1 check to enable instant payouts.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openBankVerificationModal}
              className="w-full py-2 px-3 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Verify with ₹1 Now</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};