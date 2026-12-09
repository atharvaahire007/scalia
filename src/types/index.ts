export type UserRole = 'freelancer' | 'client' | 'admin';

export type KycStatus = 'verified' | 'pending' | 'failed' | 'incomplete' | 'unverified' | 'in_review' | 'rejected';

export interface KycDocumentItem {
  id: string;
  name: string;
  category: 
    | 'pan' 
    | 'aadhaar' 
    | 'aadhaar_mobile_link' 
    | 'bank_proof' 
    | 'gstin' 
    | 'incorporation' 
    | 'financial_statement' 
    | 'moa_aoa' 
    | 'board_resolution' 
    | 'business_address' 
    | 'tds_declaration' 
    | 'firm_registration'
    | 'partnership_deed'
    | 'llp_agreement'
    | 'udyam'
    | 'signatory_id'
    | 'other';
  required: boolean;
  status: 'verified' | 'pending' | 'failed' | 'missing';
  fileName?: string;
  fileSize?: string;
  fileUrl?: string;
  uploadedAt?: string;
  rejectionReason?: string;
  docNumber?: string;
  notes?: string;
  source?: 'upload' | 'digilocker';
  digilockerReferenceId?: string;
  fileDataUrl?: string;
  mimeType?: string;
  driveFileId?: string;
  driveWebViewLink?: string;
  driveSyncedAt?: string;
}

export type VaultDocumentCategory = 'kyc' | 'user_data' | 'payment' | 'additional';

export interface AdminVaultDocument {
  id: string;
  title: string;
  category: VaultDocumentCategory;
  fileName: string;
  mimeType: string;
  fileSize: string;
  uploadedBy: string;
  uploadedByEmail: string;
  relatedUserId?: string;
  relatedUserName?: string;
  relatedTransactionId?: string;
  uploadedAt: string;
  notes?: string;
  fileDataUrl?: string;
  contentText?: string;
  driveFileId?: string;
  driveWebViewLink?: string;
  driveFolderName?: string;
  driveSyncedAt?: string;
  driveSharedWith?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  authProvider?: 'password' | 'google' | 'firebase';
  avatar: string;
  role: UserRole;
  title: string;
  bio: string;
  location: string;
  city?: string;
  state: string;
  phone: string;
  phoneVerified?: boolean;
  termsAcceptedAt?: string;
  termsVersion?: string;
  kaamScore?: KaamScoreBreakdown;
  panNumber?: string;
  gstNumber?: string;
  aadhaarNumber?: string;
  aadhaarMobileLinked?: boolean;
  aadhaarLinkedPhone?: string;
  digilockerLinked?: boolean;
  digilockerReferenceId?: string;
  digilockerFetchedAt?: string;
  bankName?: string;
  bankAccount?: string;
  ifscCode?: string;
  accountHolderName?: string;
  accountType?: 'savings' | 'current';
  upiId?: string;
  bankVerified?: boolean;
  bankVerifiedAt?: string;
  bankVerificationUtr?: string;
  bankVerificationAmountINR?: number;
  kycStatus: KycStatus;
  kycCompletedAlertSeen?: boolean;
  kycRejectionReason?: string;
  kycAuditNotes?: string;
  kycSubmissionDate?: string;
  kycVerifiedDate?: string;
  kycDocuments?: KycDocumentItem[];
  memberSince: string;
  // Freelancer specific details
  skills?: string[];
  experienceLevel?: string;
  hourlyRateINR?: number;
  portfolioUrl?: string;
  tdsAccepted?: boolean;
  // Client specific details
  businessType?: 'proprietorship' | 'partnership' | 'llp' | 'company';
  companyName?: string;
  cinNumber?: string;
  companySize?: string;
  industry?: string;
  companyWebsite?: string;
  billingAddress?: string;
  financialYearTurnover?: string;
  auditReportStatus?: string;
  depositFundingPreference?: string;
  // Onboarding metadata
  onboardingStage?: 'credentials' | 'role_select' | 'documents' | 'completed';
  documentsSubmitted?: boolean;
  documentFiles?: Array<{ name: string; type: string; size: string; url?: string }>;
  // Admin moderation & status
  isBlocked?: boolean;
  blockReason?: string;
  blockedAt?: string;
  accountStatus?: 'active' | 'suspended' | 'blocked';
  // Admin hierarchy & organizational tree
  adminTier?: AdminTier;
  adminDepartment?: AdminDepartment;
  reportsToAdminId?: string;
  adminPermissions?: AdminPermission[];
  createdByAdminId?: string;
}

export type AdminTier = 'super_admin' | 'head_of_admin' | 'department_admin' | 'sub_admin';

