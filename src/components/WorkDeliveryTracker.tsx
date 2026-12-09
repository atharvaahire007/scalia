import React, { useState, useEffect } from 'react';
import { Contract, ContractMilestone, WorkActionLog } from '../types';
import { useApp } from '../context/AppContext';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ExternalLink, 
  ShieldCheck, 
  ArrowRight, 
  Send, 
  RotateCcw, 
  Copy, 
  Check, 
  Calendar, 
  FileText, 
  Sparkles, 
  Zap, 
  CreditCard, 
  Sliders, 
  User, 
  Building2, 
  Layers,
  Code2,
  Bug,
  Layout,
  Terminal,
  HelpCircle,
  MessageSquare,
  Plus,
  PlayCircle,
  FileCheck2,
  Lock,
  Globe,
  Share2,
  X
} from 'lucide-react';

interface WorkDeliveryTrackerProps {
  contract: Contract;
  onNavigateToTransactions?: () => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const WorkDeliveryTracker: React.FC<WorkDeliveryTrackerProps> = ({
  contract,
  onNavigateToTransactions,
  onClose,
  isModal = false
}) => {
  const { 
    currentUser, 
    updateWorkDeliveryProgress, 
    shipWorkDeliverables, 
    extendDeliveryDeadline, 
    approveWorkDeliveryAndRelease,
    logProjectWorkAction,
    updateProjectWorkFocus,
    addClientFeedbackToWorkAction,
    resolveWorkActionProblem,
    showToast 
  } = useApp();

  const isClient = currentUser?.role === 'client' || currentUser?.id === contract.clientId;
  const isFreelancer = currentUser?.role === 'freelancer' || currentUser?.id === contract.freelancerId;

  // Active milestone for delivery (prefer submitted, then funded_in_vault, or first)
  const activeMilestone = contract.milestones.find(m => m.status === 'submitted') 
    || contract.milestones.find(m => m.status === 'funded_in_vault')
    || contract.milestones[0];

  // Work Lifecycle Stages
  const workStages = [
    {
      id: 'kickoff',
      label: 'Kickoff & Scope',
      sublabel: 'Requirements & Monorepo Initialized',
      icon: Terminal,
      stepNum: 1,
      description: 'Project agreement signed, development environment and workspace initialized'
    },
    {
      id: 'architecture',
      label: 'Architecture & UI',
      sublabel: 'System Design & Tokens',
      icon: Layout,
      stepNum: 2,
      description: 'Database schema, API contracts, and Figma wireframes aligned'
    },
    {
      id: 'development',
      label: 'Active Sprint',
      sublabel: 'Core Code & Unit Tests',
      icon: Code2,
      stepNum: 3,
      description: 'Features actively being built, integrated, and self-tested'
    },
    {
      id: 'deliverables_submitted',
      label: 'Deliverables Handed Over',
      sublabel: 'Staging Demo & Repos Ready',
      icon: Globe,
      stepNum: 4,
      description: 'Code PR, Figma assets, and staging deployment submitted for client review'
    },
    {
      id: 'client_review',
      label: 'Client QA Review',
      sublabel: 'Inspection & Acceptance',
      icon: CheckCircle2,
      stepNum: 5,
      description: 'Client testing deliverables on staging, verifying scope and functionality'
    },
    {
      id: 'approved_payout',
      label: 'Approved & Settled',
      sublabel: 'Milestone Vault Payout',
      icon: CreditCard,
      stepNum: 6,
      description: 'Client sign-off complete, funds disbursed to freelancer bank account'
    }
  ];

  // Determine current active stage index
  const getActiveStageIndex = () => {
    if (contract.status === 'closed' || contract.dealClosed || contract.deliveryStatus === 'delivered_credited') return 5;
    if (contract.deliveryStatus === 'inspection') return 4;
    if (contract.deliveryStatus === 'shipped_review' || activeMilestone?.status === 'submitted') return 3;
    if ((contract.workProgressPercent || 0) >= 30) return 2;
    if (contract.vaultAmountPaise > 0) return 1;
    return 0;
  };

  const activeStageIndex = getActiveStageIndex();

  // Active filter tab for work log
  const [activeLogTab, setActiveLogTab] = useState<'all' | 'problems' | 'deliverables' | 'milestones'>('all');

  // Sub-modal states
  const [isLogActionModalOpen, setIsLogActionModalOpen] = useState(false);
  const [isSubmitDeliverablesModalOpen, setIsSubmitDeliverablesModalOpen] = useState(false);
  const [isExtendDeadlineModalOpen, setIsExtendDeadlineModalOpen] = useState(false);
  const [isApproveDeliveryModalOpen, setIsApproveDeliveryModalOpen] = useState(false);
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [isEditFocusModalOpen, setIsEditFocusModalOpen] = useState(false);
  const [selectedProblemForResolution, setSelectedProblemForResolution] = useState<WorkActionLog | null>(null);

  // Form states for Logging Work Action
  const [actionTitle, setActionTitle] = useState('');
  const [actionCategory, setActionCategory] = useState<WorkActionLog['category']>('Engineering & Code');
  const [actionDetails, setActionDetails] = useState('');
  const [hasProblemEncountered, setHasProblemEncountered] = useState(false);
  const [problemDescription, setProblemDescription] = useState('');
  const [problemResolutionText, setProblemResolutionText] = useState('');
  const [problemStatusOption, setProblemStatusOption] = useState<'resolved' | 'client_input_needed'>('resolved');
  const [githubUrlInput, setGithubUrlInput] = useState('');
  const [figmaUrlInput, setFigmaUrlInput] = useState('');
  const [stagingUrlInput, setStagingUrlInput] = useState('');
  const [newProgressPercent, setNewProgressPercent] = useState<number>(contract.workProgressPercent || 50);
  const [nextFocusInput, setNextFocusInput] = useState(contract.currentWorkFocus || '');

  // Form states for Deliverables Handover
  const [deliverableUrl, setDeliverableUrl] = useState(activeMilestone?.deliverableUrl || 'https://staging-app.scalia-demo.internal');
  const [deliverableFigmaUrl, setDeliverableFigmaUrl] = useState('https://figma.com/@scalia/project-preview');
  const [deliverableNotes, setDeliverableNotes] = useState(activeMilestone?.deliverableNotes || 'Staging build verified. Passes end-to-end user journeys with test accounts.');

  // Form states for Extension
  const [extensionDays, setExtensionDays] = useState(3);
  const [extensionReason, setExtensionReason] = useState('');

  // Form states for Revision
  const [revisionFeedback, setRevisionFeedback] = useState('');

  // Form state for Problem Resolution
  const [resolutionNoteInput, setResolutionNoteInput] = useState('');

  // Client quick reply state on problem
  const [activeFeedbackLogId, setActiveFeedbackLogId] = useState<string | null>(null);
  const [clientFeedbackText, setClientFeedbackText] = useState('');

  // Copy helper
  const [copiedRef, setCopiedRef] = useState(false);
  const handleCopyRef = () => {
    const refCode = contract.projectWorkRef || `PRJ-${contract.id.replace('cnt-', '')}`;
    navigator.clipboard.writeText(refCode);
    setCopiedRef(true);
    showToast('Copied to Clipboard', `Project Reference ${refCode} copied.`, 'info');
    setTimeout(() => setCopiedRef(false), 2000);
  };

  // Live countdown timer for target handover
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: contract.deliveryDaysRemaining || 5,
    hours: 14,
    minutes: 32,
    seconds: 45
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filtered action logs
  const allLogs: WorkActionLog[] = contract.workActionLogs || [];
  const filteredLogs = allLogs.filter(log => {
    if (activeLogTab === 'problems') return log.hasProblem;
    if (activeLogTab === 'deliverables') return !!(log.deliverableLinks?.stagingUrl || log.deliverableLinks?.githubUrl || log.deliverableLinks?.figmaUrl);
    if (activeLogTab === 'milestones') return log.category === 'Client Review' || log.progressPercentAfterAction === 100 || log.actionTitle.toLowerCase().includes('milestone');
    return true;
  });

  const activeProblemsCount = allLogs.filter(l => l.hasProblem && l.problemStatus === 'client_input_needed').length;
  const resolvedProblemsCount = allLogs.filter(l => l.hasProblem && l.problemStatus === 'resolved').length;

  // Handle logging new work action
  const handleLogActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionTitle.trim() || !actionDetails.trim()) {
      showToast('Fields Required', 'Please provide an action title and description.', 'warning');
      return;
    }

