import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProjectVaultModal } from '../components/ProjectVaultModal';
import { ProjectScopeBuilderModal } from '../components/ProjectScopeBuilderModal';
import { CATEGORIES } from '../data/mockData';
import { scoreToStars } from '../lib/ratings';
import { 
  Plus, 
  Lock, 
  CheckCircle2,
  Star, 
  RotateCcw, 
  Scale, 
  TrendingDown, 
  ShieldCheck, 
  ExternalLink,
  SlidersHorizontal,
  ArrowRight,
  Eye,
  MessageSquare,
  FileText,
  Zap,
  Package,
  AlertCircle,
  Building,
  UserCheck,
  ShieldAlert,
  Clock, 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Landmark, 
  Percent,
  Truck,
  Sparkles,
  Activity,
  Bug,
  Edit3,
  User
} from 'lucide-react';

import { KycDocumentManager } from '../components/KycDocumentManager';
import { WorkDeliveryTracker } from '../components/WorkDeliveryTracker';
import { WorkDeliveryTrackerModal } from '../components/WorkDeliveryTrackerModal';

interface ClientDashboardViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
  initialTab?: string;
}

export const ClientDashboardView: React.FC<ClientDashboardViewProps> = ({ navigate, initialTab }) => {
  const { 
    currentUser, 
    projects, 
    contracts, 
    proposals, 
    transactions,
    addProject, 
    acceptProposalAndCreateContract,
    shortlistProposal,
    login,
    openAuthModal,
    openBankVerificationModal
  } = useApp();

  const [activeTab, setActiveTab] = useState<'projects' | 'proposals' | 'contracts' | 'delivery_tracker' | 'post-project' | 'kyc_documents' | 'transactions'>(
    (initialTab as any) || 'projects'
  );

  React.useEffect(() => {
    if (initialTab && ['projects', 'proposals', 'contracts', 'delivery_tracker', 'post-project', 'kyc_documents', 'transactions'].includes(initialTab)) {
      setActiveTab(initialTab as any);
    }
  }, [initialTab]);
  const [selectedContractForVault, setSelectedContractForVault] = useState<any>(null);
  const [selectedContractForTracker, setSelectedContractForTracker] = useState<any>(null);
  const [isTrackerModalOpen, setIsTrackerModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  // New Project Form State
  const [workType, setWorkType] = useState<'direct_task' | 'bidding'>('direct_task');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [skillsText, setSkillsText] = useState('React, Tailwind CSS, TypeScript');
  const [fixedPriceINR, setFixedPriceINR] = useState(18000);
  const [deliverablesText, setDeliverablesText] = useState(
    'GitHub/GitLab repository with clean modular commits & README\nProduction build artifact (ZIP/TAR) tested on modern browsers\nClear verification notes and environment configuration guide'
  );
  const [budgetMin, setBudgetMin] = useState(35000);
  const [budgetMax, setBudgetMax] = useState(60000);
  const [deadlineDays, setDeadlineDays] = useState(7);
  const [experienceLevel, setExperienceLevel] = useState<'Entry' | 'Intermediate' | 'Expert'>('Intermediate');
  const [biddingMode, setBiddingMode] = useState<'standard' | 'auction'>('standard');
  const [milestonesList, setMilestonesList] = useState([
    { id: 'm-1', title: 'Architecture & Foundation', description: 'Core models & environment', suggestedPercent: 35 },
    { id: 'm-2', title: 'Feature Development & API Handshake', description: 'Full functionality & flows', suggestedPercent: 40 },
    { id: 'm-3', title: 'QA Verification & Release Deployment', description: 'Staging smoke tests & documentation', suggestedPercent: 25 }
  ]);
  const [projectCreatedToast, setProjectCreatedToast] = useState(false);

  // Client's projects
  const myProjects = projects.filter(p => currentUser && p.clientId === currentUser.id);
  const myContracts = contracts.filter(c => currentUser && c.clientId === currentUser.id);
  
  // Proposals across client's projects
  const incomingProposals = proposals.filter(p => 
    myProjects.some(mp => mp.id === p.projectId)
  );

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const skills = skillsText.split(',').map(s => s.trim()).filter(Boolean);
    const deliverableRequirements = deliverablesText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    addProject({
      title,
      description,
      category,
      subcategory: 'Custom Services',
      skills,
      workType,
      budgetType: 'fixed',
      budgetMinINR: workType === 'direct_task' ? Number(fixedPriceINR) : Number(budgetMin),
      budgetMaxINR: workType === 'direct_task' ? Number(fixedPriceINR) : Number(budgetMax),
      fixedPriceINR: workType === 'direct_task' ? Number(fixedPriceINR) : undefined,
      deliverableRequirements: workType === 'direct_task' ? deliverableRequirements : undefined,
      deadlineDays: Number(deadlineDays),
      experienceLevel,
      clientId: currentUser?.id || '',
      clientName: currentUser?.name || 'Client',
      clientCompany: currentUser?.companyName || 'Organization',
      clientLocation: currentUser?.location || 'India',
      clientVerified: currentUser?.kycStatus === 'verified',
      clientRating: 0,
      clientSpendINR: 0,
      status: 'open',
      biddingMode: workType === 'direct_task' ? 'standard' : biddingMode,
      milestoneRequirements: workType === 'direct_task' ? undefined : milestonesList,
      auctionSettings: (workType === 'bidding' && biddingMode === 'auction') ? {
        closingTime: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
        isConfidential: false,
        floorPriceINR: Math.round(budgetMin * 0.8),
        ceilingPriceINR: budgetMax,
        minDecrementINR: 1500,
        activeBidsCount: 0,
        lowestCurrentBidINR: budgetMax
      } : undefined
    });

    setProjectCreatedToast(true);
    setTimeout(() => {
      setProjectCreatedToast(false);
      setActiveTab('projects');
    }, 1500);
  };

  const applyAiGeneratedProject = (data: any) => {
    setTitle(data.title);
    setDescription(data.description);
    setCategory(data.category);
    setSkillsText(data.skills.join(', '));
    setBudgetMin(data.budgetMinINR);
    setBudgetMax(data.budgetMaxINR);
    setDeadlineDays(data.deadlineDays);
    setMilestonesList(data.milestones.map((m: any, idx: number) => ({
      id: `m-ai-${idx + 1}`,
      title: m.title,
      description: m.description,
      suggestedPercent: m.suggestedPercent
    })));
  };

  if (!currentUser || currentUser.role !== 'client') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 mx-auto shadow-xs">
          <Building className="w-8 h-8" />
        </div>
        <div>
          <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider bg-indigo-100/70 px-2.5 py-1 rounded">
            Client Workspace
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-3">Sign In to Post Work & Manage Deals</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            Manage your direct tasks, review submitted deliverables, approve milestones, and communicate with verified talent.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('client', 'login')}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-xs flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('client', 'signup')}
            className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
          >
            Create Client Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Client Overview Card */}
      <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div 
            onClick={() => navigate('profile-account')}
            className="relative cursor-pointer group"
            title="Click to open Account & Corporate Profile Console"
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
                title="Click to manage GSTIN and business verification documents"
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
                  title="KYC completed! Choose UPI or Corporate Bank Account and verify with a ₹1 transaction"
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
                  title="Corporate bank / UPI account verified via ₹1 transaction"
                >
                  <Landmark className="w-3 h-3 text-emerald-600" />
                  <span>Bank / UPI Verified ✓</span>
                </button>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              {currentUser.companyName || currentUser.title || 'Client Account'} · {currentUser.location || 'India'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('profile-account')}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
            title="Open full Account & Corporate Profile Console"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Account &amp; Profile</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('payment-gateway', { tab: 'deposit' })}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            title="Deposit funds via RBI-regulated Nodal Payment Gateway"
          >
            <CreditCard className="w-4 h-4 text-indigo-600" />
            <span>Payments</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('post-project')}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Post a New Project</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Active Deals</span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            {myContracts.length}
          </div>
          <span className="text-[11px] text-slate-500 block">Milestones in progress</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Secured in Project Vault</span>
          <div className="text-2xl font-mono font-bold text-indigo-700 tabular-nums">
            ₹{(myContracts.reduce((acc, c) => acc + (c.vaultAmountPaise / 100), 0)).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-500 block">Payment Protected in Vault</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Proposals Received</span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            {incomingProposals.length}
          </div>
          <span className="text-[11px] text-slate-500 block">Across open listings</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Spent (INR)</span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            ₹4,20,000
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block">100% on-time delivery</span>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('projects')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'projects' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          My Posted Projects ({myProjects.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('proposals')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'proposals' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Incoming Proposals & SmartBids ({incomingProposals.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('contracts')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'contracts' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Active Deals & Contracts ({myContracts.length})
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
          onClick={() => setActiveTab('post-project')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors ${
            activeTab === 'post-project' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Post a New Project
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('kyc_documents')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
            activeTab === 'kyc_documents' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>KYC & Business Documents</span>
          {currentUser.kycStatus !== 'verified' && (
            <span className={`w-2 h-2 rounded-full ${
              currentUser.kycStatus === 'failed' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'
            }`} />
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('transactions')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
            activeTab === 'transactions' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Transaction Log History</span>
        </button>
      </div>

      {/* TAB 1: My Projects */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          {/* Non-verified KYC Notification Banner for Clients */}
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
                      ? 'Action Required: Corporate Verification Check Failed'
                      : currentUser.kycStatus === 'pending'
                      ? 'Corporate GSTIN & Business KYC Under Review'
                      : 'Corporate Documents Incomplete'}
                  </strong>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    {currentUser.kycRejectionReason || 'Ensure your GSTIN and Signatory PAN are verified to claim input tax credit and unlock unlimited Project Vault deposits.'}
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

          {/* Post-KYC Corporate Bank Verification Banner */}
          {currentUser.kycStatus === 'verified' && !currentUser.bankVerified && (
            <div className="p-4 rounded-xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-amber-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Landmark className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-bold text-slate-900">KYC Completed! Verify Corporate Bank via UPI or Account</strong>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                      ₹1 Verification
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Select either UPI ID or Corporate Bank Account &amp; IFSC and complete a refundable ₹1.00 verification transaction for Project Vault deposits.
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
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Active Work & Project Listings</h2>
              <p className="text-xs text-slate-500 mt-0.5">Manage Direct Tasks, track submitted deliverables, or review incoming proposals.</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('post-project')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post New Work</span>
            </button>
          </div>

          <div className="space-y-4">
            {myProjects.map((p) => {
              const isDirectTask = p.workType === 'direct_task';
              const hasSubmission = isDirectTask && p.directSubmission;

              return (
                <div key={p.id} className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                        {isDirectTask ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                            <Zap className="w-3 h-3 text-indigo-600" />
                            Direct Work (No Bidding)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                            Proposal Bidding
                          </span>
                        )}
                        <span>·</span>
                        <span>{p.category}</span>
                        <span>·</span>
                        <span>Posted {p.createdAt}</span>
                        <span>·</span>
                        <span className="font-semibold capitalize text-emerald-700">{p.status.replace('_', ' ')}</span>
                      </div>

                      <h3 
                        onClick={() => navigate('project-detail', { id: p.id })}
                        className="text-base font-bold text-slate-900 hover:text-indigo-600 cursor-pointer"
                      >
                        {p.title}
                      </h3>

                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{p.description}</p>
                    </div>

                    <div className="text-left sm:text-right font-mono">
                      <span className="text-xs text-slate-500 block">
                        {isDirectTask ? 'Fixed Protected Payout' : 'Budget'}
                      </span>
                      <span className="text-base font-bold text-slate-900 tabular-nums">
                        {isDirectTask ? (
                          `₹${(p.fixedPriceINR || p.budgetMaxINR).toLocaleString('en-IN')}`
                        ) : (
                          `₹${p.budgetMinINR.toLocaleString('en-IN')} - ₹${p.budgetMaxINR.toLocaleString('en-IN')}`
                        )}
                      </span>
                      <span className="text-xs text-slate-500 block mt-1">
                        {isDirectTask ? (
                          hasSubmission ? '📦 1 Deliverable Submitted' : '0 submissions'
                        ) : (
                          `${p.proposalsCount} proposals received`
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Direct Task Deliverable Alert Box */}
                  {isDirectTask && hasSubmission && (
                    <div className={`p-3.5 rounded-lg border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      p.directSubmission?.status === 'submitted'
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : p.directSubmission?.status === 'revision_requested'
                        ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                        : 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
                    }`}>
                      <div className="flex items-start gap-2.5">
                        <Package className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            <span>
                              {p.directSubmission?.status === 'submitted' && '📦 Deliverables Submitted for Review'}
                              {p.directSubmission?.status === 'revision_requested' && '⚠️ Revision Requested from Freelancer'}
                              {p.directSubmission?.status === 'approved' && '✅ Deliverable Approved & Payout Released'}
                            </span>
                            <span className="text-[11px] font-normal text-slate-600">
                              by {p.directSubmission?.freelancerName} ({p.directSubmission?.submittedAt})
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                            Link: <span className="font-mono text-indigo-700">{p.directSubmission?.deliverableUrl}</span> · Archive: <span className="font-mono text-slate-700">{p.directSubmission?.archiveFileName}</span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate('project-detail', { id: p.id })}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shadow-xs"
                      >
                        {p.directSubmission?.status === 'submitted' ? 'Review Submission Details →' : 'View Submission Details →'}
                      </button>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      {isDirectTask ? (
                        <span className="text-[11px] text-slate-500">
                          {p.status === 'open' && 'Open for instant deliverable submission'}
                          {p.status === 'in_progress' && `Assigned to ${p.assignedFreelancerName || 'Freelancer'}`}
                          {p.status === 'completed' && 'Work completed & signed off'}
                        </span>
                      ) : (
                        p.biddingMode === 'auction' && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                            SmartBid Reverse Auction Active
                          </span>
                        )
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {!isDirectTask && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('proposals')}
                          className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                        >
                          Compare Bids ({p.proposalsCount})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate('project-detail', { id: p.id })}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                      >
                        {isDirectTask ? 'Open Task Details' : 'View Live Listing'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Proposals Side-by-Side Comparison Matrix */}
      {activeTab === 'proposals' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Compare Candidate Proposals & SmartBids</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Side-by-side evaluation of 5-star client reviews, timeline, milestones, and proposed INR pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {incomingProposals.map((prop) => (
              <div 
                key={prop.id} 
                className={`p-6 bg-white rounded-xl border shadow-xs space-y-4 ${
                  prop.status === 'shortlisted' ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={prop.freelancerAvatar} 
                      alt={prop.freelancerName} 
                      className="w-12 h-12 rounded-full object-cover border border-slate-200" 
                    />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{prop.freelancerName}</h3>
                      <p className="text-xs text-slate-500">{prop.freelancerTitle}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{scoreToStars(prop.kaamScore).toFixed(1)} / 5.0</span>
                    </div>
                    <div className="text-base font-mono font-bold text-slate-900 mt-1 tabular-nums">
                      ₹{prop.proposedAmountINR.toLocaleString('en-IN')}
                    </div>
                    <span className="text-[10px] text-slate-500 block">{prop.deliveryTimelineDays} days delivery</span>
                  </div>
                </div>

                {/* Cover letter */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs text-slate-700 leading-relaxed">
                  <p className="line-clamp-3 italic">"{prop.coverLetter}"</p>
                </div>

                {/* Alternative Approach */}
                {prop.alternativeApproach && (
                  <div className="p-3 bg-indigo-50/60 rounded-lg border border-indigo-100 text-xs text-indigo-950">
                    <span className="font-semibold block mb-0.5">Suggested Alternative Approach:</span>
                    <p className="text-[11px] text-slate-700">{prop.alternativeApproach}</p>
                  </div>
                )}

                {/* Proposed Milestones */}
                <div className="space-y-1.5 text-xs">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                    Proposed Milestones ({prop.milestones.length})
                  </span>
                  {prop.milestones.map((m, idx) => (
                    <div key={idx} className="p-2 bg-slate-50 rounded border border-slate-200 flex justify-between items-center text-[11px]">
                      <span>0{idx + 1}. {m.title}</span>
                      <span className="font-mono font-bold text-slate-900">₹{m.amountINR.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => shortlistProposal(prop.id)}
                    className="px-3 py-1.5 font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                  >
                    {prop.status === 'shortlisted' ? 'Shortlisted ★' : 'Shortlist'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('messages')}
                      className="px-3 py-1.5 font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                    >
                      Message
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const newContract = acceptProposalAndCreateContract(prop.id);
                        setSelectedContractForVault(newContract);
                      }}
                      className="px-4 py-1.5 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-xs"
                    >
                      Accept & Create Contract
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Active Deals & Contracts */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Active Deals & Contracts</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review milestone deliverables, track payment deposits, and authorize milestone sign-offs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('payment-gateway', { tab: 'deposit' })}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1.5 shadow-xs shrink-0"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Payments & Deals</span>
            </button>
          </div>

          <div className="space-y-4">
            {myContracts.map((c) => (
              <div key={c.id} className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-slate-400 font-mono">Contract #{c.id}</span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{c.projectTitle}</h3>
                    <p className="text-xs text-slate-600 mt-1">Freelancer: {c.freelancerName}</p>
                  </div>

                  <div className="text-left sm:text-right font-mono">
                    <span className="text-xs text-slate-500 block">Funds in Protected Vault</span>
                    <span className="text-lg font-bold text-indigo-700 tabular-nums">
                      ₹{(c.vaultAmountPaise / 100).toLocaleString('en-IN')}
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
                          {c.deliveryStatus === 'delivered_credited' ? 'Completed & Settled' : c.deliveryStatus === 'shipped_review' ? 'Under Review' : 'In Sprint'}
                        </span>
                        {(c.activeBlockerCount || 0) > 0 && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-rose-500 text-white animate-pulse flex items-center gap-1">
                            <Bug className="w-2.5 h-2.5" />
                            <span>{c.activeBlockerCount} Blocker</span>
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-white block mt-0.5">
                        {c.deliveryStatus === 'delivered_credited' 
                          ? 'All Work Approved · Payout Disbursed to Freelancer' 
                          : c.deliveryStatus === 'shipped_review'
                          ? 'Deliverables Submitted · Awaiting Your Inspection'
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
                      title="Track actions performed, problems faced, and deliverables"
                    >
                      <Activity className="w-3.5 h-3.5 text-slate-900" />
                      <span>Track Work ➜</span>
                    </button>
                  </div>
                </div>

                {/* Milestones list */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Milestones
                  </span>
                  {c.milestones.map((m, idx) => (
                    <div key={m.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">0{idx + 1}. {m.title}</span>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Status: <span className="font-semibold text-slate-800 capitalize">{m.status.replace('_', ' ')}</span>
                          {m.deliverableUrl && ` · Link: ${m.deliverableUrl}`}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          ₹{(m.amountPaise / 100).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedContractForVault(c)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1 shadow-xs"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Inspect Vault</span>
                        </button>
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
                Track production sprints, milestone deliverables, delivery ETAs, and bank payout clearances.
              </p>
            </div>
          </div>

          {myContracts.length > 0 ? (
            <div className="space-y-6">
              {myContracts.map((c) => (
                <WorkDeliveryTracker
                  key={c.id}
                  contract={c}
                  onNavigateToTransactions={() => setActiveTab('transactions')}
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

      {/* TAB 4: Post a New Project Wizard */}
      {activeTab === 'post-project' && (
        <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Post Work on SCALIA</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose between instant Direct Work (no bidding) or competitive proposal bidding.
              </p>
            </div>

            {workType === 'bidding' && (
              <button
                type="button"
                onClick={() => setIsAiModalOpen(true)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-700" />
                <span>Scope & Milestone Builder</span>
              </button>
            )}
          </div>

          {projectCreatedToast && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{workType === 'direct_task' ? 'Direct Work posted successfully!' : 'Project published successfully!'} Redirecting to your active listings...</span>
            </div>
          )}

          {/* Model Selection Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Hiring & Engagement Model
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => setWorkType('direct_task')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  workType === 'direct_task'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Zap className="w-4 h-4 text-indigo-600" />
                    <span>⚡ Direct Work (No Bidding)</span>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded">
                    Recommended
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Post a normal task with fixed pay and deliverable criteria. Freelancers claim or directly submit completed work. Zero bidding wars.
                </p>
              </div>

              <div
                onClick={() => setWorkType('bidding')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  workType === 'bidding'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-slate-700" />
                    <span>💼 Proposal Bidding & Auction</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  For complex multi-week initiatives. Receive custom proposals with structured milestones or run a competitive reverse auction.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleCreateProject} className="space-y-5 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                {workType === 'direct_task' ? 'Task / Work Title' : 'Project Title'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={workType === 'direct_task' ? 'e.g. Integrate Razorpay Webhook & Build Receipt PDF Generator' : 'e.g. Flutter Delivery Partner Fleet App with Live GPS'}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs font-medium focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Domain Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white focus:ring-1 focus:ring-indigo-500"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Desired Experience</label>
                <select
                  value={experienceLevel}
                  onChange={(e: any) => setExperienceLevel(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Entry">Entry Level (Fair Start Friendly)</option>
                  <option value="Intermediate">Intermediate (2-4 yrs experience)</option>
                  <option value="Expert">Expert (5+ yrs proven track record)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                {workType === 'direct_task' ? 'Work Specification & Instructions' : 'Detailed Execution Scope & Brief'}
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  workType === 'direct_task' 
                    ? "Clearly describe what work needs to be completed, inputs provided, expected output, and testing criteria..."
                    : "Describe your technical requirements, deliverables, target audience, and any constraints..."
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Required Skills (Comma separated)</label>
              <input
                type="text"
                required
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React, Tailwind CSS, TypeScript, Express..."
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white"
              />
            </div>

            {/* DIRECT WORK SPECIFIC FIELDS */}
            {workType === 'direct_task' ? (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Fixed Payout (₹ INR) <span className="text-slate-400 font-normal">Held in Protected Vault</span>
                    </label>
                    <input
                      type="number"
                      min={1000}
                      value={fixedPriceINR}
                      onChange={(e) => setFixedPriceINR(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs bg-white font-bold text-slate-900"
                    />
                    <span className="text-[11px] text-slate-500 mt-0.5 block">
                      Paid out directly to freelancer upon your review & sign-off.
                    </span>
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Expected Completion (Days)</label>
                    <input
                      type="number"
                      min={1}
                      value={deadlineDays}
                      onChange={(e) => setDeadlineDays(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs bg-white"
                    />
                    <span className="text-[11px] text-slate-500 mt-0.5 block">
                      Freelancers will deliver work within this timeframe.
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Deliverable Requirements Checklist <span className="text-slate-400 font-normal">(One requirement per line)</span>
                  </label>
                  <textarea
                    rows={4}
                    value={deliverablesText}
                    onChange={(e) => setDeliverablesText(e.target.value)}
                    placeholder="Clean Git repository with documentation&#10;Production ready build archive&#10;Verification credentials"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs bg-white focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Freelancers will submit proof against each deliverable item when submitting work.
                  </span>
                </div>

                <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-lg text-xs text-indigo-950 flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">How Direct Work Operates</span>
                    <p className="text-[11px] text-slate-700 mt-0.5">
                      No bidding proposals or negotiations. Once posted, qualified freelancers claim the task and submit deliverables (repository link, archive file, verification notes). You inspect the submission and release payment with one click, or request minor revisions.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* PROPOSAL BIDDING SPECIFIC FIELDS */
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Min Budget (₹ INR)</label>
                    <input
                      type="number"
                      min={5000}
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Max Budget (₹ INR)</label>
                    <input
                      type="number"
                      min={5000}
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Target Timeline (Days)</label>
                    <input
                      type="number"
                      min={1}
                      value={deadlineDays}
                      onChange={(e) => setDeadlineDays(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs bg-white"
                    />
                  </div>
                </div>

                {/* SmartBid Auction Toggle */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <span className="font-semibold text-slate-900 block">SmartBid Bidding Mode</span>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="biddingMode"
                        checked={biddingMode === 'standard'}
                        onChange={() => setBiddingMode('standard')}
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Standard Proposal Review</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="biddingMode"
                        checked={biddingMode === 'auction'}
                        onChange={() => setBiddingMode('auction')}
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="font-semibold text-emerald-800">Competitive Reverse Auction (with Floor Price)</span>
                    </label>
                  </div>
                </div>

                {/* Structured Milestones */}
                <div>
                  <span className="font-medium text-slate-700 block mb-1.5">Proposed Milestones for Project Vault</span>
                  <div className="space-y-2">
                    {milestonesList.map((m, idx) => (
                      <div key={m.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-slate-900">0{idx + 1}. {m.title}</span>
                          <p className="text-slate-500 text-[11px] mt-0.5">{m.description}</p>
                        </div>
                        <span className="font-mono font-bold text-indigo-700">{m.suggestedPercent}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-xs flex items-center gap-1.5"
              >
                {workType === 'direct_task' ? (
                  <>
                    <Zap className="w-3.5 h-3.5 text-indigo-300" />
                    <span>Publish Direct Work</span>
                  </>
                ) : (
                  <span>Publish Project for Bids</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: KYC & Business Documents Management */}
      {activeTab === 'kyc_documents' && (
        <KycDocumentManager />
      )}

      {/* TAB 6: Transaction Log History (Client Tracking) */}
      {activeTab === 'transactions' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold tracking-wider text-indigo-800 bg-indigo-50 border border-indigo-200 uppercase px-2.5 py-0.5 rounded-full">
                  Client Financial Ledger
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900">Payment Debits, Releases & Payout Settlements</h2>
              <p className="text-xs text-slate-500 mt-0.5">Dual-entry transaction history tracking deposits into protected vault, milestone releases, and direct freelancer bank settlements.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('payment-gateway', { tab: 'transactions' })}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Full Ledger & CSV Export ➜</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('payment-gateway', { tab: 'deposit' })}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                <span>Deposit Money</span>
              </button>
            </div>
          </div>

          {/* Quick Client Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 text-[11px] block">Total Funded (Debited)</span>
              <span className="text-lg font-mono font-bold text-indigo-700 block tabular-nums">
                ₹{(transactions.filter(t => t.type === 'milestone_fund').reduce((acc, t) => acc + t.amountPaise, 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-500 block">From Corporate Bank / UPI</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 text-[11px] block">Released to Freelancers</span>
              <span className="text-lg font-mono font-bold text-emerald-700 block tabular-nums">
                ₹{(transactions.filter(t => t.type === 'milestone_release').reduce((acc, t) => acc + t.amountPaise, 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-emerald-700 font-medium block">Approved Deliverables</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-500 text-[11px] block">Direct Bank Payouts</span>
              <span className="text-lg font-mono font-bold text-slate-900 block tabular-nums">
                ₹{(transactions.filter(t => t.type === 'freelancer_payout').reduce((acc, t) => acc + (t.netCreditPaise || t.amountPaise), 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-500 block">IMPS Settled with UTR</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-indigo-200 bg-indigo-50/20 space-y-1">
              <span className="text-indigo-900 text-[11px] block">Secured in Vault</span>
              <span className="text-lg font-mono font-bold text-indigo-700 block tabular-nums">
                ₹{(contracts.reduce((acc, c) => acc + (c.vaultAmountPaise || 0), 0) / 100).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-indigo-700 block">Awaiting Final Deliverables</span>
            </div>
          </div>

          {/* Transactions Table for Client */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th className="py-3 px-4">Deal / Description</th>
                  <th className="py-3 px-4">Movement</th>
                  <th className="py-3 px-4">Channel & Reference / UTR</th>
                  <th className="py-3 px-4">Amount (INR)</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const isDeposit = tx.type === 'milestone_fund';
                  const isRelease = tx.type === 'milestone_release';
                  const isPayout = tx.type === 'freelancer_payout';
                  const isFee = tx.type === 'platform_fee';
                  const isTds = tx.type === 'tds_deduction';

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-900 block">{tx.description}</span>
                        {tx.contractTitle && (
                          <span className="text-[10px] text-slate-400 block">{tx.contractTitle}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isDeposit ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 inline-flex items-center gap-1">
                            <ArrowUpRight className="w-3 h-3 text-indigo-600" />
                            <span>DEBIT (-): Vault Fund</span>
                          </span>
                        ) : isRelease ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>RELEASE: Final Status</span>
                          </span>
                        ) : isPayout ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                            <ArrowDownLeft className="w-3 h-3 text-emerald-600" />
                            <span>CREDIT: Freelancer Bank</span>
                          </span>
                        ) : isFee ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            <span>Platform Fee (5%)</span>
                          </span>
                        ) : isTds ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            <span>TDS 194-O (1%)</span>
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
                            <span className="text-[10px] text-slate-400">{tx.gateway}</span>
                          </div>
                        ) : (
                          <div>
                            <span className="block">{tx.referenceId}</span>
                            <span className="text-[10px] text-slate-400">{tx.gateway}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold tabular-nums">
                        {isDeposit ? (
                          <span className="text-indigo-700">-₹{(tx.amountPaise / 100).toLocaleString('en-IN')}</span>
                        ) : isPayout ? (
                          <span className="text-emerald-700">₹{((tx.netCreditPaise || tx.amountPaise) / 100).toLocaleString('en-IN')}</span>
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

      {/* Project Vault Workspace Modal */}
      {selectedContractForVault && (
        <ProjectVaultModal
          contract={selectedContractForVault}
          isOpen={!!selectedContractForVault}
          onClose={() => setSelectedContractForVault(null)}
          navigate={navigate}
        />
      )}

      {/* Scope Builder Modal */}
      {isAiModalOpen && (
        <ProjectScopeBuilderModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          onApplyGeneratedProject={applyAiGeneratedProject}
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
                  Verify Corporate Bank / UPI
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  KYC approved. Complete a refundable ₹1 check for seamless vault funding &amp; refunds.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openBankVerificationModal}
              className="w-full py-2 px-3 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Verify with ₹1 Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