export type AdminDepartment =
  | 'executive'
  | 'administration'
  | 'marketing'
  | 'software_developer'
  | 'finance'
  | 'teams'
  | 'sub_admin';

export type AdminPermission =
  | 'manage_users'
  | 'kyc_review'
  | 'payment_vault'
  | 'disputes'
  | 'google_drive'
  | 'manage_admins';

export interface AdminAuditLogItem {
  id: string;
  timestamp: string;
  adminId: string;
  adminName: string;
  targetType: 'user' | 'kyc' | 'vault' | 'dispute';
  targetId: string;
  targetName: string;
  action: string;
  details: string;
  badge?: string;
}

export interface KaamScoreBreakdown {
  overall: number; // 0 - 100
  identityVerified: number; // out of 20 (Aadhaar / PAN / GSTIN / Phone)
  projectCompletion: number; // out of 25 (Delivered without abandonment)
  onTimeDelivery: number; // out of 20 (Milestones met by deadline)
  clientSatisfaction: number; // out of 15 (Review quality & NPS)
  responsiveness: number; // out of 10 (Avg response time < 2h)
  skillDemonstration: number; // out of 10 (Portfolio code tests & work history)
  totalCompletedProjects: number;
  repeatClientPercentage: number;
  onTimeDeliveryPercentage: number;
  avgResponseTimeHours: number;
  isNewcomerBoost: boolean; // Fair Start: gives qualified newcomers a platform boost
  verifiedBadges: string[];
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  category: string;
  skills: string[];
  clientOrOrg?: string;
  image?: string;
  liveUrl?: string;
  metrics?: string;
  completedYear: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  tier: 'Starter' | 'Professional' | 'Enterprise';
  priceINR: number;
  deliveryDays: number;
  revisions: number;
  features: string[];
}

export interface FreelancerProfile {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  title: string;
  bio: string;
  city: string;
  state: string;
  languages: string[];
  hourlyRateINR: number;
  category: string;
  subcategory: string;
  skills: string[];
  experienceLevel: 'Entry' | 'Intermediate' | 'Expert';
  kaamScore: KaamScoreBreakdown;
  portfolio: PortfolioItem[];
  portfolioUrl?: string;
  packages: ServicePackage[];
  availability: 'Available Now' | 'Part-time' | 'Booked';
  totalEarningsPaise: number;
  kycVerified: boolean;
  memberSince: string;
}

export interface AuctionSettings {
  closingTime: string; // ISO string
  isConfidential: boolean; // if false, bids are visible to participants
  floorPriceINR: number;
  ceilingPriceINR: number;
  minDecrementINR: number;
  activeBidsCount: number;
  lowestCurrentBidINR: number;
}

export interface ProjectMilestoneRequirement {
  id: string;
  title: string;
  description: string;
  suggestedPercent: number;
}

export type WorkType = 'direct_task' | 'bidding' | 'service_package' | 'direct_hire';

export interface DirectSubmission {
  id: string;
  freelancerId: string;
  freelancerName: string;
  freelancerAvatar: string;
  freelancerTitle?: string;
  deliverableUrl: string;
  archiveFileName?: string;
  notes: string;
  submittedAt: string;
  status: 'submitted' | 'approved' | 'revision_requested';
  revisionNotes?: string;
  reviewedAt?: string;
  // Admin approval step (client approves -> admin accepts -> payout)
  adminApprovalStatus?: 'pending' | 'approved' | 'rejected';
  clientApprovedAt?: string;
  adminApprovalNote?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  subcategory: string;
  skills: string[];
  budgetType: 'fixed' | 'hourly';
  budgetMinINR: number;
  budgetMaxINR: number;
  deadlineDays: number;
  experienceLevel: 'Entry' | 'Intermediate' | 'Expert';
  clientId: string;
  clientName: string;
  clientCompany: string;
  clientLocation: string;
  clientVerified: boolean;
  clientRating: number;
  clientSpendINR: number;
  createdAt: string;
  status: 'open' | 'in_progress' | 'completed' | 'closed';
  biddingMode: 'standard' | 'auction';
  auctionSettings?: AuctionSettings;
  proposalsCount: number;
  milestoneRequirements?: ProjectMilestoneRequirement[];
  isFeatured?: boolean;
  workType?: WorkType;
  fixedPriceINR?: number;
  deliverableRequirements?: string[];
  assignedFreelancerId?: string;
  assignedFreelancerName?: string;
  assignedFreelancerAvatar?: string;
  directSubmission?: DirectSubmission;
}

export interface ProposedMilestone {
  title: string;
  description: string;
  amountINR: number;
  durationDays: number;
}