    logProjectWorkAction(contract.id, {
      actionTitle,
      actionDetails,
      category: actionCategory,
      hasProblem: hasProblemEncountered,
      problemDetails: hasProblemEncountered ? problemDescription : undefined,
      problemResolution: hasProblemEncountered && problemStatusOption === 'resolved' ? problemResolutionText : undefined,
      problemStatus: hasProblemEncountered ? problemStatusOption : undefined,
      deliverableLinks: (githubUrlInput || figmaUrlInput || stagingUrlInput) ? {
        githubUrl: githubUrlInput || undefined,
        figmaUrl: figmaUrlInput || undefined,
        stagingUrl: stagingUrlInput || undefined
      } : undefined,
      progressPercent: newProgressPercent,
      currentFocus: nextFocusInput || undefined
    });

    // Reset form
    setActionTitle('');
    setActionDetails('');
    setHasProblemEncountered(false);
    setProblemDescription('');
    setProblemResolutionText('');
    setGithubUrlInput('');
    setFigmaUrlInput('');
    setStagingUrlInput('');
    setIsLogActionModalOpen(false);
  };

  // Handle submitting deliverables
  const handleSubmitDeliverablesForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverableUrl.trim()) {
      showToast('URL Required', 'Please provide a staging preview link or repository URL.', 'warning');
      return;
    }

    shipWorkDeliverables(contract.id, activeMilestone.id, deliverableUrl, deliverableNotes);
    
    // Also log this in the work actions
    logProjectWorkAction(contract.id, {
      actionTitle: `Deliverables Submitted for Review: ${activeMilestone.title}`,
      actionDetails: deliverableNotes,
      category: 'Deployment & Staging',
      hasProblem: false,
      deliverableLinks: {
        stagingUrl: deliverableUrl,
        figmaUrl: deliverableFigmaUrl || undefined
      },
      progressPercent: 95,
      currentFocus: 'Awaiting client testing & sign-off on staging environment.'
    });

    setIsSubmitDeliverablesModalOpen(false);
  };

  // Handle approving work & release
  const handleApproveDelivery = () => {
    approveWorkDeliveryAndRelease(contract.id, activeMilestone.id);

    logProjectWorkAction(contract.id, {
      actionTitle: `Milestone Deliverables Approved: ${activeMilestone.title}`,
      actionDetails: `Client ${contract.clientName} inspected the deliverables, verified scope compliance, and authorized vault payment release with instant bank settlement.`,
      category: 'Client Review',
      hasProblem: false,
      progressPercent: 100,
      currentFocus: 'Milestone successfully completed & payment disbursed.'
    });

    setIsApproveDeliveryModalOpen(false);
  };

  // Handle requesting revision
  const handleRequestRevisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionFeedback.trim()) return;

    logProjectWorkAction(contract.id, {
      actionTitle: `Quality Feedback & Scope Revision Requested`,
      actionDetails: revisionFeedback,
      category: 'Client Review',
      hasProblem: true,
      problemDetails: `Client revision request: ${revisionFeedback}`,
      problemStatus: 'client_input_needed',
      progressPercent: Math.max(10, (contract.workProgressPercent || 80) - 15),
      currentFocus: 'Addressing client feedback & revising deliverables.'
    });

    showToast('Revision Requested', 'Feedback notes sent to freelancer.', 'info');
    setRevisionFeedback('');
    setIsRevisionModalOpen(false);
  };

  // Handle resolving a problem
  const handleProblemResolutionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProblemForResolution || !resolutionNoteInput.trim()) return;

    resolveWorkActionProblem(contract.id, selectedProblemForResolution.id, resolutionNoteInput);
    setSelectedProblemForResolution(null);
    setResolutionNoteInput('');
  };

  // Handle posting client feedback on action
  const handlePostClientFeedback = (logId: string) => {
    if (!clientFeedbackText.trim()) return;
    addClientFeedbackToWorkAction(contract.id, logId, clientFeedbackText);
    setClientFeedbackText('');
    setActiveFeedbackLogId(null);
  };

  const projectWorkRef = contract.projectWorkRef || `PRJ-${contract.id.replace('cnt-', '')}92`;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${isModal ? 'max-w-5xl mx-auto' : ''}`}>
      
      {/* 1. TOP HEADER: PROJECT IDENTITY & LIVE WORK STATUS */}
      <div className="bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[11px] font-mono font-bold">
                {projectWorkRef}
              </span>
              <button
                type="button"
                onClick={handleCopyRef}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                title="Copy Project Reference"
              >
                {copiedRef ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedRef ? 'Copied' : 'Copy Ref'}</span>
              </button>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">Assigned Work Execution</span>
            </div>

            <h1 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
              <span>{contract.projectTitle}</span>
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-0.5">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Client: <strong className="text-white">{contract.clientCompany || contract.clientName}</strong></span>
              </div>
              <span className="text-slate-600">|</span>
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-400" />
                <span>Freelancer: <strong className="text-white">{contract.freelancerName}</strong></span>
              </div>
              <span className="text-slate-600">|</span>
              <div className="flex items-center gap-1.5 font-mono text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>₹{(contract.vaultAmountPaise / 100).toLocaleString('en-IN')} Secured in Vault</span>
              </div>
            </div>
          </div>

          {/* Right Countdown & Stage Badge */}
          <div className="flex flex-col sm:items-end justify-center shrink-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {contract.status === 'closed' ? 'Completed & Settled' : workStages[activeStageIndex].label}
              </span>
            </div>

            <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl px-3.5 py-2 text-center sm:text-right">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Target Handover Countdown
              </span>
              <div className="font-mono text-sm font-bold text-amber-300 flex items-center justify-center sm:justify-end gap-1.5 mt-0.5 tabular-nums">
                <span>{timeLeft.days}d</span>:
                <span>{String(timeLeft.hours).padStart(2, '0')}h</span>:
                <span>{String(timeLeft.minutes).padStart(2, '0')}m</span>:
                <span>{String(timeLeft.seconds).padStart(2, '0')}s</span>
              </div>
            </div>
          </div>
        </div>

        {/* CURRENT ONGOING FOCUS BANNER */}
        <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <div className="p-1 rounded-md bg-indigo-500/20 text-indigo-400 shrink-0 mt-0.5">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-semibold text-slate-400 text-[11px] block uppercase tracking-wider">
                Current Ongoing Work Focus:
              </span>
              <p className="text-slate-200 font-medium mt-0.5">
                {contract.currentWorkFocus || 'Actively executing sprint tasks, unit testing components, and preparing deliverables.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeProblemsCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-amber-400" />
                <span>{activeProblemsCount} Blocker Needs Input</span>
              </span>
            )}

            {isFreelancer && (
              <button
                type="button"
                onClick={() => {
                  setNextFocusInput(contract.currentWorkFocus || '');
                  setIsEditFocusModalOpen(true);
                }}
                className="text-[11px] text-indigo-300 hover:text-white underline font-medium"
              >
                Update Focus
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. PROGRESS BAR & 6-STAGE WORK LIFECYCLE STEPPER */}
      <div className="p-5 sm:p-6 bg-slate-50/70 border-b border-slate-200">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-indigo-600" />
            <span>Overall Project Completion</span>
          </span>
          <span className="font-mono text-sm font-bold text-indigo-600 tabular-nums">
            {contract.workProgressPercent || 0}% Complete
          </span>
        </div>

        {/* Main Progress Bar */}
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mb-6">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 via-indigo-600 to-emerald-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${Math.min(100, Math.max(5, contract.workProgressPercent || 0))}%` }}
          />
        </div>

        {/* Visual 6-Stage Work Pipeline */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {workStages.map((stage, idx) => {
            const isCompleted = idx < activeStageIndex;
            const isCurrent = idx === activeStageIndex;
            const Icon = stage.icon;

            return (
              <div 
                key={stage.id}
                className={`p-3 rounded-xl border transition-all text-xs flex flex-col justify-between ${
                  isCurrent 
                    ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs' 
                    : isCompleted
                    ? 'bg-emerald-50/50 border-emerald-200 text-slate-800'
                    : 'bg-white/60 border-slate-200 text-slate-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                      isCompleted 
                        ? 'bg-emerald-600 text-white' 
                        : isCurrent
                        ? 'bg-indigo-600 text-white animate-pulse'
                        : 'bg-slate-200 text-slate-600'
                    }`}>
                      {isCompleted ? <Check className="w-3 h-3 stroke-[3]" /> : stage.stepNum}
                    </span>
                    <Icon className={`w-4 h-4 ${
                      isCompleted ? 'text-emerald-600' : isCurrent ? 'text-indigo-600' : 'text-slate-300'
                    }`} />
                  </div>
                  <h4 className={`font-bold leading-tight ${isCurrent ? 'text-indigo-900' : isCompleted ? 'text-slate-900' : 'text-slate-500'}`}>
                    {stage.label}
                  </h4>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                  {stage.sublabel}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. DUAL-SIDED INTERACTIVE ACTION BAR */}
      <div className="p-4 sm:p-5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-900">Work Station Actions:</span>
          <span className="text-xs text-slate-500">
            {isFreelancer ? 'Logged in as Assigned Freelancer' : isClient ? 'Logged in as Client Hirer' : 'Project Observer'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Freelancer Action Buttons */}
          {isFreelancer && (
            <>
              <button
                type="button"
                onClick={() => setIsLogActionModalOpen(true)}
                className="px-3.5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Log Work Action & Problem Status</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSubmitDeliverablesModalOpen(true)}
                className="px-3.5 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                <span>Handover Deliverables (Staging/Demo)</span>
              </button>

              <button
                type="button"
                onClick={() => setIsExtendDeadlineModalOpen(true)}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Adjust Timeline</span>
              </button>
            </>
          )}

          {/* Client Action Buttons */}
          {isClient && (
            <>
              {activeMilestone?.deliverableUrl && (
                <a
                  href={activeMilestone.deliverableUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
                  <span>Inspect Staging Demo</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => setIsApproveDeliveryModalOpen(true)}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-all flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve Work & Release Payout</span>
              </button>

              <button
                type="button"
                onClick={() => setIsRevisionModalOpen(true)}
                className="px-3 py-2 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                <span>Request Revision</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 4. WORK ACTION STREAM & LOGS (WHAT WAS DONE, PROBLEMS & RESOLUTIONS) */}
      <div className="p-5 sm:p-6 space-y-5">
        
        {/* Navigation Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveLogTab('all')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeLogTab === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              <span>All Actions Logged</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-white/20">
                {allLogs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveLogTab('problems')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeLogTab === 'problems'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-amber-800 hover:text-amber-950 bg-amber-50 border border-amber-200'
              }`}
            >
              <Bug className="w-3.5 h-3.5" />
              <span>Problems & Solutions</span>
              {activeProblemsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-mono animate-pulse">
                  {activeProblemsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveLogTab('deliverables')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeLogTab === 'deliverables'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Deliverables & Demos</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveLogTab('milestones')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeLogTab === 'milestones'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Client Reviews & Sign-offs</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Chronological work trail since project kickoff
          </div>
        </div>

        {/* WORK LOG FEED */}
        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
            <Terminal className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800">No entries in this view</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Actions, problems, and deliverable handovers logged by the team will appear here in chronological order.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredLogs.map((log) => {
              const isProblemResolved = log.problemStatus === 'resolved';
              const isNeedsInput = log.problemStatus === 'client_input_needed';

              return (
                <div 
                  key={log.id} 
                  className={`p-4 sm:p-5 rounded-xl border transition-all space-y-3 ${
                    log.hasProblem && isNeedsInput
                      ? 'bg-amber-50/60 border-amber-300 ring-1 ring-amber-300'
                      : log.hasProblem && isProblemResolved
                      ? 'bg-slate-50 border-slate-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Action Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Category Badge */}
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          log.category === 'Problem & Bug Fix'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : log.category === 'UI/UX Design'
                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                            : log.category === 'Deployment & Staging'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : log.category === 'Client Review'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        }`}>
                          {log.category}
                        </span>

                        {log.hasProblem && (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                            isProblemResolved 
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                              : 'bg-amber-200 text-amber-950 border border-amber-300 animate-pulse'
                          }`}>
                            <Bug className="w-3 h-3" />
                            {isProblemResolved ? 'Problem Resolved' : 'Blocker: Client Input Needed'}
                          </span>
                        )}

                        <span className="text-[11px] text-slate-400">·</span>
                        <span className="text-[11px] text-slate-500 font-medium">{log.timestamp}</span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900">
                        {log.actionTitle}
                      </h3>
                    </div>

                    <div className="text-left sm:text-right text-xs">
                      <span className="text-slate-500 block">Logged by:</span>
                      <strong className={`font-semibold ${log.actorRole === 'client' ? 'text-indigo-700' : 'text-slate-900'}`}>
                        {log.actorName} ({log.actorRole === 'client' ? 'Client' : 'Freelancer'})
                      </strong>
                    </div>
                  </div>

                  {/* Action Description */}
                  <div className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                    <p>{log.actionDetails}</p>
                  </div>

                  {/* PROBLEM & RESOLUTION CARD (if problem logged) */}
                  {log.hasProblem && (
                    <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-amber-950 font-bold block">
                            Challenge / Problem Encountered:
                          </strong>
                          <p className="text-amber-900 mt-0.5 leading-relaxed">
                            {log.problemDetails || 'Technical bottleneck encountered during implementation.'}
                          </p>
                        </div>
                      </div>

                      {log.problemResolution ? (
                        <div className="pt-2 border-t border-amber-200/70 flex items-start gap-2 text-emerald-900">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-bold text-emerald-950 block">Resolution & Action Taken:</strong>
                            <p className="text-emerald-900 mt-0.5 leading-relaxed">
                              {log.problemResolution}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-amber-200/70 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-amber-800 italic">
                            Awaiting resolution or client confirmation.
                          </span>

                          <div className="flex items-center gap-2">
                            {isFreelancer && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedProblemForResolution(log);
                                  setResolutionNoteInput('');
                                }}
                                className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded transition-colors"
                              >
                                Mark Problem as Resolved
                              </button>
                            )}

                            {isClient && (
                              <button
                                type="button"
                                onClick={() => setActiveFeedbackLogId(activeFeedbackLogId === log.id ? null : log.id)}
                                className="px-2.5 py-1 text-[11px] font-bold text-amber-950 bg-amber-200 hover:bg-amber-300 rounded transition-colors"
                              >
                                Provide Unblocking Info
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* DELIVERABLE LINKS ATTACHED (GitHub, Figma, Staging Demo) */}
                  {log.deliverableLinks && (
                    <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                        <FileCheck2 className="w-4 h-4 text-indigo-600" />
                        <span>Attached Deliverables:</span>
                      </span>

                      {log.deliverableLinks.stagingUrl && (
                        <a
                          href={log.deliverableLinks.stagingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 font-semibold text-indigo-700 bg-white border border-indigo-200 hover:bg-indigo-50 rounded-md transition-colors flex items-center gap-1"
                        >
                          <Globe className="w-3 h-3 text-indigo-600" />
                          <span>Live Staging Demo</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}

                      {log.deliverableLinks.githubUrl && (
                        <a
                          href={log.deliverableLinks.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1"
                        >
                          <Code2 className="w-3 h-3 text-slate-600" />
                          <span>GitHub Repository</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}

                      {log.deliverableLinks.figmaUrl && (
                        <a
                          href={log.deliverableLinks.figmaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 font-semibold text-purple-700 bg-white border border-purple-200 hover:bg-purple-50 rounded-md transition-colors flex items-center gap-1"
                        >
                          <Layout className="w-3 h-3 text-purple-600" />
                          <span>Figma Prototypes</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}

                      {log.deliverableLinks.demoVideoUrl && (
                        <a
                          href={log.deliverableLinks.demoVideoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 font-semibold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-md transition-colors flex items-center gap-1"
                        >
                          <PlayCircle className="w-3 h-3 text-rose-600" />
                          <span>Walkthrough Video</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}
                    </div>
                  )}

                  {/* CLIENT FEEDBACK NOTE */}
                  {log.clientFeedbackNote && (
                    <div className="p-3 bg-blue-50/80 rounded-xl border border-blue-200 text-xs flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-blue-950 font-bold block">
                          Client Feedback & Inspection Note:
                        </strong>
                        <p className="text-blue-900 mt-0.5 leading-relaxed">
                          "{log.clientFeedbackNote}"
                        </p>
                      </div>
                    </div>
                  )}

                  {/* INLINE CLIENT FEEDBACK FORM */}
                  {activeFeedbackLogId === log.id && (
                    <div className="p-3 bg-white rounded-xl border border-indigo-200 shadow-xs space-y-2 text-xs">
                      <label className="font-bold text-slate-800 block">
                        Write Unblocking Instructions / Feedback for Freelancer:
                      </label>
                      <textarea
                        value={clientFeedbackText}
                        onChange={(e) => setClientFeedbackText(e.target.value)}
                        placeholder="Provide API credentials, answer open question, or confirm specifications..."
                        rows={2}
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveFeedbackLogId(null)}
                          className="px-3 py-1 text-slate-600 hover:bg-slate-100 rounded text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePostClientFeedback(log.id)}
                          className="px-3 py-1 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded text-xs"
                        >
                          Post Note
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. MODALS */}

      {/* MODAL 1: LOG WORK ACTION & PROBLEM */}
      {isLogActionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">+ Log Work Action & Progress</h3>
                <p className="text-xs text-slate-500">Document work performed, problems faced & solved for the client.</p>
              </div>
              <button 
                type="button" 
                onClick={() => setIsLogActionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogActionSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-800 block mb-1">Action / Feature Title *</label>
                <input
                  type="text"
                  required
                  value={actionTitle}
                  onChange={(e) => setActionTitle(e.target.value)}
                  placeholder="e.g. Implemented SMS gateway retry queue"
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-800 block mb-1">Work Category</label>
                  <select
                    value={actionCategory}
                    onChange={(e) => setActionCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="Engineering & Code">Engineering & Code</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Problem & Bug Fix">Problem & Bug Fix</option>
                    <option value="Architecture & DB">Architecture & DB</option>
                    <option value="Testing & QA">Testing & QA</option>
                    <option value="Deployment & Staging">Deployment & Staging</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-800 block mb-1">
                    Project Completion: <strong className="text-indigo-600 font-mono">{newProgressPercent}%</strong>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={newProgressPercent}
                    onChange={(e) => setNewProgressPercent(Number(e.target.value))}
                    className="w-full mt-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-800 block mb-1">Details of Action Performed *</label>
                <textarea
                  required
                  rows={3}
                  value={actionDetails}
                  onChange={(e) => setActionDetails(e.target.value)}
                  placeholder="Describe code changes, components built, endpoints wired, or tests performed..."
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                />
              </div>

              {/* PROBLEM / BLOCKER TOGGLE */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasProblemEncountered}
                    onChange={(e) => setHasProblemEncountered(e.target.checked)}
                    className="w-4 h-4 text-amber-600 rounded border-amber-300 focus:ring-amber-500"
                  />
                  <span className="font-bold text-amber-950 text-xs">
                    ⚠️ Did you encounter a problem, blocker, or bug on this task?
                  </span>
                </label>

                {hasProblemEncountered && (
                  <div className="space-y-3 pt-2 border-t border-amber-200">
                    <div>
                      <label className="font-semibold text-amber-950 block mb-1">
                        Describe Problem Encountered *
                      </label>
                      <input
                        type="text"
                        required={hasProblemEncountered}
                        value={problemDescription}
                        onChange={(e) => setProblemDescription(e.target.value)}
                        placeholder="e.g. Memory leak on reconnect loop or missing sandbox credentials"
                        className="w-full p-2 bg-white border border-amber-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-amber-950 block mb-1">Problem Status</label>
                        <select
                          value={problemStatusOption}
                          onChange={(e) => setProblemStatusOption(e.target.value as any)}
                          className="w-full p-2 bg-white border border-amber-300 rounded-lg text-xs"
                        >
                          <option value="resolved">I already resolved it</option>
                          <option value="client_input_needed">I need client input / help</option>
                        </select>
                      </div>

                      {problemStatusOption === 'resolved' && (
                        <div>
                          <label className="font-semibold text-amber-950 block mb-1">How Was It Solved?</label>
                          <input
                            type="text"
                            value={problemResolutionText}
                            onChange={(e) => setProblemResolutionText(e.target.value)}
                            placeholder="e.g. Applied weak listener & buffer backpressure"
                            className="w-full p-2 bg-white border border-amber-300 rounded-lg text-xs"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* OPTIONAL DELIVERABLE LINKS */}
              <div className="space-y-2">
                <span className="font-semibold text-slate-800 block text-[11px] uppercase tracking-wider">
                  Attach Deliverable Links (Optional)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="url"
                    value={stagingUrlInput}
                    onChange={(e) => setStagingUrlInput(e.target.value)}
                    placeholder="Staging Demo URL (https://...)"
                    className="p-2 border border-slate-300 rounded-lg text-xs"
                  />
                  <input
                    type="url"
                    value={githubUrlInput}
                    onChange={(e) => setGithubUrlInput(e.target.value)}
                    placeholder="GitHub PR or Repo URL"
                    className="p-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogActionModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
                >
                  Save & Post to Work Trail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SUBMIT DELIVERABLES HANDOVER */}
      {isSubmitDeliverablesModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Handover Deliverables for Review</h3>
                <p className="text-slate-500">Provide preview environment & repository links to the client.</p>
              </div>
              <button type="button" onClick={() => setIsSubmitDeliverablesModalOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitDeliverablesForm} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-800 block mb-1">Staging / Preview URL *</label>
                <input
                  type="url"
                  required
                  value={deliverableUrl}
                  onChange={(e) => setDeliverableUrl(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg font-mono text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-800 block mb-1">Figma / Documentation Link</label>
                <input
                  type="url"
                  value={deliverableFigmaUrl}
                  onChange={(e) => setDeliverableFigmaUrl(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg font-mono text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-800 block mb-1">Release Notes & Verification Guide</label>
                <textarea
                  rows={3}
                  value={deliverableNotes}
                  onChange={(e) => setDeliverableNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSubmitDeliverablesModalOpen(false)}
                  className="px-4 py-2 text-slate-600 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Submit Deliverable Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: RESOLVE PROBLEM */}
      {selectedProblemForResolution && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200 text-xs">
            <h3 className="text-base font-bold text-slate-900">Mark Problem as Resolved</h3>
            <p className="text-slate-600">
              Problem: <strong>{selectedProblemForResolution.problemDetails}</strong>
            </p>

            <form onSubmit={handleProblemResolutionSubmit} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-800 block mb-1">How Was It Fixed / Verified? *</label>
                <textarea
                  required
                  rows={3}
                  value={resolutionNoteInput}
                  onChange={(e) => setResolutionNoteInput(e.target.value)}
                  placeholder="Explain the solution applied, patches committed, or tests passed..."
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProblemForResolution(null)}
                  className="px-4 py-2 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Confirm Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: APPROVE DELIVERY & RELEASE PAYOUT */}
      {isApproveDeliveryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200 text-xs">
            <div className="flex items-center gap-2.5 text-emerald-700">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Approve Work Deliverables & Release Payment</h3>
                <span className="text-slate-500">Sign-off for Milestone: {activeMilestone?.title}</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 space-y-1.5 text-emerald-950">
              <div className="flex justify-between">
                <span>Milestone Amount in Vault:</span>
                <strong className="font-mono">₹{((activeMilestone?.amountPaise || 5000000) / 100).toLocaleString('en-IN')}</strong>
              </div>
              <div className="flex justify-between text-[11px] text-emerald-800">
                <span>Direct Bank Transfer:</span>
                <span>Instant IMPS to Freelancer Bank</span>
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed">
              By confirming, you certify that you have tested and approved the deliverables. The funds will be released from the Project Vault to <strong>{contract.freelancerName}</strong> with an official RBI IMPS transaction reference.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsApproveDeliveryModalOpen(false)}
                className="px-4 py-2 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApproveDelivery}
                className="px-4 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
              >
                Confirm Sign-off & Disburse Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: REQUEST REVISION */}
      {isRevisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200 text-xs">
            <h3 className="text-base font-bold text-slate-900">Request Scope Revision</h3>
            <p className="text-slate-500">Specify what adjustments or bug fixes are required before approval.</p>

            <form onSubmit={handleRequestRevisionSubmit} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-800 block mb-1">Revision Feedback *</label>
                <textarea
                  required
                  rows={4}
                  value={revisionFeedback}
                  onChange={(e) => setRevisionFeedback(e.target.value)}
                  placeholder="Detail the exact issues found during staging testing..."
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRevisionModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs"
                >
                  Send Revision Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: UPDATE ONGOING FOCUS */}
      {isEditFocusModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200 text-xs">
            <h3 className="text-base font-bold text-slate-900">Update Ongoing Work Focus</h3>
            <p className="text-slate-500">Keep the client informed on what task you are actively coding or solving right now.</p>

            <div className="space-y-3">
              <input
                type="text"
                value={nextFocusInput}
                onChange={(e) => setNextFocusInput(e.target.value)}
                placeholder="e.g. Profiling Redis pub/sub listeners and writing Jest tests"
                className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditFocusModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateProjectWorkFocus(contract.id, nextFocusInput);
                    setIsEditFocusModalOpen(false);
                  }}
                  className="px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Update Live Focus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: EXTEND DEADLINE */}
      {isExtendDeadlineModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200 text-xs">
            <h3 className="text-base font-bold text-slate-900">Adjust Target Delivery Timeline</h3>
            <p className="text-slate-500">Request additional days if technical blockers or scope adjustments require it.</p>

            <div className="space-y-3">
              <div>
                <label className="font-semibold text-slate-800 block mb-1">Additional Days Needed</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={extensionDays}
                  onChange={(e) => setExtensionDays(Number(e.target.value))}
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-800 block mb-1">Reason for Adjustment</label>
                <textarea
                  rows={3}
                  value={extensionReason}
                  onChange={(e) => setExtensionReason(e.target.value)}
                  placeholder="Explain the technical requirement or reason for timeline adjustment..."
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExtendDeadlineModalOpen(false)}
                  className="px-4 py-2 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    extendDeliveryDeadline(contract.id, extensionDays, extensionReason || 'Development schedule adjustment');
                    setIsExtendDeadlineModalOpen(false);
                  }}
                  className="px-4 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Apply Timeline Adjustment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
