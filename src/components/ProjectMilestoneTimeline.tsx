import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Project, Contract, ContractMilestone, MilestoneStatus } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Lock, 
  ExternalLink, 
  AlertCircle, 
  FileCheck2, 
  Calendar, 
  ChevronRight, 
  ArrowRight,
  TrendingUp,
  FolderArchive,
  Download,
  X,
  CreditCard,
  MessageSquare
} from 'lucide-react';

interface ProjectMilestoneTimelineProps {
  project: Project;
  contract?: Contract;
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const ProjectMilestoneTimeline: React.FC<ProjectMilestoneTimelineProps> = ({
  project,
  contract,
  navigate
}) => {
  const { 
    currentUser, 
    showToast, 
    approveAndReleaseMilestone, 
    fundMilestoneInVault, 
    submitMilestoneDeliverable, 
    requestMilestoneRevision,
    createOrOpenConversation,
    conversations
  } = useApp();

  const [viewMode, setViewMode] = useState<'visual' | 'table'>('visual');
  const [selectedMilestone, setSelectedMilestone] = useState<ContractMilestone | null>(null);
  
  // Deliverable Submission Modal state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [activeMilestoneId, setActiveMilestoneId] = useState<string>('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [deliverableNotes, setDeliverableNotes] = useState('');
  
  // Revision Request Modal state
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState('');

  // Normalize milestones from contract or construct timeline from project requirements
  const isDirectTask = project.workType === 'direct_task';
  
  // Calculate milestone list
  const timelineMilestones: {
    id: string;
    title: string;
    description: string;
    amountPaise: number;
    status: MilestoneStatus;
    dueDate: string;
    deliverableUrl?: string;
    deliverableNotes?: string;
    submittedAt?: string;
    releasedAt?: string;
    revisionNotes?: string;
  }[] = contract?.milestones || (
    isDirectTask ? [
      {
        id: 'direct-ms-1',
        title: 'Project Vault Initial Deposit',
        description: '100% fixed milestone deposit secured in RBI-regulated nodal protected account.',
        amountPaise: (project.fixedPriceINR || project.budgetMaxINR || 5000) * 100,
        status: 'approved_released',
        dueDate: 'Day 1',
        releasedAt: 'Funded at project creation'
      },
      {
        id: 'direct-ms-2',
        title: 'Task Execution & Local Verification',
        description: 'Implementation of requested deliverables conforming to instructions and requirements.',
        amountPaise: 0,
        status: project.directSubmission ? 'approved_released' : (project.status === 'in_progress' ? 'in_progress' : 'proposed'),
        dueDate: `${project.deadlineDays} Calendar Days`
      },
      {
        id: 'direct-ms-3',
        title: 'Work Package Submission & Testing Review',
        description: 'Delivery of repository / staging URL and test artifacts for verification.',
        amountPaise: 0,
        status: project.directSubmission ? (project.directSubmission.status === 'approved' ? 'approved_released' : project.directSubmission.status === 'revision_requested' ? 'revision_requested' : 'submitted') : 'proposed',
        dueDate: 'Upon submission',
        deliverableUrl: project.directSubmission?.deliverableUrl,
        deliverableNotes: project.directSubmission?.notes,
        submittedAt: project.directSubmission?.submittedAt,
        revisionNotes: project.directSubmission?.revisionNotes
      },
      {
        id: 'direct-ms-4',
        title: 'Client Verification & Payout Release',
        description: 'Instant automated release from Project Vault to freelancer UPI / bank account.',
        amountPaise: (project.fixedPriceINR || project.budgetMaxINR || 5000) * 100,
        status: project.directSubmission?.status === 'approved' ? 'approved_released' : 'proposed',
        dueDate: 'Final Sign-off',
        releasedAt: project.directSubmission?.status === 'approved' ? project.directSubmission.reviewedAt || 'Today' : undefined
      }
    ] : (project.milestoneRequirements && project.milestoneRequirements.length > 0 ? (
      project.milestoneRequirements.map((req, idx) => {
        const totalBudget = project.budgetMaxINR || project.budgetMinINR || 50000;
        const amountPaise = Math.round(totalBudget * (req.suggestedPercent / 100)) * 100;
        const isPastOrActive = project.status === 'in_progress' && idx === 0;
        return {
          id: req.id,
          title: req.title,
          description: req.description,
          amountPaise,
          status: isPastOrActive ? 'in_progress' as const : 'proposed' as const,
          dueDate: `Target: Day ${Math.round(project.deadlineDays * ((idx + 1) / project.milestoneRequirements!.length))}`
        };
      })
    ) : [
      {
        id: 'default-ms-1',
        title: 'Architecture & Foundation Setup',
        description: 'Database schema, core dependencies, and initial mockups.',
        amountPaise: Math.round((project.budgetMinINR || 30000) * 0.4) * 100,
        status: project.status === 'in_progress' ? 'in_progress' : 'proposed',
        dueDate: 'Target: Day 7'
      },
      {
        id: 'default-ms-2',
        title: 'Core Implementation & Integration',
        description: 'Business logic, UI flows, and API endpoints.',
        amountPaise: Math.round((project.budgetMinINR || 30000) * 0.4) * 100,
        status: 'proposed',
        dueDate: 'Target: Day 14'
      },
      {
        id: 'default-ms-3',
        title: 'QA, Security & Production Handoff',
        description: 'Test coverage, staging validation, and documentation.',
        amountPaise: Math.round((project.budgetMinINR || 30000) * 0.2) * 100,
        status: 'proposed',
        dueDate: 'Target: Day 21'
      }
    ])
  );

  // Compute metrics
  const totalAmountPaise = contract?.totalAmountPaise || timelineMilestones.reduce((acc, m) => acc + m.amountPaise, 0);
  const releasedAmountPaise = contract?.paidAmountPaise || timelineMilestones.reduce((acc, m) => m.status === 'approved_released' ? acc + m.amountPaise : acc, 0);
  const vaultAmountPaise = contract?.vaultAmountPaise || timelineMilestones.reduce((acc, m) => (m.status === 'funded_in_vault' || m.status === 'submitted') ? acc + m.amountPaise : acc, 0);
  
  const completedCount = timelineMilestones.filter(m => m.status === 'approved_released').length;
  const progressPercent = timelineMilestones.length > 0 ? Math.round((completedCount / timelineMilestones.length) * 100) : 0;
  
  // Find current active milestone
  const currentActiveMilestone = timelineMilestones.find(m => 
    m.status === 'submitted' || m.status === 'in_progress' || m.status === 'funded_in_vault' || m.status === 'revision_requested'
  ) || timelineMilestones[0];

  const handleOpenSubmitDeliverable = (mId: string) => {
    setActiveMilestoneId(mId);
    setDeliverableUrl('');
    setDeliverableNotes('');
    setIsSubmitModalOpen(true);
  };

  const handleDeliverableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contract || !activeMilestoneId || !deliverableUrl.trim()) {
      showToast('Missing URL', 'Please provide a valid preview link or GitHub URL.', 'warning');
      return;
    }
    submitMilestoneDeliverable(contract.id, activeMilestoneId, deliverableUrl, deliverableNotes);
    setIsSubmitModalOpen(false);
  };

  const handleApproveMilestone = (mId: string) => {
    if (!contract) return;
    approveAndReleaseMilestone(contract.id, mId);
  };

  const handleOpenRevisionModal = (mId: string) => {
    setActiveMilestoneId(mId);
    setRevisionNotes('');
    setIsRevisionModalOpen(true);
  };

  const handleSendRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contract || !activeMilestoneId || !revisionNotes.trim()) {
      showToast('Missing Feedback', 'Please provide specific feedback for revision.', 'warning');
      return;
    }
    requestMilestoneRevision(contract.id, activeMilestoneId, revisionNotes);
    setIsRevisionModalOpen(false);
  };

  const handleFundMilestone = (mId: string) => {
    if (!contract) return;
    fundMilestoneInVault(contract.id, mId, 'UPI');
  };

  const getStatusBadge = (status: MilestoneStatus) => {
    switch (status) {
      case 'approved_released':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Released & Approved</span>
          </span>
        );
      case 'submitted':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
            <FileCheck2 className="w-3 h-3 text-indigo-600 animate-pulse" />
            <span>Under Client Review</span>
          </span>
        );
      case 'funded_in_vault':
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded">
            <Clock className="w-3 h-3 text-sky-600" />
            <span>In Progress · Vault Funded</span>
          </span>
        );
      case 'revision_requested':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            <AlertCircle className="w-3 h-3 text-amber-600" />
            <span>Revision Requested</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
            <Lock className="w-3 h-3 text-slate-400" />
            <span>Upcoming Milestone</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Component Header Strip */}
      <div className="p-6 border-b border-slate-100 bg-gradient-to-b from-slate-50/80 to-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <span className="font-semibold text-indigo-600 uppercase tracking-wider">
                Verifiable Project Transparency
              </span>
              <span>·</span>
              <span className="flex items-center gap-1 text-slate-600">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Project Vault™ Protected</span>
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              Milestone Execution Timeline & Deadlines
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Track delivery checkpoints, review verification artifacts, and monitor RBI-regulated vault releases in real time.
            </p>
          </div>

          {/* View Mode Toggle Controls */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start sm:self-auto border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('visual')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'visual'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Visual Roadmap
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Deadlines Table
            </button>
          </div>
        </div>

        {/* Progress & Financial Telemetry Strip */}
        <div className="mt-6 pt-5 border-t border-slate-200/70 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          {/* Metric 1: Overall Progress */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span>Overall Progress</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-600 to-emerald-600 transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-500 block">
              {completedCount} of {timelineMilestones.length} milestones signed off
            </span>
          </div>

          {/* Metric 2: Paid & Released */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
            <span className="text-slate-500 block">Released to Freelancer</span>
            <div className="text-base font-mono font-bold text-emerald-700 tabular-nums">
              ₹{(releasedAmountPaise / 100).toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500 block">Settled via Instant UPI/IMPS</span>
          </div>

          {/* Metric 3: Secured in Vault */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
            <span className="text-slate-500 block">Secured in Project Vault</span>
            <div className="text-base font-mono font-bold text-indigo-700 tabular-nums">
              ₹{(vaultAmountPaise / 100).toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-slate-500 block">Locked until milestone approval</span>
          </div>

          {/* Metric 4: Next Deadline / Active Focus */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
            <span className="text-slate-500 block">Current Active Target</span>
            <div className="text-xs font-bold text-slate-900 truncate">
              {currentActiveMilestone ? currentActiveMilestone.dueDate : 'All Targets Completed'}
            </div>
            <span className="text-[11px] text-indigo-600 font-semibold block truncate">
              {currentActiveMilestone ? currentActiveMilestone.title : 'Project Delivered'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6">
        {viewMode === 'visual' ? (
          /* Visual Stepper / Interactive Timeline */
          <div className="space-y-6">
            <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
              {timelineMilestones.map((milestone, idx) => {
                const isApproved = milestone.status === 'approved_released';
                const isSubmitted = milestone.status === 'submitted';
                const isInProgress = milestone.status === 'in_progress' || milestone.status === 'funded_in_vault';
                const isRevision = milestone.status === 'revision_requested';

                return (
                  <div key={milestone.id || idx} className="relative group">
                    {/* Stepper Node Marker */}
                    <div className={`absolute -left-6 sm:-left-8 top-1.5 w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                      isApproved
                        ? 'bg-emerald-600 border-white text-white shadow-xs'
                        : isSubmitted
                        ? 'bg-indigo-600 border-white text-white shadow-xs ring-2 ring-indigo-200'
                        : isRevision
                        ? 'bg-amber-500 border-white text-white shadow-xs'
                        : isInProgress
                        ? 'bg-sky-500 border-white text-white shadow-xs'
                        : 'bg-white border-slate-300 text-slate-400'
                    }`}>
                      {isApproved ? (
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : isSubmitted ? (
                        <FileCheck2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse" />
                      ) : isRevision ? (
                        <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : isInProgress ? (
                        <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : (
                        <span className="text-[10px] sm:text-xs font-mono font-bold">{idx + 1}</span>
                      )}
                    </div>

                    {/* Milestone Card Body */}
                    <div className={`p-5 rounded-xl border transition-all ${
                      isSubmitted
                        ? 'bg-indigo-50/40 border-indigo-200 shadow-2xs'
                        : isApproved
                        ? 'bg-white border-slate-200'
                        : isRevision
                        ? 'bg-amber-50/30 border-amber-200'
                        : isInProgress
                        ? 'bg-sky-50/30 border-sky-200'
                        : 'bg-slate-50/50 border-slate-200 text-slate-600'
                    }`}>
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 max-w-xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono font-bold text-slate-400">
                              0{idx + 1}.
                            </span>
                            <h3 className="text-sm font-bold text-slate-900">
                              {milestone.title}
                            </h3>
                            {getStatusBadge(milestone.status)}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {milestone.description}
                          </p>
                        </div>

                        {/* Amount & Deadline Tag */}
                        <div className="text-left sm:text-right shrink-0 space-y-0.5">
                          {milestone.amountPaise > 0 && (
                            <div className="font-mono font-bold text-sm text-slate-900 tabular-nums">
                              ₹{(milestone.amountPaise / 100).toLocaleString('en-IN')}
                            </div>
                          )}
                          <div className="flex items-center sm:justify-end gap-1 text-[11px] text-slate-500 font-medium">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{milestone.dueDate}</span>
                          </div>
                        </div>
                      </div>

                      {/* Deliverable Link & Artifacts (if available) */}
                      {milestone.deliverableUrl && (
                        <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-700">Verification URL:</span>
                            <a 
                              href={milestone.deliverableUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium underline break-all"
                            >
                              <span>{milestone.deliverableUrl}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </div>
                          {milestone.submittedAt && (
                            <span className="text-[11px] text-slate-400">
                              Submitted: {milestone.submittedAt}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Deliverable Notes */}
                      {milestone.deliverableNotes && (
                        <div className="mt-2 text-xs bg-white p-3 rounded-lg border border-slate-200/80 text-slate-600 space-y-1">
                          <span className="font-semibold text-slate-800 block text-[11px]">Developer Notes:</span>
                          <p className="leading-relaxed whitespace-pre-line text-[11px]">{milestone.deliverableNotes}</p>
                        </div>
                      )}

                      {/* Revision Feedback callout */}
                      {milestone.status === 'revision_requested' && milestone.revisionNotes && (
                        <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs space-y-1 text-amber-900">
                          <span className="font-bold flex items-center gap-1.5 text-[11px]">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Client Revision Feedback:</span>
                          </span>
                          <p className="text-slate-700 italic text-[11px]">"{milestone.revisionNotes}"</p>
                        </div>
                      )}

                      {/* Interactive Actions Strip (contextual by user role & milestone state) */}
                      {contract && (
                        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            {milestone.releasedAt ? (
                              <span className="text-emerald-700 font-medium flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Funds released: {milestone.releasedAt}</span>
                              </span>
                            ) : milestone.status === 'funded_in_vault' ? (
                              <span className="text-indigo-700 font-medium flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" />
                                <span>Secured in Vault</span>
                              </span>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-2">
                            {/* CLIENT ACTIONS */}
                            {currentUser?.role === 'client' && (
                              <>
                                {milestone.status === 'submitted' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenRevisionModal(milestone.id)}
                                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                                    >
                                      Request Adjustment
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleApproveMilestone(milestone.id)}
                                      className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-2xs flex items-center gap-1.5"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Approve & Release ₹{(milestone.amountPaise / 100).toLocaleString('en-IN')}</span>
                                    </button>
                                  </>
                                )}

                                {milestone.status === 'proposed' && (
                                  <button
                                    type="button"
                                    onClick={() => handleFundMilestone(milestone.id)}
                                    className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-2xs flex items-center gap-1.5"
                                  >
                                    <CreditCard className="w-3.5 h-3.5" />
                                    <span>Fund Milestone in Vault (₹{(milestone.amountPaise / 100).toLocaleString('en-IN')})</span>
                                  </button>
                                )}
                              </>
                            )}

                            {/* FREELANCER ACTIONS */}
                            {currentUser?.role === 'freelancer' && (
                              <>
                                {(milestone.status === 'funded_in_vault' || milestone.status === 'in_progress' || milestone.status === 'revision_requested') && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenSubmitDeliverable(milestone.id)}
                                    className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-2xs flex items-center gap-1.5"
                                  >
                                    <FileCheck2 className="w-3.5 h-3.5" />
                                    <span>{milestone.status === 'revision_requested' ? 'Submit Revised Work' : 'Submit Milestone Deliverables'}</span>
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* High-Density Tabular View */
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Milestone Title & Scope</th>
                  <th className="py-3 px-4">Target Deadline</th>
                  <th className="py-3 px-4 text-right">Milestone Amount</th>
                  <th className="py-3 px-4">Current Status</th>
                  <th className="py-3 px-4 text-right">Deliverables</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {timelineMilestones.map((m, idx) => (
                  <tr key={m.id || idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-400">
                      0{idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{m.title}</div>
                      <div className="text-[11px] text-slate-500 max-w-sm truncate">{m.description}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 font-medium">
                      {m.dueDate}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {m.amountPaise > 0 ? `₹${(m.amountPaise / 100).toLocaleString('en-IN')}` : 'Included'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {getStatusBadge(m.status)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {m.deliverableUrl ? (
                        <a
                          href={m.deliverableUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium underline"
                        >
                          <span>Review Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Pending delivery</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Regulatory Guarantee */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              All milestone funds are held in RBI-licensed nodal protected accounts with automated TDS Section 194-O computation.
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              const conv = conversations.find(c => c.projectId === project.id);
              if (conv) {
                navigate('messages', { conversationId: conv.id });
              } else {
                const targetFreelancerId = contract?.freelancerId || project.assignedFreelancerId;
                if (!targetFreelancerId) {
                  navigate('messages');
                  return;
                }
                const convId = createOrOpenConversation(targetFreelancerId, project.id);
                navigate('messages', { conversationId: convId });
              }
            }}
            className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-semibold"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Discuss Milestones in Project Chat</span>
          </button>
        </div>
      </div>

      {/* MODAL 1: Freelancer Submit Milestone Deliverable */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Submit Milestone Deliverables</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setIsSubmitModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600 leading-relaxed">
              Provide your staging deployment, pull request, or verification link. The client will review your submission before releasing vault funds.
            </p>

            <form onSubmit={handleDeliverableSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Deliverable or Staging URL <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  value={deliverableUrl}
                  onChange={(e) => setDeliverableUrl(e.target.value)}
                  placeholder="https://staging.app.domain.com or https://github.com/org/repo"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Verification Notes & Test Instructions <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={deliverableNotes}
                  onChange={(e) => setDeliverableNotes(e.target.value)}
                  placeholder="Explain what was accomplished in this milestone, how to test the endpoints, and test credentials if required..."
                  className="w-full p-3 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="px-4 py-2 font-medium text-slate-600 hover:text-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs flex items-center gap-1.5"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Send for Client Review</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Client Request Adjustment / Revision */}
      {isRevisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-sm">Request Milestone Adjustments</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setIsRevisionModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600 leading-relaxed">
              Specify what needs adjusting or testing prior to authorizing milestone payout disbursement:
            </p>

            <form onSubmit={handleSendRevision} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Specific Revision Notes <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  placeholder="e.g. Please ensure that Redis cache eviction fires on webhook payload retries..."
                  className="w-full p-3 border border-slate-300 rounded-lg text-xs bg-white focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRevisionModalOpen(false)}
                  className="px-4 py-2 font-medium text-slate-600 hover:text-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors shadow-xs"
                >
                  Submit Revision Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