export interface Proposal {
  id: string;
  projectId: string;
  freelancerId: string;
  freelancerName: string;
  freelancerAvatar: string;
  freelancerTitle: string;
  kaamScore: number;
  proposedAmountINR: number;
  deliveryTimelineDays: number;
  coverLetter: string;
  portfolioSamples: string[];
  milestones: ProposedMilestone[];
  status: 'submitted' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn';
  submittedAt: string;
  isAuctionBid: boolean;
  alternativeApproach?: string;
}

export type MilestoneStatus = 
  | 'proposed'
  | 'funded_in_vault'
  | 'in_progress'
  | 'submitted'
  | 'revision_requested'
  | 'approved_released'
  | 'disputed'
  | 'refunded';

export interface ContractMilestone {
  id: string;
  title: string;
  description: string;
  amountPaise: number;
  status: MilestoneStatus;
  dueDate: string;
  deliverableUrl?: string;
  deliverableNotes?: string;
  submittedAt?: string;
  revisionNotes?: string;
  releasedAt?: string;
  // Admin approval step (client approves -> admin accepts -> payout)
  adminApprovalStatus?: 'pending' | 'approved' | 'rejected';
  clientApprovedAt?: string;
  adminApprovalNote?: string;
}

export interface Contract {
  id: string;
  projectId: string;
  projectTitle: string;
  category: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  freelancerId: string;
  freelancerName: string;
  freelancerAvatar: string;
  totalAmountPaise: number;
  paidAmountPaise: number;
  vaultAmountPaise: number; // currently secured in vault
  status: 'active' | 'completed' | 'closed' | 'disputed' | 'cancelled';
  dealClosed?: boolean;
  closedAt?: string;
  milestones: ContractMilestone[];
  startedAt: string;
  completedAt?: string;
  // Project Work & Execution Tracking (Assigned Work)
  projectWorkRef?: string;
  currentWorkFocus?: string;
  activeBlockerCount?: number;
  trackingNumber?: string;
  estimatedDeliveryDate?: string;
  deliveryDaysRemaining?: number;
  workProgressPercent?: number;
  deliveryStatus?: 'deal_locked' | 'vault_secured' | 'in_development' | 'shipped_review' | 'inspection' | 'payout_dispatched' | 'delivered_credited';
  deliveryActivityScans?: DeliveryActivityScan[];
  workActionLogs?: WorkActionLog[];
}

export interface WorkActionLog {
  id: string;
  actionTitle: string;
  actionDetails: string;
  category: 'Engineering & Code' | 'UI/UX Design' | 'Problem & Bug Fix' | 'Architecture & DB' | 'Testing & QA' | 'Deployment & Staging' | 'Client Review';
  timestamp: string;
  actorName: string;
  actorRole: 'freelancer' | 'client' | 'system';
  hasProblem?: boolean;
  problemDetails?: string;
  problemResolution?: string;
  problemStatus?: 'resolved' | 'in_progress' | 'client_input_needed';
  deliverableLinks?: {
    githubUrl?: string;
    figmaUrl?: string;
    stagingUrl?: string;
    demoVideoUrl?: string;
  };
  progressPercentAfterAction?: number;
  clientFeedbackNote?: string;
}

export interface DeliveryActivityScan {
  id: string;
  step: 'deal_locked' | 'vault_secured' | 'in_development' | 'shipped_review' | 'inspection' | 'payout_dispatched' | 'delivered_credited';
  title: string;
  description: string;
  location: string;
  timestamp: string;
  actorName: string;
  actorRole: 'client' | 'freelancer' | 'system' | 'bank';
  status: 'completed' | 'in_progress' | 'upcoming';
  metadata?: {
    utr?: string;
    amountINR?: number;
    deliverableUrl?: string;
    progressPercent?: number;
    trackingId?: string;
  };
}

export interface PaymentTransaction {
  id: string;
  contractId?: string;
  milestoneId?: string;
  contractTitle?: string;
  type: 
    | 'milestone_fund' 
    | 'milestone_release' 
    | 'freelancer_payout' 
    | 'platform_fee' 
    | 'tds_deduction' 
    | 'gst_tax'
    | 'refund';
  amountPaise: number;
  currency: 'INR';
  status: 'success' | 'pending' | 'failed';
  protectionStatus?: 'vault_locked' | 'payout_released' | 'payout_credited' | 'refunded';
  vaultStatus?: string;
  adminVerified?: boolean;
  gateway: 'Razorpay Sandbox' | 'Cashfree Sandbox' | 'IMPS/UPI Payout' | 'IMPS/NEFT Bank Transfer' | 'UPI Gateway' | 'Corporate Nodal Transfer' | string;
  referenceId: string;
  utrNumber?: string;
  bankAccountMasked?: string;
  idempotencyKey: string;
  timestamp: string;
  description: string;
  payerName: string;
  payeeName: string;
  entryType?: 'credit' | 'debit'; // Credit (+) or Debit (-)
  category?: 'deposit' | 'payout_credit' | 'platform_fee' | 'tax_tds' | 'refund';
  grossAmountPaise?: number;
  platformFeePaise?: number;
  tdsPaise?: number;
  netCreditPaise?: number;
  clientId?: string;
  freelancerId?: string;
  freelancerName?: string;
  clientName?: string;
  settlementMode?: 'IMPS' | 'NEFT' | 'UPI' | 'NetBanking' | 'Corporate Nodal Transfer' | string;
}

