import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SmartBidAuctionModal } from '../components/SmartBidAuctionModal';
import { AskQuestionModal } from '../components/AskQuestionModal';
import { ReportProjectModal } from '../components/ReportProjectModal';
import { ProjectMilestoneTimeline } from '../components/ProjectMilestoneTimeline';
import { 
  ShieldCheck, 
  Clock, 
  IndianRupee, 
  CheckCircle2, 
  Lock, 
  TrendingDown, 
  ArrowLeft, 
  Send, 
  HelpCircle, 
  Bookmark, 
  Flag, 
  Calendar, 
  Building, 
  User, 
  MessageSquare,
  ExternalLink,
  Zap,
  FolderArchive,
  Download,
  AlertCircle,
  FileCheck2,
  ThumbsUp,
  X,
  FileText,
  Activity,
  Bug,
  Briefcase
} from 'lucide-react';
import { WorkDeliveryTrackerModal } from '../components/WorkDeliveryTrackerModal';

interface ProjectDetailViewProps {
  projectId: string;
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ projectId, navigate }) => {
  const { 
    projects, 
    contracts,
    proposals, 
    submitProposal, 
    currentUser, 
    conversations, 
    createOrOpenConversation, 
    showToast,
    claimDirectTask,
    submitDirectWork,
    approveDirectWorkAndReleasePayment,
    requestDirectWorkRevision,
    openAuthModal
  } = useApp();

  const project = projects.find(p => p.id === projectId) || projects[0];
  const activeContract = project ? contracts.find(c => c.projectId === project.id) : undefined;

  // Proposal Submission Form state (for Bidding Projects)
  const [proposedAmountINR, setProposedAmountINR] = useState<number>(project?.budgetMinINR || 0);
  const [deliveryDays, setDeliveryDays] = useState<number>(project?.deadlineDays || 14);
  const [coverLetter, setCoverLetter] = useState<string>('');
  const [alternativeApproach, setAlternativeApproach] = useState<string>('');
  const [milestones, setMilestones] = useState([
    { title: 'Architecture, DB Schema & API Setup', description: 'Core models & endpoints', amountINR: Math.round((project?.budgetMinINR || 0) * 0.4), durationDays: 7 },
    { title: 'Core Features & Front-end Integration', description: 'User interfaces & flows', amountINR: Math.round((project?.budgetMinINR || 0) * 0.4), durationDays: 10 },
    { title: 'QA Testing, Security Review & Deployment', description: 'Staging verification & docs', amountINR: Math.round((project?.budgetMinINR || 0) * 0.2), durationDays: 5 }
  ]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [isAuctionModalOpen, setIsAuctionModalOpen] = useState<boolean>(false);
  const [saved, setSaved] = useState(false);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Direct Work Submission Form State (for Direct Tasks - Zero Bidding)
  const [directDeliverableUrl, setDirectDeliverableUrl] = useState('');
  const [directArchiveName, setDirectArchiveName] = useState('');
  const [directNotes, setDirectNotes] = useState('');
  const [isDirectSubmitting, setIsDirectSubmitting] = useState(false);
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [revisionNotesInput, setRevisionNotesInput] = useState('');
  const [isTrackerModalOpen, setIsTrackerModalOpen] = useState(false);

  if (!project) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto">
          <Briefcase className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Project Not Found</h2>
        <p className="text-xs text-slate-600">
          This project is no longer available or has not been posted yet. Browse live projects on SCALIA.
        </p>
        <button
          type="button"
          onClick={() => navigate('projects')}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
        >
          Browse Projects
        </button>
      </div>
    );
  }

  const isDirectTask = project.workType === 'direct_task';
  const fixedPayout = project.fixedPriceINR || project.budgetMaxINR || 5000;
  const projectProposals = proposals.filter(p => p.projectId === project.id);
  const hasUserAlreadyBid = projectProposals.some(p => currentUser && p.freelancerId === currentUser.id);

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('freelancer');
      showToast('Sign In Required', 'Please sign in to submit a proposal.', 'info');
      return;
    }
    if (!coverLetter.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      submitProposal({
        projectId: project.id,
        freelancerId: currentUser.id,
        freelancerName: currentUser.name,
        freelancerAvatar: currentUser.avatar,
        freelancerTitle: currentUser.title,
        kaamScore: 0,
        proposedAmountINR: Number(proposedAmountINR),
        deliveryTimelineDays: Number(deliveryDays),
        coverLetter,
        portfolioSamples: ['Sample Production Architecture'],
        milestones,
        isAuctionBid: false,
        alternativeApproach
      });
      setIsSubmitting(false);
      setSubmitSuccess(true);
    }, 800);
  };

  const handleDirectWorkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directDeliverableUrl.trim() || !directNotes.trim()) {
      showToast('Missing Deliverables', 'Please provide a staging/repo link and brief notes.', 'warning');
      return;
    }

    setIsDirectSubmitting(true);
    setTimeout(() => {
      submitDirectWork(project.id, {
        deliverableUrl: directDeliverableUrl,
        archiveFileName: directArchiveName || 'work-deliverables.zip',
        notes: directNotes
      });
      setIsDirectSubmitting(false);
      setDirectDeliverableUrl('');
      setDirectArchiveName('');
      setDirectNotes('');
    }, 600);
  };

  const handleApproveWork = () => {
    approveDirectWorkAndReleasePayment(project.id);
  };

  const handleSendRevision = () => {
    if (!revisionNotesInput.trim()) {
      showToast('Adjustment Notes Required', 'Please specify the changes needed.', 'warning');
      return;
    }
    requestDirectWorkRevision(project.id, revisionNotesInput);
    setIsRevisionModalOpen(false);
    setRevisionNotesInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => navigate('projects')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Projects Directory</span>
        </button>
      </div>

      {/* ASSIGNED PROJECT WORK TRACKER BANNER */}
      {activeContract && (
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0 border border-indigo-400/30">
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-400/30">
                  {activeContract.projectWorkRef || `PRJ-${activeContract.id.replace('cnt-', '')}92`}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-400 text-slate-950">
                  Assigned Work in Execution
                </span>
                {(activeContract.activeBlockerCount || 0) > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950 animate-pulse flex items-center gap-1">
                    <Bug className="w-2.5 h-2.5" />
                    <span>{activeContract.activeBlockerCount} Blocker Needs Input</span>
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-white mt-1">
                Assigned Freelancer: {activeContract.freelancerName} · Progress: {activeContract.workProgressPercent || 85}%
              </h3>
              {activeContract.currentWorkFocus && (
                <p className="text-xs text-slate-300 mt-0.5 italic line-clamp-1">
                  Current Focus: {activeContract.currentWorkFocus}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsTrackerModalOpen(true)}
            className="px-5 py-2.5 font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-all flex items-center gap-2 shrink-0 shadow-xs text-xs"
            title="Open assigned project work execution tracker"
          >
            <Activity className="w-4 h-4 text-slate-950" />
            <span>Track Work ➜</span>
          </button>
        </div>
      )}

      {/* Main Grid: Left Detailed Brief + Right Client Summary & Action Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Project Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-8 bg-white rounded-xl border border-slate-200 shadow-xs space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span>{project.category}</span>
                <span>·</span>
                <span>{project.subcategory || 'Specialized Work'}</span>
                <span>·</span>
                <span>Posted {project.createdAt}</span>
                {isDirectTask && (
                  <>
                    <span>·</span>
                    <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold rounded flex items-center gap-1">
                      <Zap className="w-3 h-3 text-indigo-600" />
                      <span>Direct Work · No Bidding</span>
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {project.title}
              </h1>
            </div>

            {/* Direct Work Banner Highlight if active */}
            {isDirectTask && (
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-indigo-950">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-indigo-900 text-sm">Direct Work Order · Zero Bidding Required</span>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                        100% Vault Funded
                      </span>
                    </div>
                    <p className="text-slate-600 mt-0.5 text-xs">
                      No proposal competition or bidding delays. Complete the deliverables described below, submit your finished work package, and client releases payment upon review.
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0 bg-white sm:bg-transparent p-2.5 sm:p-0 rounded-lg border sm:border-0 border-indigo-200">
                  <span className="text-[11px] text-slate-500 block">Fixed Payout:</span>
                  <span className="text-xl font-mono font-black text-indigo-700">
                    ₹{fixedPayout.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 divide-x divide-slate-200 bg-slate-50 rounded-lg border border-slate-200 p-3 text-xs">
              <div className="px-3">
                <span className="text-slate-500">
                  {isDirectTask ? 'Fixed Payout (INR)' : 'Budget (INR)'}
                </span>
                <p className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                  {isDirectTask ? `₹${fixedPayout.toLocaleString('en-IN')}` : `₹${project.budgetMinINR.toLocaleString('en-IN')} - ₹${project.budgetMaxINR.toLocaleString('en-IN')}`}
                </p>
                <span className="text-[10px] text-indigo-700 font-semibold capitalize">
                  {isDirectTask ? '100% Vault Secured' : `${project.budgetType} Price`}
                </span>
              </div>
              <div className="px-4">
                <span className="text-slate-500">Timeline</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {project.deadlineDays} Calendar Days
                </p>
                <span className="text-[10px] text-slate-400">
                  {isDirectTask ? 'Direct turnaround' : 'Milestone-based delivery'}
                </span>
              </div>
              <div className="px-4">
                <span className="text-slate-500">Experience Desired</span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {project.experienceLevel}
                </p>
                <span className="text-[10px] text-slate-400">Verified credentials only</span>
              </div>
            </div>

            {/* Specific Deliverables Checklist (if defined) */}
            {project.deliverableRequirements && project.deliverableRequirements.length > 0 && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider block">
                  Mandatory Deliverables Required for Sign-Off
                </span>
                <div className="space-y-1.5">
                  {project.deliverableRequirements.map((req, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Full Brief Body */}
            <div>
              <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-2">Work Instructions & Brief</h2>
              <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line space-y-2">
                {project.description}
              </div>
            </div>

            {/* Required Skills */}
            <div>
              <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-2">Required Skills & Tools</h2>
              <div className="flex flex-wrap gap-2">
                {project.skills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-800 font-medium rounded text-xs border border-slate-200">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Live Reverse Auction Banner if active */}
            {!isDirectTask && project.biddingMode === 'auction' && project.auctionSettings && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-sm">
                    <TrendingDown className="w-4 h-4 text-emerald-600" />
                    <span>SmartBid™ Competitive Reverse Auction Active</span>
                  </div>
                  <p className="text-xs text-emerald-700 mt-1">
                    Current lowest bid is ₹{project.auctionSettings.lowestCurrentBidINR.toLocaleString('en-IN')}. Protected floor is ₹{project.auctionSettings.floorPriceINR.toLocaleString('en-IN')}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAuctionModalOpen(true)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors shadow-xs shrink-0"
                >
                  Join Auction
                </button>
              </div>
            )}
          </div>

          {/* Visual Project Timeline & Milestone Progress Tracker */}
          <ProjectMilestoneTimeline 
            project={project} 
            contract={activeContract} 
            navigate={navigate} 
          />

          {/* ============================================================ */}
          {/* SECTION A: DIRECT WORK SUBMISSION & REVIEW HUB (NO BIDDING) */}
          {/* ============================================================ */}
          {isDirectTask ? (
            <div className="p-8 bg-white rounded-xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-indigo-600" />
                    <span>Direct Work Portal (No Bidding Required)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Execute the required tasks, provide your deliverable link/files, and obtain instant payment release.
                  </p>
                </div>

                {/* Status Badge */}
                {project.directSubmission ? (
                  <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                    project.directSubmission.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : project.directSubmission.status === 'revision_requested'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                  }`}>
                    {project.directSubmission.status === 'approved' 
                      ? 'Approved & Released' 
                      : project.directSubmission.status === 'revision_requested'
                      ? 'Revision Requested'
                      : 'Under Client Review'}
                  </span>
                ) : project.status === 'in_progress' ? (
                  <span className="px-2.5 py-1 rounded text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    In Progress · Claimed
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Open for Direct Submission
                  </span>
                )}
              </div>

              {/* Sub-Card 1: Display Submitted Deliverable Package (if already submitted) */}
              {project.directSubmission && (
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4 text-xs">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={project.directSubmission.freelancerAvatar}
                        alt={project.directSubmission.freelancerName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-300"
                      />
                      <div>
                        <span className="font-bold text-slate-900 text-sm block">
                          {project.directSubmission.freelancerName}
                        </span>
                        <span className="text-slate-500 text-[11px]">
                          Submitted {project.directSubmission.submittedAt}
                        </span>
                      </div>
                    </div>

                    <span className="font-mono font-bold text-indigo-700 text-sm">
                      ₹{fixedPayout.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    <span className="font-semibold text-slate-800 block">Deliverable Verification Link:</span>
                    <a
                      href={project.directSubmission.deliverableUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-semibold underline break-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{project.directSubmission.deliverableUrl}</span>
                    </a>
                  </div>

                  {project.directSubmission.archiveFileName && (
                    <div className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <FolderArchive className="w-4 h-4 text-indigo-600" />
                        <span className="font-medium text-slate-800">{project.directSubmission.archiveFileName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => showToast('Downloading Package', `Fetching ${project.directSubmission?.archiveFileName}...`, 'info')}
                        className="p-1 text-slate-600 hover:text-indigo-600 flex items-center gap-1"
                        title="Download archive"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span className="text-[11px]">Download</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="font-semibold text-slate-800 block">Deliverable & Testing Notes:</span>
                    <p className="text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-200 whitespace-pre-line">
                      {project.directSubmission.notes}
                    </p>
                  </div>

                  {/* If revision was requested, display the revision feedback */}
                  {project.directSubmission.status === 'revision_requested' && project.directSubmission.revisionNotes && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1 text-amber-900">
                      <span className="font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Adjustment Requested by Client:</span>
                      </span>
                      <p className="text-slate-700 italic">
                        "{project.directSubmission.revisionNotes}"
                      </p>
                    </div>
                  )}

                  {/* Actions for CLIENT viewing submitted work */}
                  {currentUser?.role === 'client' && project.directSubmission.status === 'submitted' && (
                    <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsRevisionModalOpen(true)}
                        className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors"
                      >
                        Request Minor Adjustments
                      </button>
                      <button
                        type="button"
                        onClick={handleApproveWork}
                        className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve & Release ₹{fixedPayout.toLocaleString('en-IN')}</span>
                      </button>
                    </div>
                  )}

                  {/* If approved, show release verification */}
                  {project.directSubmission.status === 'approved' && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Work has been verified and ₹{fixedPayout.toLocaleString('en-IN')} released to {project.directSubmission.freelancerName}.
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-Card 2: Submission Form for Freelancer / Sign-in prompt for guest */}
              {(!project.directSubmission || project.directSubmission.status === 'revision_requested') && (
                <div className="space-y-4">
                  {!currentUser ? (
                    <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Sign in as Freelancer to Submit Completed Work</h3>
                        <p className="text-xs text-slate-600 max-w-md mx-auto mt-1">
                          This is a verified Direct Work order with ₹{fixedPayout.toLocaleString('en-IN')} guaranteed in protected vault. No bidding required. Sign in or create an account to submit your deliverable package.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openAuthModal('freelancer')}
                        className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
                      >
                        <span>Sign In as Freelancer</span>
                      </button>
                    </div>
                  ) : currentUser.role === 'freelancer' ? (
                    <form onSubmit={handleDirectWorkSubmit} className="space-y-4 text-xs">
                      <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-1">
                        <span className="font-bold text-indigo-950 block">
                          {project.directSubmission?.status === 'revision_requested' 
                            ? 'Submit Updated Deliverables Package' 
                            : 'Ready to Submit Completed Work?'}
                        </span>
                        <p className="text-slate-600 text-[11px]">
                          Enter your deliverable links (GitHub PR, Figma file, Staging URL, or Google Drive) and notes. Client will inspect and release your payout.
                        </p>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Deliverable Staging / Repo / Figma URL <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={directDeliverableUrl}
                          onChange={(e) => setDirectDeliverableUrl(e.target.value)}
                          placeholder="https://github.com/... or https://figma.com/... or https://staging.myapp.in"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Deliverables ZIP Package Name (Optional)
                        </label>
                        <input
                          type="text"
                          value={directArchiveName}
                          onChange={(e) => setDirectArchiveName(e.target.value)}
                          placeholder="e.g. project-solution-v1.zip"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Execution Summary & Verification Instructions <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={directNotes}
                          onChange={(e) => setDirectNotes(e.target.value)}
                          placeholder="Explain what was implemented, files modified, and step-by-step instructions for the client to verify..."
                          className="w-full p-3 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 bg-white resize-none"
                        />
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 font-mono">
                          You receive: ₹{Math.round(fixedPayout * 0.94).toLocaleString('en-IN')} net upon approval (5% fee & 1% TDS).
                        </span>

                        <button
                          type="submit"
                          disabled={isDirectSubmitting}
                          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isDirectSubmitting ? 'Submitting Work...' : 'Submit Completed Work'}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 space-y-2">
                      <p>
                        You are viewing this Direct Work order as client <strong className="text-slate-900">{currentUser.name}</strong>.
                      </p>
                      <p className="text-slate-500 text-[11px]">
                        Sign in with a verified freelancer account to claim this direct work order and submit deliverables.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (project.status === 'in_progress' || activeContract) ? (
            /* ============================================================ */
            /* SECTION B: ONGOING ENGAGEMENT & CONTRACT EXECUTION HUB */
            /* ============================================================ */
            <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <h2 className="text-base font-bold text-slate-900">
                    Active Engagement & Contract Execution
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded text-xs font-mono font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200">
                  Contract #{activeContract?.id || project.id}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                This project has been awarded and is currently under active milestone execution. Milestone deadlines, deliverable review links, and vault payments are managed via the visual timeline above.
              </p>

              {(activeContract?.freelancerName || project.assignedFreelancerName) && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeContract?.freelancerAvatar || project.assignedFreelancerAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                      alt={activeContract?.freelancerName || project.assignedFreelancerName || 'Freelancer'}
                      className="w-10 h-10 rounded-full object-cover border border-slate-300"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {activeContract?.freelancerName || project.assignedFreelancerName}
                        </span>
                        <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded">
                          Assigned Freelancer
                        </span>
                      </div>
                      <span className="text-slate-500 text-xs block">
                        Direct Vault Contract
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        const conv = conversations.find(c => c.projectId === project.id);
                        if (conv) {
                          navigate('messages', { conversationId: conv.id });
                        } else {
                          const targetFreelancerId = activeContract?.freelancerId || project.assignedFreelancerId;
                          if (!targetFreelancerId) {
                            showToast('No Freelancer Assigned', 'A freelancer must be assigned before opening project chat.', 'info');
                            return;
                          }
                          const convId = createOrOpenConversation(targetFreelancerId, project.id);
                          navigate('messages', { conversationId: convId });
                        }
                      }}
                      className="px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Project Messenger</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ============================================================ */
            /* SECTION B: PROPOSAL BIDDING SUBMISSION (STANDARD BIDDING) */
            /* ============================================================ */
            <div className="p-8 bg-white rounded-xl border border-slate-200 shadow-xs space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {hasUserAlreadyBid ? 'Your Proposal has been Submitted' : 'Submit a SmartBid Proposal'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Include your proposed milestones, delivery plan, and any alternative approach suggestions.
                </p>
              </div>

              {submitSuccess ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h3 className="text-sm font-bold text-emerald-900">Proposal Submitted Successfully!</h3>
                  <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                    The client has been notified. You can track this proposal and collaborate directly from your Freelancer Dashboard.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('dashboard-freelancer')}
                      className="px-4 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 rounded-md transition-colors"
                    >
                      Go to My Proposals
                    </button>
                  </div>
                </div>
              ) : !currentUser ? (
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Sign in to Submit a Proposal</h3>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto mt-1">
                      Create a free freelancer account or log in with our demo profile to submit your delivery plan, milestones, and proposal for this project.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuthModal('freelancer')}
                    className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
                  >
                    <span>Log In to Submit Proposal</span>
                  </button>
                </div>
              ) : currentUser.role === 'client' ? (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                  You are currently signed in as client <span className="font-semibold text-slate-900">{currentUser.name}</span>. Switch to a Freelancer profile using the top navigation bar to test submitting proposals.
                </div>
              ) : (
                <form onSubmit={handleSubmitProposal} className="space-y-5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Proposed Project Price (₹ INR)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-400 font-mono">₹</span>
                        <input
                          type="number"
                          required
                          min={5000}
                          value={proposedAmountINR}
                          onChange={(e) => setProposedAmountINR(Number(e.target.value))}
                          className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-md font-mono text-xs font-bold focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 mt-1 block">
                        Client will pay 0% fees; you receive ₹{Math.round(proposedAmountINR * 0.94).toLocaleString('en-IN')} net after 5% fee & 1% TDS.
                      </span>
                    </div>

                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Total Delivery Duration (Days)</label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={deliveryDays}
                        onChange={(e) => setDeliveryDays(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs font-medium focus:ring-1 focus:ring-indigo-500 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Cover Letter & Relevant Track Record</label>
                    <textarea
                      rows={4}
                      required
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Introduce your relevant experience, technical stack choices, and how you will meet the requirements on time..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Alternative Approach / Technical Value Add (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={alternativeApproach}
                      onChange={(e) => setAlternativeApproach(e.target.value)}
                      placeholder="e.g., I recommend using SQLite offline caching for delivery fleet apps so orders don't get lost in basements..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  {/* Milestones list */}
                  <div>
                    <label className="block font-medium text-slate-700 mb-1.5">Proposed Milestones for Project Vault</label>
                    <div className="space-y-2">
                      {milestones.map((m, idx) => (
                        <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                          <div>
                            <span className="font-semibold text-slate-900">0{idx + 1}. {m.title}</span>
                            <span className="text-slate-500 text-[11px] block">{m.durationDays} days duration</span>
                          </div>
                          <span className="font-mono font-bold text-slate-800">₹{m.amountINR.toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-2 shadow-xs disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Submitting Proposal...' : 'Submit SmartBid Proposal'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right Col: Client Verification & Actions Sidebar */}
        <div className="space-y-6">
          {/* Client Card */}
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">About the Client</h3>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-sm">
                <Building className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <span className="font-bold text-slate-900 text-sm block">{project.clientCompany}</span>
                <span className="text-slate-500 text-[11px]">{project.clientName}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>GSTIN & Identity Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Payment Verified · ₹{project.clientSpendINR.toLocaleString('en-IN')} Total Spend</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Based in {project.clientLocation}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-500">
              <span>Client Rating</span>
              <span className="font-mono font-bold text-amber-600">★ {project.clientRating} / 5.0</span>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  openAuthModal();
                  showToast('Sign In Required', 'Please sign in to message the client.', 'info');
                  return;
                }
                const conv = conversations.find(c => c.projectId === project.id);
                if (conv) {
                  navigate('messages', { conversationId: conv.id });
                } else {
                  const targetFreelancerId = currentUser.role === 'freelancer'
                    ? currentUser.id
                    : (activeContract?.freelancerId || project.assignedFreelancerId);
                  if (!targetFreelancerId) {
                    showToast('Chat Unavailable', 'Sign in as a freelancer or assign a freelancer to start messaging.', 'info');
                    return;
                  }
                  const convId = createOrOpenConversation(targetFreelancerId, project.id);
                  navigate('messages', { conversationId: convId });
                }
              }}
              className="w-full py-2 px-3 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center gap-1.5 font-medium text-slate-700 shadow-2xs"
            >
              <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
              <span>Message Client directly</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextState = !saved;
                setSaved(nextState);
                showToast(
                  nextState ? 'Project Bookmarked' : 'Removed from Bookmarks',
                  nextState ? `Saved "${project.title.slice(0, 40)}..." for future reference.` : 'Project removed from your saved list.',
                  'info'
                );
              }}
              className="w-full py-2 px-3 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center gap-1.5 font-medium text-slate-700"
            >
              <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-indigo-600 text-indigo-600' : ''}`} />
              <span>{saved ? 'Saved in My Bookmarks' : 'Save Project'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsQuestionModalOpen(true)}
              className="w-full py-2 px-3 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center gap-1.5 font-medium text-slate-700"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Ask Client a Public Question</span>
            </button>

            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="w-full py-1.5 px-3 text-slate-400 hover:text-rose-600 transition-colors flex items-center justify-center gap-1.5 text-[11px]"
            >
              <Flag className="w-3 h-3" />
              <span>Report this Project</span>
            </button>
          </div>
        </div>
      </div>

      {/* Revision Request Modal (for Client on Direct Work) */}
      {isRevisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-sm">Request Adjustments on Deliverable</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setIsRevisionModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600">
              Explain clearly what needs adjusting or fixing before approving the ₹{fixedPayout.toLocaleString('en-IN')} payout release:
            </p>

            <textarea
              rows={4}
              value={revisionNotesInput}
              onChange={(e) => setRevisionNotesInput(e.target.value)}
              placeholder="e.g. Please verify that the webhook signature matches raw body without JSON mutation in Jest test case #3..."
              className="w-full p-3 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 bg-white resize-none"
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRevisionModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendRevision}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-sm"
              >
                Send Adjustment Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SmartBid Auction Modal */}
      {isAuctionModalOpen && (
        <SmartBidAuctionModal
          project={project}
          isOpen={isAuctionModalOpen}
          onClose={() => setIsAuctionModalOpen(false)}
        />
      )}

      {/* Ask Question Modal */}
      {isQuestionModalOpen && (
        <AskQuestionModal
          projectTitle={project.title}
          projectId={project.id}
          isOpen={isQuestionModalOpen}
          onClose={() => setIsQuestionModalOpen(false)}
        />
      )}

      {/* Report Project Modal */}
      {isReportModalOpen && (
        <ReportProjectModal
          projectTitle={project.title}
          projectId={project.id}
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
        />
      )}

      {/* Assigned Project Work Tracker Modal */}
      {activeContract && (
        <WorkDeliveryTrackerModal
          isOpen={isTrackerModalOpen}
          onClose={() => setIsTrackerModalOpen(false)}
          initialContractId={activeContract.id}
          navigate={navigate}
        />
      )}
    </div>
  );
};