export interface PayoutRequest {
  id: string;
  freelancerId: string;
  freelancerName: string;
  amountPaise: number;
  tdsPaise: number;
  netAmountPaise: number;
  payoutMethod: 'UPI' | 'NEFT_IMPS';
  destinationDetail: string; // UPI ID or Account Number
  bankName?: string;
  ifscCode?: string;
  status: 'completed' | 'processing' | 'failed';
  utrReference: string;
  requestedAt: string;
  completedAt?: string;
}

export interface Dispute {
  id: string;
  contractId: string;
  projectTitle: string;
  milestoneId: string;
  milestoneTitle: string;
  amountPaise: number;
  raisedByRole: 'client' | 'freelancer';
  raisedByName: string;
  reason: string;
  description: string;
  evidenceNotes: string;
  status: 'open' | 'under_review' | 'resolved';
  resolutionOutcome?: 'split_50_50' | 'full_refund_to_client' | 'released_to_freelancer';
  resolvedAt?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  contractId: string;
  projectTitle: string;
  reviewerId: string;
  reviewerName: string;
  reviewerRole: 'client' | 'freelancer';
  revieweeId: string;
  overallRating: number;
  skillRating: number;
  communicationRating: number;
  adherenceRating: number;
  comment: string;
  createdAt: string;
  verifiedProject: boolean;
}

export type MessageAttachmentType = 'document' | 'archive' | 'image' | 'link' | 'code' | 'milestone_submission';

export interface MessageAttachment {
  name: string;
  size?: string;
  type: MessageAttachmentType;
  url?: string;
  previewUrl?: string;
  extension?: string;
  checksum?: string;
  linesOfCode?: number;
  language?: string;
  content?: string;
}

export interface MilestoneSubmissionPayload {
  milestoneId: string;
  milestoneTitle: string;
  amountPaise: number;
  deliverableUrl: string;
  deliverableNotes: string;
  status: 'pending_review' | 'approved' | 'revision_requested';
  submittedAt: string;
}

export interface SendMessageOptions {
  attachmentName?: string;
  attachmentSize?: string;
  attachmentType?: MessageAttachmentType;
  attachmentUrl?: string;
  attachments?: MessageAttachment[];
  codeSnippet?: { language: string; code: string; filename?: string };
  milestonePayload?: MilestoneSubmissionPayload;
  isDeliverable?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: 'client' | 'freelancer' | 'system';
  senderAvatar?: string;
  text: string;
  timestamp: string;
  attachmentName?: string;
  attachmentSize?: string;
  attachmentType?: MessageAttachmentType;
  attachmentUrl?: string;
  attachments?: MessageAttachment[];
  isDeliverable?: boolean;
  milestonePayload?: MilestoneSubmissionPayload;
  codeSnippet?: {
    language: string;
    code: string;
    filename?: string;
  };
  reactions?: { emoji: string; count: number; users: string[] }[];
}

export interface Conversation {
  id: string;
  projectId: string;
  projectTitle: string;
  category?: string;
  clientId: string;
  clientName: string;
  clientAvatar?: string;
  clientCompany?: string;
  freelancerId: string;
  freelancerName: string;
  freelancerAvatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isPinned?: boolean;
  contractStatus?: 'active' | 'completed' | 'disputed' | 'none';
  milestoneCount?: number;
  completedMilestones?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  type: 'bid' | 'contract' | 'payment' | 'milestone' | 'message' | 'auction';
  linkTarget?: string;
}

export interface PlatformFeeSettings {
  freelancerFeePercent: number; // e.g. 5%
  clientFeePercent: number; // e.g. 0% (free posting)
  gstPercent: number; // 18% GST on platform fee
  tdsPercent: number; // 1% Section 194-O TDS for e-commerce operators
  sandboxMode: boolean;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userRole: 'freelancer' | 'client';
  amountPaise: number;
  method: 'IMPS' | 'NEFT' | 'UPI';
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
  upiId?: string;
  note?: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  reviewedAt?: string;
  adminNote?: string;
  utrReference?: string;
}