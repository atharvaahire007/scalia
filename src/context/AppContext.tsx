import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Project, 
  FreelancerProfile, 
  Contract, 
  PaymentTransaction, 
  PayoutRequest, 
  Dispute, 
  Review, 
  Conversation, 
  Message, 
  MessageAttachment,
  MessageAttachmentType,
  MilestoneSubmissionPayload,
  SendMessageOptions,
  NotificationItem, 
  PlatformFeeSettings,
  Proposal,
  User,
  UserRole,
  ContractMilestone,
  KaamScoreBreakdown,
  KycStatus,
  KycDocumentItem,
  DeliveryActivityScan,
  WorkActionLog,
  AdminAuditLogItem,
  WithdrawalRequest,
  AdminVaultDocument,
  AdminTier,
  AdminDepartment,
  AdminPermission
} from '../types';
import {
  ADMIN_DRIVE_EMAIL,
  DRIVE_CATEGORY_FOLDERS,
  getDriveAccessToken,
  uploadToGoogleDrive,
  dataUrlToBlob,
  buildKycDossierText
} from '../lib/googleDrive';
import { 
  INITIAL_PROJECTS, 
  INITIAL_FREELANCERS, 
  INITIAL_PROPOSALS, 
  INITIAL_CONTRACTS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_PAYOUTS, 
  INITIAL_DISPUTES, 
  INITIAL_REVIEWS, 
  INITIAL_CONVERSATIONS, 
  INITIAL_MESSAGES, 
  INITIAL_NOTIFICATIONS, 
  DEFAULT_PLATFORM_SETTINGS,
  setLiveCategoryCounts
} from '../data/mockData';

import { ToastContainer, ToastMessage } from '../components/Toast';
import { BankVerificationModal } from '../components/BankVerificationModal';
import { useSyncedState } from '../lib/useSyncedState';
import {
  AuthSessionCookie,
  SessionLoginMethod,
  setSessionCookie,
  getValidSessionCookie,
  clearSessionCookie,
  DEFAULT_SESSION_TTL_HOURS
} from '../lib/sessionCookie';
import { ShieldCheck, Landmark, CheckCircle2, ArrowRight, Clock, AlertTriangle, QrCode, X } from 'lucide-react';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  sessionInfo: AuthSessionCookie | null;
  isLoggedIn: boolean;
  availableUsers: User[];
  registeredUsers: User[];
  isAuthModalOpen: boolean;
  authModalRole?: 'freelancer' | 'client';
  authModalMode: 'login' | 'signup';
  isAdminLoginModalOpen: boolean;
  openAdminLoginModal: () => void;
  closeAdminLoginModal: () => void;
  login: (userOrRole: 'freelancer' | 'client' | 'admin' | User, method?: SessionLoginMethod, ttlHours?: number) => void;
  validateCredentials: (identifier: string, password?: string) => { success: boolean; user?: User; message?: string };
  findUserByMobile: (mobileDigits: string) => { success: boolean; user?: User; message?: string };
  lookupGoogleUser: (profile?: { email: string; name: string; avatar?: string }) => { success: boolean; user?: User; isNewUser?: boolean; message?: string };
  finalizeUserLogin: (user: User, method: SessionLoginMethod, ttlHours?: number, verifiedPhone?: string) => void;
  loginWithCredentials: (identifier: string, password?: string) => { success: boolean; user?: User; message?: string };
  loginWithGoogle: (profile?: { email: string; name: string; avatar?: string }) => { success: boolean; user?: User; isNewUser?: boolean; message?: string };
  registerNewAccount: (email: string, password: string, name: string, phone?: string, phoneVerified?: boolean) => { success: boolean; user?: User; message?: string };
  completeAccountOnboarding: (userId: string, data: Partial<User>) => { success: boolean; user?: User };
  logout: () => void;
  openAuthModal: (role?: 'freelancer' | 'client', mode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  addFreelancerReview: (reviewData: {
    revieweeId: string;
    projectTitle: string;
    overallRating: number;
    skillRating: number;
    communicationRating: number;
    adherenceRating: number;
    comment: string;
  }) => void;
  
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, type?: 'success' | 'info' | 'warning') => void;
  dismissToast: (id: string) => void;
  
  projects: Project[];
  freelancers: FreelancerProfile[];
  proposals: Proposal[];
  contracts: Contract[];
  transactions: PaymentTransaction[];
  payouts: PayoutRequest[];
  disputes: Dispute[];
  reviews: Review[];
  conversations: Conversation[];
  messages: Message[];
  notifications: NotificationItem[];
  platformSettings: PlatformFeeSettings;

  // Actions
  addProject: (newProject: Omit<Project, 'id' | 'createdAt' | 'proposalsCount' | 'slug'>) => Project;
  submitProposal: (proposalData: Omit<Proposal, 'id' | 'submittedAt' | 'status'>) => void;
  submitAuctionBid: (projectId: string, bidAmountINR: number) => { success: boolean; message: string };
  shortlistProposal: (proposalId: string) => void;
  acceptProposalAndCreateContract: (proposalId: string) => Contract;
  
  // Direct Work / Normal Tasks (No Bidding)
  claimDirectTask: (projectId: string) => void;
  submitDirectWork: (projectId: string, submission: { deliverableUrl: string; archiveFileName?: string; notes: string }) => void;
  approveDirectWorkAndReleasePayment: (projectId: string) => void;
  adminAcceptMilestonePayment: (contractId: string, milestoneId: string) => void;
  adminRejectMilestonePayment: (contractId: string, milestoneId: string, reason: string) => void;
  adminAcceptDirectPayment: (projectId: string) => void;
  adminRejectDirectPayment: (projectId: string, reason: string) => void;

  // Withdrawal requests (user requests -> admin approves / rejects)
  withdrawalRequests: WithdrawalRequest[];
  getAvailableWithdrawalBalancePaise: (userId?: string) => number;
  requestWithdrawal: (data: {
    amountINR: number;
    method: 'IMPS' | 'NEFT' | 'UPI';
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    accountHolderName?: string;
    upiId?: string;
    note?: string;
  }) => { success: boolean; message: string };
  adminApproveWithdrawal: (id: string) => void;
  adminRejectWithdrawal: (id: string, reason: string) => void;
  requestDirectWorkRevision: (projectId: string, revisionNotes: string) => void;

  // Project Vault
  fundMilestoneInVault: (contractId: string, milestoneId: string, paymentMethod: string) => void;
  submitMilestoneDeliverable: (contractId: string, milestoneId: string, deliverableUrl: string, notes: string) => void;
  requestMilestoneRevision: (contractId: string, milestoneId: string, feedbackNotes: string) => void;
  approveAndReleaseMilestone: (contractId: string, milestoneId: string) => void;
  
  // Payouts & Finance
  requestFreelancerPayout: (freelancerId: string, amountINR: number, method: 'UPI' | 'NEFT_IMPS', destination: string) => { success: boolean; utr: string };
  depositToPaymentVault: (
    contractId: string, 
    milestoneId: string, 
    amountINR: number, 
    paymentMethod: string, 
    gatewayDetails?: { bankName?: string; upiId?: string; cardLast4?: string }
  ) => { success: boolean; referenceId: string };
  releasePayoutToFreelancer: (
    contractId: string, 
    milestoneId: string, 
    releasedByAdmin?: boolean
  ) => { success: boolean; referenceId: string };
  refundClientDeposit: (contractId: string, amountINR: number, reason: string) => void;
  withdrawPayoutToBankAccount: (
    freelancerId: string, 
    amountINR: number, 
    bankDetails: { 
      bankName: string; 
      accountNumber: string; 
      ifscCode: string; 
      accountHolderName: string; 
      payoutMode?: 'IMPS' | 'NEFT';
      contractId?: string;
      contractTitle?: string;
      milestoneId?: string;
      milestoneTitle?: string;
      clientId?: string;
      clientName?: string;
      grossAmountINR?: number;
      platformFeeINR?: number;
      tdsINR?: number;
    }
  ) => { success: boolean; utr: string };
  adminOverrideVault: (
    contractId: string, 
    milestoneId: string, 
    action: 'release_to_freelancer' | 'refund_to_client' | 'freeze_vault', 
    adminNotes: string
  ) => void;
  
  // Disputes
  raiseDispute: (contractId: string, milestoneId: string, reason: string, description: string, evidenceNotes: string) => void;
  resolveDispute: (disputeId: string, outcome: 'split_50_50' | 'full_refund_to_client' | 'released_to_freelancer', adminNotes: string) => void;
  
  // Messaging
  sendMessage: (
    conversationId: string, 
    text: string, 
    optionsOrAttachment?: string | {
      attachmentName?: string;
      attachmentSize?: string;
      attachmentType?: MessageAttachmentType;
      attachmentUrl?: string;
      attachments?: MessageAttachment[];
      codeSnippet?: { language: string; code: string; filename?: string };
      milestonePayload?: MilestoneSubmissionPayload;
      isDeliverable?: boolean;
    }
  ) => void;
  toggleMessageReaction: (messageId: string, emoji: string) => void;
  submitMilestoneFromChat: (
    conversationId: string, 
    contractId: string, 
    milestoneId: string, 
    deliverableUrl: string, 
    notes: string, 
    attachments?: MessageAttachment[]
  ) => void;
  createOrOpenConversation: (freelancerId: string, projectId?: string) => string;
  markNotificationRead: (id: string) => void;
  
  // Profile Management Modal
  isProfileModalOpen: boolean;
  openProfileModal: () => void;
  closeProfileModal: () => void;
  updateUserProfile: (updates: Partial<User>) => void;

  // Post-KYC Bank / UPI Verification (₹1 Transaction) & KYC Completed Alert
  isBankVerificationModalOpen: boolean;
  openBankVerificationModal: () => void;
  closeBankVerificationModal: () => void;
  verifyUserBankAccount: (details: {
    bankName?: string;
    bankAccount?: string;
    ifscCode?: string;
    accountHolderName: string;
    accountType?: 'savings' | 'current';
    upiId?: string;
    method: 'UPI' | 'IMPS';
  }) => { success: boolean; utr: string; referenceId: string };
  dismissKycCompletedAlert: () => void;

  // Quick Switcher
  switchRole: (role: 'freelancer' | 'client' | 'admin') => void;

  // KYC & Business Document Management
  updateUserKycDocument: (docId: string, updates: Partial<KycDocumentItem>) => void;
  updateUserKycStatus: (newStatus: KycStatus, rejectionReason?: string, auditNotes?: string) => void;
  updateUserKycInfo: (info: {
    panNumber?: string;
    gstNumber?: string;
    aadhaarNumber?: string;
    aadhaarMobileLinked?: boolean;
    aadhaarLinkedPhone?: string;
    bankName?: string;
    bankAccount?: string;
    ifscCode?: string;
    accountHolderName?: string;
    accountType?: 'savings' | 'current';
    upiId?: string;
    companyName?: string;
    cinNumber?: string;
    billingAddress?: string;
    financialYearTurnover?: string;
    auditReportStatus?: string;
    businessType?: 'proprietorship' | 'partnership' | 'llp' | 'company';
  }) => void;
  submitKycForReview: (updatedDocs?: KycDocumentItem[]) => void;
  resetKycToDemoState: (targetState: KycStatus) => void;

  // Admin Google Drive & Unified Document Vault
  vaultDocuments: AdminVaultDocument[];
  addVaultDocument: (doc: Omit<AdminVaultDocument, 'id' | 'uploadedAt'> & { id?: string; uploadedAt?: string }) => AdminVaultDocument;
  updateVaultDocument: (docId: string, updates: Partial<AdminVaultDocument>) => void;
  removeVaultDocument: (docId: string) => void;

  // Work Delivery & Execution Tracking (Assigned Work & Actions)
  updateWorkDeliveryProgress: (contractId: string, progressPercent: number, notes?: string) => void;
  shipWorkDeliverables: (contractId: string, milestoneId: string, deliverableUrl: string, notes: string) => void;
  extendDeliveryDeadline: (contractId: string, additionalDays: number, reason: string) => void;
  approveWorkDeliveryAndRelease: (contractId: string, milestoneId: string) => { success: boolean; utr: string };
  logProjectWorkAction: (
    contractId: string,
    actionData: {
      actionTitle: string;
      actionDetails: string;
      category: WorkActionLog['category'];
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
      progressPercent?: number;
      currentFocus?: string;
    }
  ) => void;
  updateProjectWorkFocus: (contractId: string, currentFocus: string) => void;
  addClientFeedbackToWorkAction: (contractId: string, logId: string, feedbackNote: string) => void;
  resolveWorkActionProblem: (contractId: string, logId: string, resolutionNote: string) => void;

  // Admin Operations, User Moderation & Vault Gateway Control
  adminUpdateUserKycStatus: (userId: string, newStatus: KycStatus, rejectionReason?: string, auditNotes?: string) => void;
  adminUpdateUserDocumentStatus: (userId: string, docId: string, newStatus: 'verified' | 'failed' | 'pending', rejectionReason?: string) => void;
  adminToggleUserBlock: (userId: string, isBlocked: boolean, reason?: string) => void;
  adminUpdateUserRoleOrDetails: (userId: string, updates: Partial<User>) => void;
  adminCreateTeamMember: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    title?: string;
    adminTier: AdminTier;
    adminDepartment: AdminDepartment;
    reportsToAdminId: string;
    adminPermissions: AdminPermission[];
  }) => { success: boolean; user?: User; message?: string };
  adminUpdateTeamMember: (
    adminId: string,
    updates: Partial<Pick<User, 'name' | 'email' | 'phone' | 'password' | 'title' | 'adminTier' | 'adminDepartment' | 'reportsToAdminId' | 'adminPermissions'>>
  ) => { success: boolean; message?: string };
  adminDeleteUserAccount: (userId: string) => { success: boolean; message?: string };
  adminResetFreshPanel: (includeSubAdmins?: boolean) => void;
  adminDirectGatewayTransfer: (
    fromUserId: string, 
    toUserId: string, 
    amountINR: number, 
    purpose: string, 
    contractId?: string
  ) => { success: boolean; utr: string; referenceId: string };
  adminAuditLogs: AdminAuditLogItem[];
  addAdminAuditLog: (log: Omit<AdminAuditLogItem, 'id' | 'timestamp' | 'adminId' | 'adminName'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Business proof documents for non-company clients (company keeps the original full list below)
const getBusinessProofDocuments = (
  businessType: 'proprietorship' | 'partnership' | 'llp',
  user?: Partial<User>
): KycDocumentItem[] => {
  const doc = (
    id: string,
    name: string,
    category: KycDocumentItem['category'],
    required: boolean,
    notes: string,
    docNumber?: string
  ): KycDocumentItem => ({ id, name, category, required, status: 'pending', notes, docNumber });

  const pan = doc('doc-cl-pan', businessType === 'proprietorship' ? 'PAN Card of the Proprietor' : 'PAN Card of the Firm / LLP', 'pan', true,
    'PAN used for contracts, TDS and tax invoices', user?.panNumber);
  const gst = doc('doc-cl-gstin', 'GST Registration Certificate (GSTIN)', 'gstin', businessType !== 'proprietorship',
    businessType === 'proprietorship' ? 'Upload if the business is GST registered' : 'Active GSTIN for B2B invoicing and input tax credit', user?.gstNumber);
  const address = doc('doc-cl-address', 'Business Address Proof (rent agreement / utility bill)', 'business_address', true,
    'Proof of the registered or operating business address', user?.billingAddress);
  const signatory = doc('doc-cl-signatory-id', businessType === 'proprietorship' ? 'Aadhaar / ID of the Proprietor' : 'Aadhaar / ID of the Authorised Partner', 'signatory_id', true,
    'Government ID of the person signing contracts');
  const bank = (user?.bankAccount || user?.bankVerified)
    ? [doc('doc-cl-bank', 'Business Bank Account (cancelled cheque) & UPI', 'bank_proof', true,
        'Current account used to fund project vaults',
        user?.bankAccount ? `${user.bankName || 'Bank'} A/C: ${user.bankAccount} (IFSC: ${user.ifscCode || 'IFSC'})` : undefined)]
    : [];

  if (businessType === 'proprietorship') {
    return [
      doc('doc-cl-udyam', 'Udyam Registration or Shop & Establishment Licence (any one)', 'udyam', true,
        'Proof that the business exists (firm registration for a proprietorship)'),
      pan, gst, address, signatory, ...bank
    ];
  }
  if (businessType === 'partnership') {
    return [
      doc('doc-cl-partnership-deed', 'Partnership Deed', 'partnership_deed', true, 'Signed deed listing all partners'),
      doc('doc-cl-firm-reg', 'Firm Registration Certificate (Registrar of Firms)', 'firm_registration', true, 'Registration proof of the partnership firm'),
      pan, gst, address, signatory, ...bank
    ];
  }
  return [
    doc('doc-cl-incorp', 'Certificate of Incorporation (LLPIN / MCA)', 'incorporation', true, 'MCA registration of the LLP', user?.cinNumber),
    doc('doc-cl-llp-agreement', 'LLP Agreement', 'llp_agreement', true, 'Signed LLP agreement listing designated partners'),
    pan, gst, address, signatory, ...bank
  ];
};

export const getDefaultKycDocuments = (role: UserRole, user?: Partial<User>): KycDocumentItem[] => {
  const isFreelancer = role === 'freelancer';
  const nameSlug = (user?.name || 'user').toLowerCase().replace(/[^a-z0-9]/g, '_');

  if (isFreelancer) {
    return [
      {
        id: 'doc-fl-pan',
        name: 'PAN Card (Permanent Account Number)',
        category: 'pan',
        required: true,
        status: user?.panNumber ? 'verified' : 'pending',
        fileName: user?.panNumber ? `pan_card_${nameSlug}.pdf` : 'pan_card_scan.pdf',
        fileSize: '1.2 MB',
        uploadedAt: user?.memberSince || '12 Oct 2024',
        docNumber: user?.panNumber || 'Pending PAN',
        source: user?.digilockerLinked ? ('digilocker' as const) : ('upload' as const),
        digilockerReferenceId: user?.digilockerReferenceId,
        notes: user?.digilockerLinked
          ? `Fetched directly from DigiLocker (Ref: ${user.digilockerReferenceId || 'n/a'})`
          : 'Compliant with Section 194-O Income Tax Act for identity verification and TDS credit'
      },
      {
        id: 'doc-fl-aadhaar',
        name: 'Aadhaar Card (UIDAI Identity Proof)',
        category: 'aadhaar',
        required: true,
        status: user?.aadhaarNumber ? 'verified' : 'pending',
        fileName: 'aadhaar_masked_digilocker.pdf',
        fileSize: '820 KB',
        uploadedAt: user?.memberSince || '12 Oct 2024',
        docNumber: user?.aadhaarNumber || 'XXXX-XXXX-8921',
        source: user?.digilockerLinked ? ('digilocker' as const) : ('upload' as const),
        digilockerReferenceId: user?.digilockerReferenceId,
        notes: user?.digilockerLinked
          ? `Fetched directly from DigiLocker (Ref: ${user.digilockerReferenceId || 'n/a'})`
          : 'UIDAI masked 4-digit token verified via DigiLocker Government Identity Gateway'
      },
      {
        id: 'doc-fl-mobile-link',
        name: 'Aadhaar-Linked Mobile Verification',
        category: 'aadhaar_mobile_link',
        required: true,
        status: user?.aadhaarMobileLinked !== false ? 'verified' : 'pending',
        fileName: 'aadhaar_mobile_linking_certificate.pdf',
        fileSize: '340 KB',
        uploadedAt: user?.memberSince || '12 Oct 2024',
        docNumber: user?.aadhaarLinkedPhone || user?.phone || '+91 98765 43210',
        notes: 'Aadhaar-linked mobile linkage validated via UIDAI OTP mandate for instant UPI and bank payouts'
      },
      ...(user?.bankAccount || user?.bankVerified ? [{
        id: 'doc-fl-bank',
        name: 'Bank Details & UPI Mandate (Verified via ₹1 Transaction)',
        category: 'bank_proof' as const,
        required: true,
        status: (user?.bankVerified || user?.bankAccount || user?.upiId) ? ('verified' as const) : ('pending' as const),
        fileName: 'bank_penny_drop_receipt.pdf',
        fileSize: '650 KB',
        uploadedAt: user?.bankVerifiedAt || user?.memberSince || '13 Oct 2024',
        docNumber: user?.bankAccount 
          ? `${user.bankName || 'HDFC Bank'} A/C: ${user.bankAccount} (IFSC: ${user.ifscCode || 'HDFC0000240'})${user.upiId ? ` · UPI: ${user.upiId}` : ''}` 
          : (user?.upiId || 'Pending'),
        notes: 'Verified Indian Bank Account & NPCI UPI VPA handle via ₹1 penny-drop transaction for UPI and IMPS/NEFT payouts'
      }] : [])
    ];
  }

  // Client Documents: proprietorship / partnership / LLP get their own business proof list
  if (user?.businessType && user.businessType !== 'company') {
    return getBusinessProofDocuments(user.businessType, user);
  }

  // Company (default): all financial & business registration documents required
  return [
    {
      id: 'doc-cl-incorp',
      name: 'Business Registration Form & Certificate of Incorporation (MCA / CIN)',
      category: 'incorporation',
      required: true,
      status: 'verified',
      fileName: 'certificate_of_incorporation_mca.pdf',
      fileSize: '2.4 MB',
      uploadedAt: user?.memberSince || '06 Nov 2024',
      docNumber: user?.cinNumber || 'U72900MH2021PTC368912',
      notes: 'Ministry of Corporate Affairs (MCA) active entity registration and Corporate Identification Number (CIN)'
    },
    {
      id: 'doc-cl-pan',
      name: 'Corporate Entity Business PAN Card',
      category: 'pan',
      required: true,
      status: user?.panNumber ? 'verified' : 'pending',
      fileName: 'signatory_pan_card.pdf',
      fileSize: '1.1 MB',
      uploadedAt: user?.memberSince || '05 Nov 2024',
      docNumber: user?.panNumber || 'Pending PAN',
      notes: 'Entity PAN matching MCA corporate record for corporate tax deductions and contract signing'
    },
    {
      id: 'doc-cl-gstin',
      name: 'GSTIN Registration Certificate (Form GST REG-06)',
      category: 'gstin',
      required: true,
      status: user?.gstNumber ? 'verified' : 'pending',
      fileName: 'gst_registration_certificate_reg06.pdf',
      fileSize: '1.8 MB',
      uploadedAt: user?.memberSince || '05 Nov 2024',
      docNumber: user?.gstNumber || 'Pending GSTIN',
      notes: 'Active taxpayer registration on GSTN portal for B2B input tax credit and automated GST invoicing'
    },
    {
      id: 'doc-cl-financial',
      name: 'Audited Financial Statements & Business ITR-V Form',
      category: 'financial_statement',
      required: true,
      status: 'verified',
      fileName: 'audited_financials_balance_sheet_fy24.pdf',
      fileSize: '3.6 MB',
      uploadedAt: user?.memberSince || '06 Nov 2024',
      docNumber: user?.financialYearTurnover ? `Turnover: ${user.financialYearTurnover} (ITR-V Ack: 928374819203)` : 'ITR-V Ack: 928374819203 · FY24 Audited',
      notes: 'Audited Balance Sheet, Profit & Loss statement, and Income Tax Return acknowledgment demonstrating financial standing'
    },
    {
      id: 'doc-cl-moa',
      name: 'MOA & AOA / Partnership Deed & Board Resolution',
      category: 'moa_aoa',
      required: true,
      status: 'verified',
      fileName: 'memorandum_articles_association_board_res.pdf',
      fileSize: '4.1 MB',
      uploadedAt: user?.memberSince || '06 Nov 2024',
      docNumber: 'MCA E-Form MGT-14 / Board Res #2024/09',
      notes: 'Memorandum & Articles of Association establishing corporate legal structure and authorized signatory powers'
    },
    {
      id: 'doc-cl-address',
      name: 'Registered Corporate Office & Business Address Proof',
      category: 'business_address',
      required: true,
      status: 'verified',
      fileName: 'registered_office_lease_utility_bill.pdf',
      fileSize: '780 KB',
      uploadedAt: user?.memberSince || '06 Nov 2024',
      docNumber: user?.billingAddress || 'BKC, Mumbai, Maharashtra 400051',
      notes: 'Commercial lease deed / utility bill matching registered office address for state GST invoicing'
    },
    ...(user?.bankAccount || user?.bankVerified ? [{
      id: 'doc-cl-bank',
      name: 'Corporate Bank Account Details & UPI Mandate (Verified via ₹1 Transaction)',
      category: 'bank_proof' as const,
      required: true,
      status: 'verified' as const,
      fileName: 'corporate_bank_penny_drop_receipt.pdf',
      fileSize: '510 KB',
      uploadedAt: user?.bankVerifiedAt || user?.memberSince || '07 Nov 2024',
      docNumber: user?.bankAccount 
        ? `${user.bankName || 'ICICI Bank'} Current A/C: ${user.bankAccount} (IFSC: ${user.ifscCode || 'ICIC0000004'})${user.upiId ? ` · UPI: ${user.upiId}` : ''}` 
        : 'Pending',
      notes: 'Verified Corporate Current Bank Account and UPI VPA via ₹1 penny-drop transaction authorized for Project Vault deposits'
    }] : [])
  ];
};

const PRESET_USERS: User[] = [
  {
    id: 'admin-1',
    name: 'SCALIA Super Admin',
    email: 'compliance@scalia.in',
    password: 'adminpassword',
    authProvider: 'password',
    avatar: 'https://ui-avatars.com/api/?name=SCALIA+Super+Admin&background=0f172a&color=ffffff&bold=true',
    role: 'admin',
    title: 'Super Admin · Master Control',
    bio: 'Root platform administrator overseeing Head of Admin, Marketing, Software Developer, Finance, Teams, and Sub-Admin operations.',
    location: 'New Delhi',
    state: 'Delhi',
    phone: '+91 11 4000 8900',
    kycStatus: 'verified',
    kycCompletedAlertSeen: true,
    memberSince: 'January 2022',
    onboardingStage: 'completed',
    documentsSubmitted: true,
    accountStatus: 'active',
    adminTier: 'super_admin',
    adminDepartment: 'executive',
    adminPermissions: [
      'manage_users',
      'kyc_review',
      'payment_vault',
      'disputes',
      'google_drive',
      'manage_admins'
    ]
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Registered users - Supabase live database ('app_users' table) se synced
  const [registeredUsers, setRegisteredUsers] = useSyncedState<User>('app_users', PRESET_USERS);

  // Unified Admin Document Vault (synced to localStorage + Google Drive)
  const [vaultDocuments, setVaultDocuments] = useState<AdminVaultDocument[]>(() => {
    try {
      const raw = localStorage.getItem('scalia_vault_documents_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('scalia_vault_documents_v1', JSON.stringify(vaultDocuments));
    } catch {
      // If payload exceeds localStorage quota due to large data URLs, strip large inline dataUrls in storage fallback
      try {
        const compact = vaultDocuments.map(d =>
          d.fileDataUrl && d.fileDataUrl.length > 200000 ? { ...d, fileDataUrl: undefined } : d
        );
        localStorage.setItem('scalia_vault_documents_v1', JSON.stringify(compact));
      } catch {
        // ignore
      }
    }
  }, [vaultDocuments]);

  const addVaultDocument = (
    doc: Omit<AdminVaultDocument, 'id' | 'uploadedAt'> & { id?: string; uploadedAt?: string }
  ): AdminVaultDocument => {
    const newDoc: AdminVaultDocument = {
      ...doc,
      id: doc.id || `vdoc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      uploadedAt:
        doc.uploadedAt ||
        new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      driveFolderName: doc.driveFolderName || DRIVE_CATEGORY_FOLDERS[doc.category],
      driveSharedWith: doc.driveSharedWith || ADMIN_DRIVE_EMAIL,
    };
    setVaultDocuments(prev => {
      const existsIdx = prev.findIndex(item => item.id === newDoc.id);
      if (existsIdx >= 0) {
        return prev.map(item => (item.id === newDoc.id ? { ...item, ...newDoc } : item));
      }
      return [newDoc, ...prev];
    });
    return newDoc;
  };

  const updateVaultDocument = (docId: string, updates: Partial<AdminVaultDocument>) => {
    setVaultDocuments(prev => prev.map(item => (item.id === docId ? { ...item, ...updates } : item)));
  };

  const removeVaultDocument = (docId: string) => {
    setVaultDocuments(prev => prev.filter(item => item.id !== docId));
  };

  const [sessionInfo, setSessionInfo] = useState<AuthSessionCookie | null>(() => getValidSessionCookie());

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const validCookie = getValidSessionCookie();
      if (validCookie && validCookie.userId) {
        const found = registeredUsers.find(u => u.id === validCookie.userId) || PRESET_USERS.find(u => u.id === validCookie.userId);
        if (found) return found;
      }
    } catch {
      // ignore
    }
    // No valid 12–24h session cookie found (or session expired) -> require login
    return null;
  });

  // Restore session if registeredUsers hydrates from remote storage while a valid cookie exists
  useEffect(() => {
    if (currentUser) {
      const fresh = registeredUsers.find(u => u.id === currentUser.id);
      if (fresh && JSON.stringify(fresh) !== JSON.stringify(currentUser)) {
        setCurrentUser(fresh);
      }
      return;
    }
    const validCookie = getValidSessionCookie();
    if (validCookie?.userId) {
      const found = registeredUsers.find(u => u.id === validCookie.userId);
      if (found) {
        setCurrentUser(found);
        setSessionInfo(validCookie);
      }
    }
  }, [registeredUsers]);

  // Session expiration is enforced on initial load / reload via getValidSessionCookie(),
  // without kicking active users out mid-session.

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalRole, setAuthModalRole] = useState<'freelancer' | 'client' | undefined>(undefined);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isBankVerificationModalOpen, setIsBankVerificationModalOpen] = useState(false);
  // KYC status popup (shown after account creation, and on login when KYC is pending/rejected)
  const [kycPopup, setKycPopup] = useState<{ type: 'submitted' | 'pending' | 'rejected'; name: string; reason?: string } | null>(null);

  const openProfileModal = () => setIsProfileModalOpen(true);
  const closeProfileModal = () => setIsProfileModalOpen(false);
  const openBankVerificationModal = () => setIsBankVerificationModalOpen(true);
  const closeBankVerificationModal = () => setIsBankVerificationModalOpen(false);
  const openAdminLoginModal = () => setIsAdminLoginModalOpen(true);
  const closeAdminLoginModal = () => setIsAdminLoginModalOpen(false);

  const persistActiveSession = (user: User, method: SessionLoginMethod = 'email', ttlHours: number = DEFAULT_SESSION_TTL_HOURS) => {
    const cookie = setSessionCookie(user.id, method, ttlHours, true);
    setSessionInfo(cookie);
    try {
      localStorage.setItem('kaamsetu_active_user_id', user.id);
      localStorage.removeItem('kaamsetu_has_logged_out');
    } catch {}
  };

  const login = (target: 'freelancer' | 'client' | 'admin' | User, method: SessionLoginMethod = 'email', ttlHours: number = DEFAULT_SESSION_TTL_HOURS) => {
    if (typeof target === 'string') {
      const found = registeredUsers.find(u => u.role === target) || PRESET_USERS.find(u => u.role === target);
      if (found) {
        setCurrentUser(found);
        persistActiveSession(found, target === 'admin' ? 'admin' : method, ttlHours);
        showToast(`Welcome back, ${found.name.split(' ')[0]}!`, `Signed in as ${target.toUpperCase()} (${ttlHours}h session active).`, 'success');
      }
    } else {
      setCurrentUser(target);
      persistActiveSession(target, target.role === 'admin' ? 'admin' : method, ttlHours);
      showToast(`Welcome, ${target.name.split(' ')[0]}!`, `Signed in successfully (${ttlHours}h session active).`, 'success');
    }
  };

  // Validate Email / SCALIA ID + Password without finalizing session yet (for mandatory Mobile OTP step)
  const validateCredentials = (identifier: string, password?: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const digits = identifier.replace(/\D/g, '').slice(-10);
    const found = registeredUsers.find(
      u =>
        u.email.toLowerCase() === cleanId ||
        u.id.toLowerCase() === cleanId ||
        (digits.length === 10 && (u.phone || '').replace(/\D/g, '').slice(-10) === digits)
    );

    if (!found) {
      showToast('Account Not Found', `No registered account found for "${identifier}". Please create an account.`, 'warning');
      return { success: false, message: 'Account not found. Please create an account.' };
    }
    if (found.role === 'admin') {
      showToast('Admin Login Portal', 'Please use the Admin button in the top bar for compliance access.', 'warning');
      return { success: false, message: 'Use the Admin portal in the top bar.' };
    }
    if (found.isBlocked) {
      showToast('Account Suspended', `This account has been blocked by SCALIA Compliance. Reason: ${found.blockReason || 'Policy or regulatory violation'}`, 'warning');
      return { success: false, message: 'Account is blocked by compliance officer' };
    }
    if (found.password && password && found.password !== password) {
      showToast('Invalid Password', 'The password entered does not match our records.', 'warning');
      return { success: false, message: 'Invalid password' };
    }
    return { success: true, user: found };
  };

  // Find user by 10-digit Indian mobile number for Mobile Login
  const findUserByMobile = (mobileDigits: string) => {
    const cleanDigits = mobileDigits.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanDigits)) {
      showToast('Invalid Mobile Number', 'Enter a valid 10-digit Indian mobile number.', 'warning');
      return { success: false, message: 'Enter a valid 10-digit Indian mobile number.' };
    }
    const found = registeredUsers.find(
      u => u.role !== 'admin' && (u.phone || '').replace(/\D/g, '').slice(-10) === cleanDigits
    );
    if (!found) {
      showToast('Mobile Number Not Registered', `No SCALIA account is linked to +91 ${cleanDigits}. Please sign up first.`, 'warning');
      return { success: false, message: `No account linked to +91 ${cleanDigits}.` };
    }
    if (found.isBlocked) {
      showToast('Account Suspended', `This account has been blocked by SCALIA Compliance.`, 'warning');
      return { success: false, message: 'Account is blocked by compliance officer' };
    }
    return { success: true, user: found };
  };

  // Look up Google account without finalizing login until Mobile OTP is verified
  const lookupGoogleUser = (profile?: { email: string; name: string; avatar?: string }) => {
    const email = profile?.email || 'atharvaahire007@gmail.com';
    const name = profile?.name || 'Atharva Ahire';
    const avatar = profile?.avatar || 'https://lh3.googleusercontent.com/a/default-user=s96-c';

    const existing = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      if (existing.isBlocked) {
        showToast('Account Suspended', `This Google account is blocked by SCALIA Compliance.`, 'warning');
        return { success: false, message: 'Account is blocked' };
      }
      return { success: true, user: existing, isNewUser: existing.onboardingStage !== 'completed' };
    }

    const newUser: User = {
      id: `u-g-${Date.now().toString(36)}`,
      name,
      email,
      avatar,
      authProvider: 'google',
      role: 'freelancer',
      title: 'Member',
      bio: '',
      location: 'India',
      state: 'Maharashtra',
      phone: '',
      kycStatus: 'pending',
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      onboardingStage: 'role_select',
      documentsSubmitted: false
    };

    setRegisteredUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    persistActiveSession(newUser, 'google', DEFAULT_SESSION_TTL_HOURS);
    showToast('Google Account Connected', 'Verify your mobile number via OTP and choose your workspace role.', 'info');
    return { success: true, user: newUser, isNewUser: true };
  };

  // Finalize login AFTER Mobile OTP verification and issue 12–24h session cookie
  const finalizeUserLogin = (
    user: User,
    method: SessionLoginMethod,
    ttlHours: number = DEFAULT_SESSION_TTL_HOURS,
    verifiedPhone?: string
  ) => {
    const updatedUser: User = verifiedPhone
      ? { ...user, phone: verifiedPhone, phoneVerified: true }
      : { ...user, phoneVerified: true };

    setRegisteredUsers(prev => prev.map(u => (u.id === updatedUser.id ? updatedUser : u)));
    setCurrentUser(updatedUser);
    persistActiveSession(updatedUser, method, ttlHours);

    showToast(
      `Welcome back, ${updatedUser.name.split(' ')[0]}!`,
      'OTP verified. Redirecting to your dashboard.',
      'success'
    );

    if (updatedUser.role !== 'admin' && updatedUser.onboardingStage === 'completed') {
      if (updatedUser.kycStatus === 'failed' || updatedUser.kycStatus === 'rejected') {
        setKycPopup({ type: 'rejected', name: updatedUser.name, reason: updatedUser.kycRejectionReason });
      } else if (updatedUser.kycStatus === 'pending' || updatedUser.kycStatus === 'in_review') {
        setKycPopup({ type: 'pending', name: updatedUser.name });
      }
    }
  };

  // Unified ID / Password Login (legacy direct helper)
  const loginWithCredentials = (identifier: string, password?: string) => {
    const check = validateCredentials(identifier, password);
    if (check.success && check.user) {
      finalizeUserLogin(check.user, 'email', DEFAULT_SESSION_TTL_HOURS);
      return { success: true, user: check.user };
    }
    return check;
  };

  // Unified Google Firebase Account Login (legacy direct helper)
  const loginWithGoogle = (profile?: { email: string; name: string; avatar?: string }) => {
    const lookup = lookupGoogleUser(profile);
    if (lookup.success && lookup.user && !lookup.isNewUser) {
      finalizeUserLogin(lookup.user, 'google', DEFAULT_SESSION_TTL_HOURS);
    }
    return lookup;
  };

  // Register New Account (Step 1: Credentials + Verified Mobile)
  const registerNewAccount = (email: string, password: string, name: string, phone?: string, phoneVerified?: boolean) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = registeredUsers.find(u => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      showToast('Email Already Registered', 'An account already exists with this email. Please sign in.', 'warning');
      return { success: false, message: 'Email already registered' };
    }

    if (phone) {
      const digits = phone.replace(/\D/g, '').slice(-10);
      const mobileTaken = registeredUsers.some(
        u => (u.phone || '').replace(/\D/g, '').slice(-10) === digits && digits.length === 10
      );
      if (mobileTaken) {
        showToast('Mobile Already Registered', 'An account already exists with this mobile number. Please sign in using Mobile Login.', 'warning');
        return { success: false, message: 'Mobile already registered' };
      }
    }

    const newUser: User = {
      id: `u-${Date.now().toString(36)}`,
      name: name.trim(),
      email: cleanEmail,
      password: password,
      authProvider: 'password',
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      role: 'freelancer', // provisional, picked in stage 2
      title: '',
      bio: '',
      location: 'India',
      state: 'Delhi',
      phone: phone || '',
      phoneVerified: Boolean(phoneVerified),
      kycStatus: 'pending',
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      onboardingStage: 'role_select',
      documentsSubmitted: false
    };

    setRegisteredUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    persistActiveSession(newUser, 'signup', DEFAULT_SESSION_TTL_HOURS);
    showToast('Account Credentials Verified', 'Select whether you want a Freelancer or Client account.', 'success');
    return { success: true, user: newUser };
  };

  // Complete Onboarding with Role & Documents
  const completeAccountOnboarding = (userId: string, data: Partial<User>) => {
    // One verified mobile number can belong to only one account
    if (data.phoneVerified && data.phone) {
      const digits = data.phone.replace(/\D/g, '').slice(-10);
      const taken = registeredUsers.some(u =>
        u.id !== userId && u.phoneVerified && (u.phone || '').replace(/\D/g, '').slice(-10) === digits
      );
      if (taken) {
        showToast('Mobile Number Already Used', 'This mobile number is already registered with another account.', 'warning');
        return { success: false };
      }
    }

    let updatedUser: User | null = null;

    setRegisteredUsers(prev => {
      return prev.map(u => {
        if (u.id === userId) {
          const mergedRole = (data.role || u.role) as UserRole;
          const initialKycStatus: KycStatus = 'pending';
          const defaultDocs = getDefaultKycDocuments(mergedRole, { ...u, ...data });

          updatedUser = {
            ...u,
            ...data,
            bankVerified: data.bankVerified ?? false,
            kycCompletedAlertSeen: false,
            onboardingStage: 'completed',
            documentsSubmitted: true,
            kycStatus: initialKycStatus,
            kycSubmissionDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
            kycRejectionReason: undefined,
            kycDocuments: (data.kycDocuments || defaultDocs).map(d => ({
              ...d,
              status: d.required ? ('pending' as const) : d.status,
              rejectionReason: undefined
            }))
          };
          return updatedUser;
        }
        return u;
      });
    });

    if (updatedUser) {
      const confirmedUser: User = updatedUser;
      setCurrentUser(confirmedUser);
      try { localStorage.setItem('kaamsetu_active_user_id', confirmedUser.id); } catch {}

      // If user selected freelancer, make sure they are in freelancers talent pool
      if (confirmedUser.role === 'freelancer') {
        setFreelancers(prev => {
          const exists = prev.some(f => f.id === confirmedUser.id);
          if (exists) return prev;
          const kaamScoreData: KaamScoreBreakdown = {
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
          };

          const newFreelancer: FreelancerProfile = {
            id: confirmedUser.id,
            userId: confirmedUser.id,
            name: confirmedUser.name,
            avatar: confirmedUser.avatar,
            title: confirmedUser.title || 'Specialist Freelancer',
            bio: confirmedUser.bio || 'Verified talent on SCALIA Freelancing Platform.',
            city: confirmedUser.location?.split(',')[0]?.trim() || 'Bengaluru',
            state: confirmedUser.state || 'Karnataka',
            languages: ['English', 'Hindi'],
            hourlyRateINR: confirmedUser.hourlyRateINR || 1800,
            category: 'Engineering & Architecture',
            subcategory: 'Full-Stack Development',
            skills: confirmedUser.skills && confirmedUser.skills.length > 0 ? confirmedUser.skills : ['React', 'TypeScript', 'Node.js'],
            experienceLevel: 'Intermediate',
            kaamScore: kaamScoreData,
            packages: [
              {
                id: `pkg-${confirmedUser.id}-1`,
                name: 'Core Milestone Delivery',
                tier: 'Starter',
                priceINR: 15000,
                deliveryDays: 5,
                revisions: 2,
                features: ['Complete feature code', 'Unit tests', 'Documentation', 'Milestone Payment Vault']
              }
            ],
            portfolio: [],
            availability: 'Available Now',
            totalEarningsPaise: 0,
            kycVerified: false,
            memberSince: confirmedUser.memberSince || 'Just now'
          };
          return [newFreelancer, ...prev];
        });
      }

      setKycPopup({ type: 'submitted', name: confirmedUser.name });
      return { success: true, user: confirmedUser };
    }

    return { success: false };
  };

  const logout = () => {
    clearSessionCookie();
    setSessionInfo(null);
    setCurrentUser(null);
    setIsAuthModalOpen(false);
    setAuthModalRole(undefined);
    setAuthModalMode('login');
    setIsProfileModalOpen(false);
    setIsBankVerificationModalOpen(false);
    setIsAdminLoginModalOpen(false);
    setKycPopup(null);
    try { 
      localStorage.removeItem('kaamsetu_active_user_id'); 
      localStorage.setItem('kaamsetu_has_logged_out', 'true');
    } catch {}
    showToast('Signed Out', 'You have been signed out. Sign in again to continue.', 'info');
  };

  // KYC & Business Document Management Methods
  const updateUserKycDocument = (docId: string, updates: Partial<KycDocumentItem>) => {
    if (!currentUser) return;

    const currentDocs = currentUser.kycDocuments && currentUser.kycDocuments.length > 0
      ? currentUser.kycDocuments
      : getDefaultKycDocuments(currentUser.role, currentUser);

    const updatedDocs = currentDocs.map(doc => {
      if (doc.id === docId) {
        return {
          ...doc,
          ...updates,
          uploadedAt: updates.uploadedAt || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        };
      }
      return doc;
    });

    let calculatedStatus: KycStatus = 'verified';
    let rejectionReason: string | undefined = undefined;

    const hasFailed = updatedDocs.some(d => d.required && d.status === 'failed');
    const hasMissing = updatedDocs.some(d => d.required && (d.status === 'missing' || !d.fileName));
    const hasPending = updatedDocs.some(d => d.required && d.status === 'pending');

    if (hasFailed) {
      calculatedStatus = 'failed';
      const failedDoc = updatedDocs.find(d => d.required && d.status === 'failed');
      rejectionReason = failedDoc?.rejectionReason || 'One or more required statutory documents require correction or re-upload.';
    } else if (hasMissing) {
      calculatedStatus = 'incomplete';
    } else if (hasPending) {
      calculatedStatus = 'pending';
    } else {
      calculatedStatus = 'verified';
    }

    const updatedUser: User = {
      ...currentUser,
      kycDocuments: updatedDocs,
      kycStatus: calculatedStatus,
      kycRejectionReason: rejectionReason
    };

    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));

    // Seamlessly mirror uploaded KYC document into Admin Vault & background Google Drive sync (no popups)
    const targetDoc = updatedDocs.find(d => d.id === docId);
    if (targetDoc && targetDoc.fileName) {
      const vaultId = `kyc-${updatedUser.id}-${targetDoc.id}`;
      const mimeType = targetDoc.mimeType || (targetDoc.fileName.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'text/plain');
      const fallbackText = buildKycDossierText(updatedUser);

      addVaultDocument({
        id: vaultId,
        title: `${updatedUser.name} — ${targetDoc.name}`,
        category: 'kyc',
        fileName: `${updatedUser.name.replace(/\s+/g, '_')}_${targetDoc.fileName}`,
        mimeType,
        fileSize: targetDoc.fileSize || '1.4 MB',
        uploadedBy: updatedUser.name,
        uploadedByEmail: updatedUser.email,
        relatedUserId: updatedUser.id,
        relatedUserName: updatedUser.name,
        notes: targetDoc.notes || `KYC ${targetDoc.category.toUpperCase()} (${targetDoc.docNumber || 'No ref'})`,
        fileDataUrl: targetDoc.fileDataUrl,
        contentText: targetDoc.fileDataUrl ? undefined : fallbackText,
        driveFileId: targetDoc.driveFileId,
        driveWebViewLink: targetDoc.driveWebViewLink,
        driveSyncedAt: targetDoc.driveSyncedAt,
      });

      const accessToken = getDriveAccessToken();
      if (accessToken) {
        const blob = targetDoc.fileDataUrl
          ? dataUrlToBlob(targetDoc.fileDataUrl)
          : new Blob([fallbackText], { type: 'text/plain;charset=utf-8' });
        const uploadName = targetDoc.fileDataUrl
          ? `${updatedUser.name.replace(/\s+/g, '_')}_${targetDoc.fileName}`
          : `${updatedUser.name.replace(/\s+/g, '_')}_${targetDoc.category}_KYC.txt`;
        uploadToGoogleDrive(accessToken, {
          fileName: uploadName,
          mimeType: targetDoc.fileDataUrl ? mimeType : 'text/plain',
          category: 'kyc',
          blob,
          description: `SCALIA KYC Document | User: ${updatedUser.name} (${updatedUser.email}) | Ref: ${targetDoc.docNumber || 'N/A'}`,
          existingDriveFileId: targetDoc.driveFileId,
        })
          .then((driveFile) => {
            const syncedAt = new Date().toLocaleString('en-IN');
            updateVaultDocument(vaultId, {
              driveFileId: driveFile.id,
              driveWebViewLink: driveFile.webViewLink,
              driveSyncedAt: syncedAt,
            });
            setRegisteredUsers(prev =>
              prev.map(u => {
                if (u.id !== updatedUser.id) return u;
                return {
                  ...u,
                  kycDocuments: (u.kycDocuments || []).map(d =>
                    d.id === docId
                      ? { ...d, driveFileId: driveFile.id, driveWebViewLink: driveFile.webViewLink, driveSyncedAt: syncedAt }
                      : d
                  ),
                };
              })
            );
          })
          .catch((err) => console.error('Background KYC Drive sync skipped:', err));
      }
    }

    showToast(
      'Document Uploaded',
      `Document "${targetDoc?.name || updates.name || 'Statutory Record'}" is now available for admin compliance review.`,
      'success'
    );
  };

  const updateUserKycStatus = (newStatus: KycStatus, rejectionReason?: string, auditNotes?: string) => {
    if (!currentUser) return;

    const currentDocs = currentUser.kycDocuments && currentUser.kycDocuments.length > 0
      ? currentUser.kycDocuments
      : getDefaultKycDocuments(currentUser.role, currentUser);

    const updatedDocs = currentDocs.map(doc => {
      if (newStatus === 'verified') {
        return { ...doc, status: 'verified' as const, rejectionReason: undefined };
      }
      if (newStatus === 'pending') {
        return { ...doc, status: doc.required ? ('pending' as const) : doc.status };
      }
      if (newStatus === 'failed') {
        if (doc.id === 'doc-pan' || doc.id === 'doc-cl-gstin') {
          return {
            ...doc,
            status: 'failed' as const,
            rejectionReason: rejectionReason || 'Document scan is blurry and signature is illegible. Please re-upload a clear colour copy.'
          };
        }
      }
      if (newStatus === 'incomplete') {
        if (doc.id === 'doc-aadhaar' || doc.id === 'doc-cl-incorp') {
          return { ...doc, status: 'missing' as const, fileName: undefined, fileSize: undefined };
        }
      }
      return doc;
    });

    const updatedUser: User = {
      ...currentUser,
      kycStatus: newStatus,
      kycCompletedAlertSeen: newStatus === 'verified' ? false : currentUser.kycCompletedAlertSeen,
      kycRejectionReason: newStatus === 'failed' ? (rejectionReason || 'Statutory verification check failed.') : undefined,
      kycAuditNotes: auditNotes || (newStatus === 'verified' ? 'Automated OCR & GSTN/ITD portal check verified' : undefined),
      kycVerifiedDate: newStatus === 'verified' ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : currentUser.kycVerifiedDate,
      kycDocuments: updatedDocs
    };

    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    showToast(
      'KYC Status Updated',
      `Verification status updated to "${newStatus.toUpperCase()}".`,
      newStatus === 'verified' ? 'success' : newStatus === 'failed' ? 'warning' : 'info'
    );
  };

  // Admin Audit Log State
  const [adminAuditLogs, setAdminAuditLogs] = useSyncedState<AdminAuditLogItem>('admin_audit_logs', []);

  const addAdminAuditLog = (logData: Omit<AdminAuditLogItem, 'id' | 'timestamp' | 'adminId' | 'adminName'>) => {
    const newLog: AdminAuditLogItem = {
      id: `aud-${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      adminId: currentUser?.id || 'admin-1',
      adminName: currentUser?.name || 'Compliance Officer',
      ...logData
    };
    setAdminAuditLogs(prev => [newLog, ...prev]);
  };

  // Admin: Update User KYC Status directly & persist to user account
  const adminUpdateUserKycStatus = (userId: string, newStatus: KycStatus, rejectionReason?: string, auditNotes?: string) => {
    const targetUser = registeredUsers.find(u => u.id === userId);
    if (!targetUser) return;

    const currentDocs = targetUser.kycDocuments && targetUser.kycDocuments.length > 0
      ? targetUser.kycDocuments
      : getDefaultKycDocuments(targetUser.role, targetUser);

    const updatedDocs = currentDocs.map(doc => {
      if (newStatus === 'verified') {
        return { ...doc, status: 'verified' as const, rejectionReason: undefined };
      }
      if (newStatus === 'failed') {
        return {
          ...doc,
          status: doc.required ? ('failed' as const) : doc.status,
          rejectionReason: rejectionReason || 'Document check failed verification criteria.'
        };
      }
      return doc;
    });

    const updatedUser: User = {
      ...targetUser,
      kycStatus: newStatus,
      kycCompletedAlertSeen: newStatus === 'verified' ? false : targetUser.kycCompletedAlertSeen,
      kycRejectionReason: newStatus === 'failed' ? (rejectionReason || 'Statutory verification check failed.') : undefined,
      kycAuditNotes: auditNotes || (newStatus === 'verified' ? 'Approved by SCALIA Compliance Officer after NSDL/MCA verification' : undefined),
      kycVerifiedDate: newStatus === 'verified' ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : targetUser.kycVerifiedDate,
      kycDocuments: updatedDocs
    };

    setRegisteredUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
    if (currentUser?.id === userId) {
      setCurrentUser(updatedUser);
    }

    addAdminAuditLog({
      targetType: 'kyc',
      targetId: userId,
      targetName: targetUser.name,
      action: `KYC Status updated to ${newStatus.toUpperCase()}`,
      details: rejectionReason ? `Reason: ${rejectionReason}` : `Compliance audit notes: ${updatedUser.kycAuditNotes}`,
      badge: newStatus === 'verified' ? 'Verified' : newStatus === 'failed' ? 'Rejected' : 'Pending'
    });

    setFreelancers(prev => prev.map(f => f.id === userId || f.userId === userId ? { ...f, kycVerified: newStatus === 'verified' } : f));
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: newStatus === 'verified' ? `KYC Verified: ${targetUser.name}` : newStatus === 'failed' ? `KYC Rejected: ${targetUser.name}` : `KYC Update: ${targetUser.name}`,
        description: newStatus === 'verified'
          ? 'Your documents are verified. Your account is fully active.'
          : newStatus === 'failed'
          ? `Reason: ${rejectionReason || 'Document invalid'}. Please re-upload and submit again.`
          : `Your KYC status is now ${newStatus}.`,
        timestamp: 'Just now',
        read: false,
        type: 'contract'
      },
      ...prev
    ]);
    showToast(
      'User KYC Updated',
      `${targetUser.name}'s status is now ${newStatus.toUpperCase()}. Updated on their live account.`,
      newStatus === 'verified' ? 'success' : 'info'
    );
  };

  // Admin: Review individual uploaded document
  const adminUpdateUserDocumentStatus = (userId: string, docId: string, newStatus: 'verified' | 'failed' | 'pending', rejectionReason?: string) => {
    const targetUser = registeredUsers.find(u => u.id === userId);
    if (!targetUser) return;

    const currentDocs = targetUser.kycDocuments && targetUser.kycDocuments.length > 0
      ? targetUser.kycDocuments
      : getDefaultKycDocuments(targetUser.role, targetUser);

    const updatedDocs = currentDocs.map(d => {
      if (d.id === docId) {
        return {
          ...d,
          status: newStatus,
          rejectionReason: newStatus === 'failed' ? (rejectionReason || 'Document unreadable or invalid') : undefined
        };
      }
      return d;
    });

    const hasFailedRequired = updatedDocs.some(d => d.required && d.status === 'failed');
    const allRequiredVerified = updatedDocs.filter(d => d.required).every(d => d.status === 'verified');
    
    let calculatedKycStatus: KycStatus = targetUser.kycStatus;
    if (hasFailedRequired) {
      calculatedKycStatus = 'failed';
    } else if (allRequiredVerified) {
      calculatedKycStatus = 'verified';
    } else {
      calculatedKycStatus = 'pending';
    }

    const updatedUser: User = {
      ...targetUser,
      kycDocuments: updatedDocs,
      kycStatus: calculatedKycStatus,
      kycCompletedAlertSeen: (calculatedKycStatus === 'verified' && targetUser.kycStatus !== 'verified') ? false : targetUser.kycCompletedAlertSeen,
      kycVerifiedDate: calculatedKycStatus === 'verified' ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : targetUser.kycVerifiedDate,
      kycRejectionReason: hasFailedRequired ? rejectionReason : targetUser.kycRejectionReason
    };

    setRegisteredUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
    if (currentUser?.id === userId) {
      setCurrentUser(updatedUser);
    }

    const docName = currentDocs.find(d => d.id === docId)?.name || 'Document';

    addAdminAuditLog({
      targetType: 'kyc',
      targetId: userId,
      targetName: targetUser.name,
      action: `${docName}: ${newStatus.toUpperCase()}`,
      details: rejectionReason ? `Rejection Reason: ${rejectionReason}` : `Document marked as ${newStatus}`,
      badge: newStatus === 'verified' ? 'Verified' : newStatus === 'failed' ? 'Failed' : 'Pending'
    });

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: newStatus === 'failed' ? `Document Rejected: ${docName}` : `Document ${newStatus === 'verified' ? 'Verified' : 'Updated'}: ${docName}`,
        description: newStatus === 'failed'
          ? `${targetUser.name}: ${rejectionReason || 'Document invalid'}. Please re-upload this document.`
          : `${targetUser.name}: ${docName} is now ${newStatus}.`,
        timestamp: 'Just now',
        read: false,
        type: 'contract'
      },
      ...prev
    ]);
    if (calculatedKycStatus === 'verified' || calculatedKycStatus === 'failed') {
      setFreelancers(prev => prev.map(f => f.id === userId || f.userId === userId ? { ...f, kycVerified: calculatedKycStatus === 'verified' } : f));
    }
    showToast('Document Status Updated', `${docName} set to ${newStatus}.`, 'info');
  };

  // Admin: Block / Unblock User
  const adminToggleUserBlock = (userId: string, isBlocked: boolean, reason?: string) => {
    const targetUser = registeredUsers.find(u => u.id === userId);
    if (!targetUser) return;

    const updatedUser: User = {
      ...targetUser,
      isBlocked,
      accountStatus: isBlocked ? 'blocked' : 'active',
      blockReason: isBlocked ? (reason || 'Account suspended by compliance officer for policy or fraud review.') : undefined,
      blockedAt: isBlocked ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : undefined
    };

    setRegisteredUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
    if (currentUser?.id === userId) {
      setCurrentUser(updatedUser);
    }

    addAdminAuditLog({
      targetType: 'user',
      targetId: userId,
      targetName: targetUser.name,
      action: isBlocked ? 'Account Blocked' : 'Account Unblocked & Restored',
      details: isBlocked ? `Block Reason: ${updatedUser.blockReason}` : 'Account re-activated by compliance officer.',
      badge: isBlocked ? 'Blocked' : 'Active'
    });

    showToast(
      isBlocked ? 'User Blocked' : 'User Re-activated',
      `${targetUser.name} has been ${isBlocked ? 'blocked from all platform operations' : 'restored to active status'}.`,
      isBlocked ? 'warning' : 'success'
    );
  };

  // Admin: Direct Edit User Details
  const adminUpdateUserRoleOrDetails = (userId: string, updates: Partial<User>) => {
    const targetUser = registeredUsers.find(u => u.id === userId);
    if (!targetUser) return;

    const updatedUser: User = {
      ...targetUser,
      ...updates
    };

    setRegisteredUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
    if (currentUser?.id === userId) {
      setCurrentUser(updatedUser);
    }

    addAdminAuditLog({
      targetType: 'user',
      targetId: userId,
      targetName: targetUser.name,
      action: 'Profile Records Modified by Admin',
      details: `Updated fields: ${Object.keys(updates).join(', ')}`,
      badge: 'Updated'
    });

    showToast('User Records Updated', `${targetUser.name}'s account details updated.`, 'success');
  };

  // Admin: Direct Gateway Transfer from One Party to Another (Vault / Nodal Gateway Disbursement)
  const adminDirectGatewayTransfer = (
    fromUserId: string, 
    toUserId: string, 
    amountINR: number, 
    purpose: string, 
    contractId?: string
  ) => {
    const fromUser = registeredUsers.find(u => u.id === fromUserId);
    const toUser = registeredUsers.find(u => u.id === toUserId);
    const amountPaise = amountINR * 100;
    const utr = `UTR${Date.now().toString().slice(-8)}${Math.floor(1000 + Math.random() * 9000)}`;
    const referenceId = `GW_ADMIN_${Math.floor(1000000000 + Math.random() * 9000000000)}`;

    const tx: PaymentTransaction = {
      id: `tx-gw-${Date.now()}`,
      contractId: contractId || 'direct-settlement',
      contractTitle: purpose || 'Direct Inter-Party Settlement',
      type: 'freelancer_payout',
      amountPaise,
      currency: 'INR',
      status: 'success',
      protectionStatus: 'payout_released',
      gateway: 'RBI Nodal Gateway / IMPS FastRoute',
      settlementMode: 'IMPS',
      referenceId,
      utrNumber: utr,
      idempotencyKey: `idemp_gw_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Admin Gateway Settlement: ${purpose} (from ${fromUser?.name || fromUserId} to ${toUser?.name || toUserId})`,
      payerName: fromUser?.companyName || fromUser?.name || 'Client Nodal Holding',
      payeeName: toUser?.name || 'Freelancer Verified Account',
      adminVerified: true
    };

    setTransactions(prev => [tx, ...prev]);

    addAdminAuditLog({
      targetType: 'vault',
      targetId: contractId || referenceId,
      targetName: `${fromUser?.name || 'Client'} → ${toUser?.name || 'Freelancer'}`,
      action: 'Inter-Party Gateway Disbursement',
      details: `₹${amountINR.toLocaleString('en-IN')} routed via Nodal IMPS (UTR: ${utr}). Purpose: ${purpose}`,
      badge: 'Disbursed'
    });

    showToast(
      'Gateway Settlement Dispatched',
      `₹${amountINR.toLocaleString('en-IN')} transferred. UTR: ${utr}`,
      'success'
    );

    return { success: true, utr, referenceId };
  };

  const updateUserKycInfo = (info: {
    panNumber?: string;
    gstNumber?: string;
    aadhaarNumber?: string;
    aadhaarMobileLinked?: boolean;
    aadhaarLinkedPhone?: string;
    bankName?: string;
    bankAccount?: string;
    ifscCode?: string;
    accountHolderName?: string;
    accountType?: 'savings' | 'current';
    upiId?: string;
    companyName?: string;
    cinNumber?: string;
    billingAddress?: string;
    financialYearTurnover?: string;
    auditReportStatus?: string;
    businessType?: 'proprietorship' | 'partnership' | 'llp' | 'company';
  }) => {
    if (!currentUser) return;

    const existingDocs = currentUser.kycDocuments && currentUser.kycDocuments.length > 0
      ? currentUser.kycDocuments
      : getDefaultKycDocuments(currentUser.role, currentUser);

    // If the client changes the business type, rebuild the document list for that type.
    // Files already uploaded for a document that still applies are kept.
    const businessTypeChanged = currentUser.role === 'client'
      && !!info.businessType
      && info.businessType !== (currentUser.businessType || 'company');
    const currentDocs: KycDocumentItem[] = businessTypeChanged
      ? getDefaultKycDocuments('client', { ...currentUser, ...info, businessType: info.businessType }).map(fresh => {
          const old = existingDocs.find(d => d.id === fresh.id);
          if (old && old.fileName) {
            return { ...old, name: fresh.name, category: fresh.category, required: fresh.required, notes: fresh.notes };
          }
          return { ...fresh, status: 'pending' as const, fileName: undefined, fileSize: undefined, uploadedAt: undefined, rejectionReason: undefined };
        })
      : existingDocs;

    const updatedDocs = currentDocs.map(doc => {
      if (doc.category === 'pan' && info.panNumber) {
        return { ...doc, docNumber: info.panNumber };
      }
      if (doc.category === 'gstin' && info.gstNumber) {
        return { ...doc, docNumber: info.gstNumber, status: 'pending' as const };
      }
      if (doc.category === 'aadhaar' && info.aadhaarNumber) {
        return { ...doc, docNumber: info.aadhaarNumber };
      }
      if (doc.category === 'aadhaar_mobile_link' && (info.aadhaarLinkedPhone || info.aadhaarMobileLinked !== undefined)) {
        return { 
          ...doc, 
          docNumber: info.aadhaarLinkedPhone || doc.docNumber,
          status: info.aadhaarMobileLinked !== false ? ('verified' as const) : ('failed' as const)
        };
      }
      if (doc.category === 'bank_proof') {
        const bankStr = info.bankAccount 
          ? `${info.bankName || 'Bank'} A/C: ${info.bankAccount} (IFSC: ${info.ifscCode || 'IFSC'}) · UPI: ${info.upiId || 'Active'}`
          : info.upiId 
          ? `UPI: ${info.upiId}` 
          : doc.docNumber;
        return { ...doc, docNumber: bankStr };
      }
      if (doc.category === 'incorporation' && info.cinNumber) {
        return { ...doc, docNumber: info.cinNumber };
      }
      if (doc.category === 'financial_statement' && info.financialYearTurnover) {
        return { ...doc, docNumber: `Turnover: ${info.financialYearTurnover} · FY24 Audited` };
      }
      if (doc.category === 'business_address' && info.billingAddress) {
        return { ...doc, docNumber: info.billingAddress };
      }
      return doc;
    });

    const needsUpload = businessTypeChanged && updatedDocs.some(d => d.required && !d.fileName);
    const updatedUser: User = {
      ...currentUser,
      ...info,
      ...(businessTypeChanged
        ? { kycStatus: (needsUpload ? 'incomplete' : 'pending') as KycStatus, kycRejectionReason: undefined }
        : {}),
      kycDocuments: updatedDocs
    };

    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    showToast('Statutory Records Updated', 'Your government registration numbers and bank details have been saved.', 'success');
  };

  const submitKycForReview = (updatedDocs?: KycDocumentItem[]) => {
    if (!currentUser) return;

    const finalDocs = (updatedDocs || currentUser.kycDocuments || getDefaultKycDocuments(currentUser.role, currentUser)).map(d => ({
      ...d,
      status: d.required && (d.status === 'failed' || d.status === 'missing') ? ('pending' as const) : d.status,
      rejectionReason: undefined
    }));

    const updatedUser: User = {
      ...currentUser,
      kycStatus: 'pending',
      kycRejectionReason: undefined,
      kycSubmissionDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      kycDocuments: finalDocs
    };

    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));

    showToast(
      'KYC Submitted for Review',
      'Your documents have been submitted to SCALIA Compliance Desk. Review turnaround is typically under 2 hours.',
      'info'
    );
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updatedUser: User = {
      ...currentUser,
      ...updates
    };
    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));

    // If freelancer, keep the marketplace freelancer profile in sync
    if (updatedUser.role === 'freelancer') {
      setFreelancers(prev => prev.map(f => {
        if (f.id === updatedUser.id || f.name === currentUser.name) {
          return {
            ...f,
            name: updatedUser.name,
            title: updatedUser.title,
            avatar: updatedUser.avatar,
            bio: updatedUser.bio,
            location: updatedUser.location,
            hourlyRateINR: updatedUser.hourlyRateINR !== undefined ? updatedUser.hourlyRateINR : f.hourlyRateINR,
            skills: updatedUser.skills || f.skills,
            experienceLevel: (updatedUser.experienceLevel as any) || f.experienceLevel,
            portfolioUrl: updatedUser.portfolioUrl || f.portfolioUrl
          };
        }
        return f;
      }));
    }

    showToast('Profile Updated', 'Your profile details have been saved successfully.', 'success');
  };

  const resetKycToDemoState = (targetState: KycStatus) => {
    if (!currentUser) return;
    const baseDocs = getDefaultKycDocuments(currentUser.role, currentUser);

    if (targetState === 'verified') {
      const verifiedDocs = baseDocs.map(d => ({ ...d, status: 'verified' as const, rejectionReason: undefined }));
      const user: User = {
        ...currentUser,
        kycStatus: 'verified',
        kycCompletedAlertSeen: false,
        kycRejectionReason: undefined,
        kycVerifiedDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        kycDocuments: verifiedDocs
      };
      setCurrentUser(user);
      setRegisteredUsers(prev => prev.map(u => u.id === user.id ? user : u));
      showToast('KYC Completed & Verified', 'All statutory documents are verified. Please verify your bank account via ₹1 transaction.', 'success');
    } else if (targetState === 'pending') {
      const pendingDocs = baseDocs.map(d => ({ ...d, status: d.required ? ('pending' as const) : d.status, rejectionReason: undefined }));
      const user: User = {
        ...currentUser,
        kycStatus: 'pending',
        kycCompletedAlertSeen: false,
        kycRejectionReason: undefined,
        kycSubmissionDate: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        kycDocuments: pendingDocs
      };
      setCurrentUser(user);
      setRegisteredUsers(prev => prev.map(u => u.id === user.id ? user : u));
      showToast('Switched to Pending Review', 'Verification is currently under review by compliance team.', 'info');
    } else if (targetState === 'failed') {
      const reason = currentUser.role === 'freelancer'
        ? 'PAN card scan is blurry and the signature is illegible. Name on bank mandate does not match PAN record.'
        : 'GSTIN status returned "Inactive/Suspended" on GSTN portal. Also, Certificate of Incorporation scan is truncated.';
      const failedDocs = baseDocs.map(d => {
        if (d.category === 'pan' || d.category === 'gstin') {
          return {
            ...d,
            status: 'failed' as const,
            rejectionReason: reason
          };
        }
        return d;
      });
      const user: User = {
        ...currentUser,
        kycStatus: 'failed',
        kycCompletedAlertSeen: false,
        kycRejectionReason: reason,
        kycDocuments: failedDocs
      };
      setCurrentUser(user);
      setRegisteredUsers(prev => prev.map(u => u.id === user.id ? user : u));
      showToast('Switched to Failed Status', 'Verification marked failed with actionable rejection reasons.', 'warning');
    } else if (targetState === 'incomplete') {
      const incompleteDocs = baseDocs.map(d => {
        if (d.category === 'aadhaar' || d.category === 'incorporation' || d.category === 'gstin') {
          return {
            ...d,
            status: 'missing' as const,
            fileName: undefined,
            fileSize: undefined,
            rejectionReason: undefined
          };
        }
        return d;
      });
      const user: User = {
        ...currentUser,
        kycStatus: 'incomplete',
        kycCompletedAlertSeen: false,
        kycRejectionReason: 'Mandatory statutory verification documents are missing.',
        kycDocuments: incompleteDocs
      };
      setCurrentUser(user);
      setRegisteredUsers(prev => prev.map(u => u.id === user.id ? user : u));
      showToast('Switched to Incomplete Status', 'Mandatory documents flagged as missing for re-upload.', 'info');
    }
  };

  const dismissKycCompletedAlert = () => {
    if (!currentUser) return;
    const updatedUser: User = { ...currentUser, kycCompletedAlertSeen: true };
    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const verifyUserBankAccount = (details: {
    bankName?: string;
    bankAccount?: string;
    ifscCode?: string;
    accountHolderName: string;
    accountType?: 'savings' | 'current';
    upiId?: string;
    method: 'UPI' | 'IMPS';
  }) => {
    const utr = `UTR${Date.now().toString().slice(-8)}${Math.floor(1000 + Math.random() * 9000)}`;
    const referenceId = `PENNY1_${Math.floor(100000000 + Math.random() * 900000000)}`;
    if (!currentUser) return { success: false, utr, referenceId };

    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const hasBankAcc = Boolean(details.bankAccount && details.bankAccount.trim().length >= 4);
    const resolvedBankName = details.bankName?.trim() || (details.upiId ? 'UPI Linked Bank' : 'Indian Bank');
    const maskedAcc = hasBankAcc
      ? `••••${details.bankAccount!.slice(-4)}`
      : (details.upiId || 'UPI VPA');
    const existingDocs = currentUser.kycDocuments && currentUser.kycDocuments.length > 0
      ? currentUser.kycDocuments
      : getDefaultKycDocuments(currentUser.role, currentUser);

    const bankDocItem: KycDocumentItem = {
      id: currentUser.role === 'client' ? 'doc-cl-bank' : 'doc-fl-bank',
      name: currentUser.role === 'client'
        ? 'Corporate Bank / UPI Mandate (Verified via ₹1 Transaction)'
        : 'Bank / UPI Mandate (Verified via ₹1 Transaction)',
      category: 'bank_proof',
      required: true,
      status: 'verified',
      fileName: hasBankAcc
        ? `bank_penny_drop_${(details.ifscCode || 'imps').toLowerCase()}.pdf`
        : `upi_verification_receipt_${utr.toLowerCase()}.pdf`,
      fileSize: '420 KB',
      uploadedAt: today,
      docNumber: hasBankAcc
        ? `${resolvedBankName} A/C: ${details.bankAccount} (IFSC: ${details.ifscCode})${details.upiId ? ` · UPI: ${details.upiId}` : ''}`
        : `UPI VPA: ${details.upiId} (${resolvedBankName})`,
      notes: `Verified via ₹1.00 ${details.method} transaction (UTR: ${utr})`
    };

    const hasBankDoc = existingDocs.some(d => d.category === 'bank_proof');
    const updatedDocs = hasBankDoc
      ? existingDocs.map(d => d.category === 'bank_proof' ? bankDocItem : d)
      : [...existingDocs, bankDocItem];

    const updatedUser: User = {
      ...currentUser,
      bankName: resolvedBankName,
      bankAccount: hasBankAcc ? details.bankAccount : currentUser.bankAccount,
      ifscCode: details.ifscCode || currentUser.ifscCode,
      accountHolderName: details.accountHolderName,
      accountType: details.accountType || currentUser.accountType || (currentUser.role === 'client' ? 'current' : 'savings'),
      upiId: details.upiId || currentUser.upiId,
      bankVerified: true,
      bankVerifiedAt: today,
      bankVerificationUtr: utr,
      bankVerificationAmountINR: 1,
      kycCompletedAlertSeen: true,
      kycDocuments: updatedDocs
    };

    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));

    const displayDest = hasBankAcc ? `${resolvedBankName} (${maskedAcc})` : `UPI (${details.upiId})`;

    const pennyTx: PaymentTransaction = {
      id: `tx-bank-verify-${Date.now()}`,
      type: 'refund',
      amountPaise: 100, // ₹1.00
      currency: 'INR',
      status: 'success',
      protectionStatus: 'payout_credited',
      gateway: details.method === 'UPI' ? 'NPCI UPI Gateway (₹1 Verification)' : 'IMPS/NEFT Bank Transfer (₹1 Penny-Drop)',
      settlementMode: details.method,
      referenceId,
      utrNumber: utr,
      bankAccountMasked: displayDest,
      idempotencyKey: `idemp_bank_verify_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `₹1.00 ${details.method} Account Verification (${displayDest}) — Verified & Auto-Refunded`,
      payerName: details.accountHolderName,
      payeeName: 'SCALIA Nodal Bank Verification',
      entryType: 'credit',
      category: 'deposit',
      clientId: currentUser.role === 'client' ? currentUser.id : undefined,
      freelancerId: currentUser.role === 'freelancer' ? currentUser.id : undefined
    };
    setTransactions(prev => [pennyTx, ...prev]);

    setNotifications(prev => [
      {
        id: `notif-bank-${Date.now()}`,
        title: `${details.method === 'UPI' && !hasBankAcc ? 'UPI & Bank' : 'Bank Account'} Verified (₹1)`,
        description: `${displayDest} verified via ₹1.00 ${details.method} transaction. UTR: ${utr}.`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);

    showToast(
      `${details.method === 'UPI' && !hasBankAcc ? 'UPI & Bank Verified ✓' : 'Bank Account Verified ✓'}`,
      `${displayDest} verified via ₹1.00 ${details.method} transaction. UTR: ${utr}`,
      'success'
    );

    return { success: true, utr, referenceId };
  };

  const openAuthModal = (role?: 'freelancer' | 'client', mode: 'login' | 'signup' = 'login') => {
    setAuthModalRole(role);
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthModalMode('login');
  };

  const [projects, setProjects] = useSyncedState<Project>('projects', INITIAL_PROJECTS);
  setLiveCategoryCounts(projects);
  const [freelancers, setFreelancers] = useSyncedState<FreelancerProfile>('freelancers', INITIAL_FREELANCERS);
  const [proposals, setProposals] = useSyncedState<Proposal>('proposals', INITIAL_PROPOSALS);
  const [contracts, setContracts] = useSyncedState<Contract>('contracts', INITIAL_CONTRACTS);
  const [transactions, setTransactions] = useSyncedState<PaymentTransaction>('transactions', INITIAL_TRANSACTIONS);
  const [payouts, setPayouts] = useSyncedState<PayoutRequest>('payouts', INITIAL_PAYOUTS);
  const [disputes, setDisputes] = useSyncedState<Dispute>('disputes', INITIAL_DISPUTES);
  const [reviews, setReviews] = useSyncedState<Review>('reviews', INITIAL_REVIEWS);
  const [conversations, setConversations] = useSyncedState<Conversation>('conversations', INITIAL_CONVERSATIONS);
  const [messages, setMessages] = useSyncedState<Message>('messages', INITIAL_MESSAGES);
  const [notifications, setNotifications] = useSyncedState<NotificationItem>('notifications', INITIAL_NOTIFICATIONS);
  const [withdrawalRequests, setWithdrawalRequests] = useSyncedState<WithdrawalRequest>('withdrawal_requests', []);

  const addFreelancerReview = (reviewData: {
    revieweeId: string;
    projectTitle: string;
    overallRating: number;
    skillRating: number;
    communicationRating: number;
    adherenceRating: number;
    comment: string;
  }) => {
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      contractId: `cnt-rev-${Date.now().toString().slice(-4)}`,
      projectTitle: reviewData.projectTitle.trim() || 'SCALIA Verified Engagement',
      reviewerId: currentUser?.id || 'guest-client',
      reviewerName: currentUser
        ? (currentUser.companyName ? `${currentUser.name} (${currentUser.companyName})` : currentUser.name)
        : 'Verified SCALIA Client',
      reviewerRole: currentUser?.role === 'freelancer' ? 'freelancer' : 'client',
      revieweeId: reviewData.revieweeId,
      overallRating: reviewData.overallRating,
      skillRating: reviewData.skillRating,
      communicationRating: reviewData.communicationRating,
      adherenceRating: reviewData.adherenceRating,
      comment: reviewData.comment.trim(),
      createdAt: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      verifiedProject: true
    };
    setReviews(prev => {
      const updated = [newReview, ...prev];
      const matched = updated.filter(r => r.revieweeId === reviewData.revieweeId);
      const avgStars = matched.length > 0
        ? matched.reduce((sum, r) => sum + r.overallRating, 0) / matched.length
        : 0;
      const computedScore100 = Math.round(avgStars * 20);
      setFreelancers(flPrev => flPrev.map(f => {
        if (f.id === reviewData.revieweeId || f.userId === reviewData.revieweeId) {
          return {
            ...f,
            kaamScore: {
              ...f.kaamScore,
              overall: computedScore100,
              clientSatisfaction: Math.round(avgStars * 4),
              totalCompletedProjects: Math.max(f.kaamScore.totalCompletedProjects, matched.length)
            }
          };
        }
        return f;
      }));
      return updated;
    });
    showToast('Review Published', `Your ${reviewData.overallRating}-star review has been added to the freelancer's profile.`, 'success');
  };

  // Admin Team Hierarchy: Create new Admin ID (Head of Admin, Marketing, Software Developer, Finance, Teams, Sub-Admin)
  const adminCreateTeamMember = (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    title?: string;
    adminTier: AdminTier;
    adminDepartment: AdminDepartment;
    reportsToAdminId: string;
    adminPermissions: AdminPermission[];
  }): { success: boolean; user?: User; message?: string } => {
    const cleanName = data.name.trim();
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPassword = data.password.trim();
    const cleanPhone = data.phone.trim();

    if (!cleanName || !cleanEmail || !cleanEmail.includes('@') || !cleanPassword) {
      showToast('Missing Details', 'Name, valid email, and password are required to create an Admin ID.', 'warning');
      return { success: false, message: 'Name, valid email, and password are required.' };
    }

    if (registeredUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
      showToast('Email Already Exists', 'An account with this email already exists on SCALIA.', 'warning');
      return { success: false, message: 'An account with this email already exists.' };
    }

    const prefixMap: Record<AdminDepartment, string> = {
      executive: 'adm-sup',
      administration: 'adm-head',
      marketing: 'adm-mkt',
      software_developer: 'adm-dev',
      finance: 'adm-fin',
      teams: 'adm-team',
      sub_admin: 'adm-sub'
    };

    const defaultTitleMap: Record<AdminDepartment, string> = {
      executive: 'Super Admin',
      administration: 'Head of Admin',
      marketing: 'Marketing Admin',
      software_developer: 'Software Developer Admin',
      finance: 'Finance Admin',
      teams: 'Teams Operations Admin',
      sub_admin: 'Sub-Admin Officer'
    };

    const newAdminId = `${prefixMap[data.adminDepartment] || 'adm'}-${Date.now().toString(36)}`;
    const parentId = data.reportsToAdminId || 'admin-1';

    const newAdmin: User = {
      id: newAdminId,
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
      authProvider: 'password',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=1e293b&color=ffffff&bold=true`,
      role: 'admin',
      title: data.title?.trim() || defaultTitleMap[data.adminDepartment],
      bio: `SCALIA ${defaultTitleMap[data.adminDepartment]} connected in the organizational governance tree.`,
      location: 'India',
      state: 'Maharashtra',
      phone: cleanPhone || '+91 00000 00000',
      phoneVerified: true,
      kycStatus: 'verified',
      kycCompletedAlertSeen: true,
      memberSince: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      onboardingStage: 'completed',
      documentsSubmitted: true,
      accountStatus: 'active',
      isBlocked: false,
      adminTier: data.adminTier,
      adminDepartment: data.adminDepartment,
      reportsToAdminId: parentId,
      adminPermissions: data.adminPermissions,
      createdByAdminId: currentUser?.id || 'admin-1'
    };

    setRegisteredUsers(prev => [...prev, newAdmin]);

    addAdminAuditLog({
      targetType: 'user',
      targetId: newAdmin.id,
      targetName: newAdmin.name,
      action: 'Admin ID Provisioned',
      details: `Created ${newAdmin.title} (${newAdmin.adminDepartment}) reporting to ${parentId}.`,
      badge: newAdmin.adminTier === 'head_of_admin' ? 'Head of Admin' : 'Admin Added'
    });

    showToast('Admin ID Created', `${newAdmin.name} (${newAdmin.title}) added to the Super Admin hierarchy.`, 'success');
    return { success: true, user: newAdmin };
  };

  // Admin Team Hierarchy: Update Admin role, department, parent node, permissions, or password
  const adminUpdateTeamMember = (
    adminId: string,
    updates: Partial<Pick<User, 'name' | 'email' | 'phone' | 'password' | 'title' | 'adminTier' | 'adminDepartment' | 'reportsToAdminId' | 'adminPermissions'>>
  ): { success: boolean; message?: string } => {
    const target = registeredUsers.find(u => u.id === adminId && u.role === 'admin');
    if (!target) {
      return { success: false, message: 'Admin account not found.' };
    }
    if (updates.reportsToAdminId === adminId) {
      showToast('Invalid Hierarchy', 'An admin node cannot report to itself.', 'warning');
      return { success: false, message: 'An admin node cannot report to itself.' };
    }
    if (updates.email) {
      const cleanEmail = updates.email.trim().toLowerCase();
      if (registeredUsers.some(u => u.id !== adminId && u.email.toLowerCase() === cleanEmail)) {
        showToast('Duplicate Email', 'Another account already uses this email address.', 'warning');
        return { success: false, message: 'Email already in use.' };
      }
      updates.email = cleanEmail;
    }

    const updatedUser: User = {
      ...target,
      ...updates,
      // Protect root super admin tier & parent
      adminTier: adminId === 'admin-1' ? 'super_admin' : (updates.adminTier || target.adminTier),
      reportsToAdminId: adminId === 'admin-1' ? undefined : (updates.reportsToAdminId !== undefined ? updates.reportsToAdminId : target.reportsToAdminId)
    };

    setRegisteredUsers(prev => prev.map(u => u.id === adminId ? updatedUser : u));
    if (currentUser?.id === adminId) {
      setCurrentUser(updatedUser);
    }

    addAdminAuditLog({
      targetType: 'user',
      targetId: adminId,
      targetName: updatedUser.name,
      action: 'Admin Hierarchy Updated',
      details: `Updated ${Object.keys(updates).join(', ')} for ${updatedUser.title}.`,
      badge: 'Hierarchy'
    });

    showToast('Admin Updated', `${updatedUser.name}'s hierarchy & access settings were saved.`, 'success');
    return { success: true };
  };

  // Admin: Permanently delete any User or Admin ID (except root Super Admin 'admin-1')
  const adminDeleteUserAccount = (userId: string): { success: boolean; message?: string } => {
    if (userId === 'admin-1') {
      showToast('Protected Root Account', 'The primary Super Admin account cannot be deleted.', 'warning');
      return { success: false, message: 'Root Super Admin cannot be deleted.' };
    }

    const target = registeredUsers.find(u => u.id === userId);
    if (!target) {
      return { success: false, message: 'Account not found.' };
    }

    const fallbackParentId = target.reportsToAdminId || 'admin-1';

    setRegisteredUsers(prev =>
      prev
        .filter(u => u.id !== userId)
        .map(u =>
          u.role === 'admin' && u.reportsToAdminId === userId
            ? { ...u, reportsToAdminId: fallbackParentId }
            : u
        )
    );

    if (target.role === 'freelancer') {
      setFreelancers(prev => prev.filter(f => f.userId !== userId && f.id !== userId));
    }

    if (currentUser?.id === userId) {
      logout();
    }

    addAdminAuditLog({
      targetType: 'user',
      targetId: userId,
      targetName: target.name,
      action: target.role === 'admin' ? 'Admin ID Deleted' : 'User ID Deleted',
      details: `Permanently removed ${target.email} (${target.role}) from SCALIA.`,
      badge: 'Deleted'
    });

    showToast('ID Deleted', `${target.name} (${target.email}) has been permanently removed.`, 'info');
    return { success: true };
  };

  // Super Admin: Wipe all test/user registrations & operational records for a fresh clean panel
  const adminResetFreshPanel = (includeSubAdmins = false) => {
    setRegisteredUsers(prev =>
      prev.filter(u => {
        if (u.id === 'admin-1') return true;
        if (!includeSubAdmins && u.role === 'admin') return true;
        return false;
      })
    );
    setFreelancers([]);
    setProjects([]);
    setProposals([]);
    setContracts([]);
    setTransactions([]);
    setPayouts([]);
    setDisputes([]);
    setReviews([]);
    setConversations([]);
    setMessages([]);
    setNotifications([]);
    setWithdrawalRequests([]);
    setAdminAuditLogs([]);
    setVaultDocuments([]);

    showToast(
      'Fresh Panel Ready',
      includeSubAdmins
        ? 'All test users, sub-admins, and operational records were cleared.'
        : 'All non-admin user registrations and test records were cleared while preserving your Admin hierarchy.',
      'success'
    );
  };

  const [platformSettings] = useState<PlatformFeeSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (title: string, description?: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: ToastMessage = { id, title, description, type };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const addProject = (newProjectData: Omit<Project, 'id' | 'createdAt' | 'proposalsCount' | 'slug'>): Project => {
    const newId = `proj-${Date.now()}`;
    const slug = newProjectData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const project: Project = {
      ...newProjectData,
      id: newId,
      slug,
      createdAt: 'Just now',
      proposalsCount: 0
    };
    setProjects(prev => [project, ...prev]);

    // Send notification to client
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Project Published',
      description: `"${project.title}" is now live and accepting proposals.`,
      timestamp: 'Just now',
      read: false,
      type: 'contract'
    };
    setNotifications(prev => [newNotif, ...prev]);

    return project;
  };

  const submitProposal = (proposalData: Omit<Proposal, 'id' | 'submittedAt' | 'status'>) => {
    const newProposal: Proposal = {
      ...proposalData,
      id: `prop-${Date.now()}`,
      status: 'submitted',
      submittedAt: 'Just now'
    };
    setProposals(prev => [newProposal, ...prev]);

    // Increment proposal count on project
    setProjects(prev => prev.map(p => {
      if (p.id === proposalData.projectId) {
        return { ...p, proposalsCount: p.proposalsCount + 1 };
      }
      return p;
    }));

    // Notification
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'New Proposal Submitted',
        description: `${proposalData.freelancerName} submitted a proposal for ₹${proposalData.proposedAmountINR.toLocaleString('en-IN')}.`,
        timestamp: 'Just now',
        read: false,
        type: 'bid'
      },
      ...prev
    ]);
  };

  const submitAuctionBid = (projectId: string, bidAmountINR: number): { success: boolean; message: string } => {
    const project = projects.find(p => p.id === projectId);
    if (!project || !project.auctionSettings) {
      return { success: false, message: 'This project does not have an active SmartBid auction.' };
    }

    const { lowestCurrentBidINR, floorPriceINR, minDecrementINR } = project.auctionSettings;

    if (bidAmountINR < floorPriceINR) {
      return { 
        success: false, 
        message: `Bid cannot be lower than floor price of ₹${floorPriceINR.toLocaleString('en-IN')} (to prevent predatory rate deflation).` 
      };
    }

    if (bidAmountINR > lowestCurrentBidINR - minDecrementINR) {
      return { 
        success: false, 
        message: `Bid must be at least ₹${minDecrementINR.toLocaleString('en-IN')} lower than current lowest bid (Max allowed: ₹${(lowestCurrentBidINR - minDecrementINR).toLocaleString('en-IN')}).` 
      };
    }

    // Valid bid! Update project auctionSettings
    if (!currentUser) {
      showToast('Sign In Required', 'Please sign in to place an auction bid.', 'warning');
      return { success: false, message: 'Please sign in to place an auction bid.' };
    }

    setProjects(prev => prev.map(p => {
      if (p.id === projectId && p.auctionSettings) {
        return {
          ...p,
          proposalsCount: p.proposalsCount + 1,
          auctionSettings: {
            ...p.auctionSettings,
            lowestCurrentBidINR: bidAmountINR,
            activeBidsCount: p.auctionSettings.activeBidsCount + 1
          }
        };
      }
      return p;
    }));

    // Add proposal
    const auctionProposal: Proposal = {
      id: `prop-auc-${Date.now()}`,
      projectId,
      freelancerId: currentUser.id,
      freelancerName: currentUser.name,
      freelancerAvatar: currentUser.avatar,
      freelancerTitle: currentUser.title,
      kaamScore: 94, // or calculate from profile
      proposedAmountINR: bidAmountINR,
      deliveryTimelineDays: 14,
      coverLetter: `Auction bid submitted at ₹${bidAmountINR.toLocaleString('en-IN')} with guaranteed on-time delivery under Project Vault.`,
      portfolioSamples: ['Automated OCR Microservice'],
      milestones: [
        { title: 'Core Extraction & Vision Grounding', description: 'Mandatory field extraction', amountINR: Math.round(bidAmountINR * 0.5), durationDays: 7 },
        { title: 'GSTR Reconciliation & CSV Sync', description: 'Discrepancy engine handoff', amountINR: Math.round(bidAmountINR * 0.5), durationDays: 7 }
      ],
      status: 'submitted',
      submittedAt: 'Just now',
      isAuctionBid: true
    };
    setProposals(prev => [auctionProposal, ...prev]);

    return { 
      success: true, 
      message: `Your bid of ₹${bidAmountINR.toLocaleString('en-IN')} has been logged in the audit trail!` 
    };
  };

  const shortlistProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p => p.id === proposalId ? { ...p, status: 'shortlisted' } : p));
  };

  const acceptProposalAndCreateContract = (proposalId: string): Contract => {
    const proposal = proposals.find(p => p.id === proposalId);
    if (!proposal) throw new Error('Proposal not found');

    const project = projects.find(p => p.id === proposal.projectId);
    const contractId = `cnt-${Date.now()}`;

    // Convert proposal milestones to contract milestones in 'proposed' status
    const contractMilestones: ContractMilestone[] = proposal.milestones.map((m, idx) => ({
      id: `ms-${contractId}-${idx + 1}`,
      title: m.title,
      description: m.description,
      amountPaise: m.amountINR * 100, // paise
      status: 'proposed',
      dueDate: `In ${m.durationDays * (idx + 1)} days`
    }));

    const totalPaise = proposal.proposedAmountINR * 100;

    const newContract: Contract = {
      id: contractId,
      projectId: proposal.projectId,
      projectTitle: project?.title || 'Freelance Engagement',
      category: project?.category || 'Web Development',
      clientId: project?.clientId || currentUser?.id || '',
      clientName: project?.clientName || currentUser?.name || 'Client',
      clientCompany: project?.clientCompany || currentUser?.companyName || 'Client Org',
      freelancerId: proposal.freelancerId,
      freelancerName: proposal.freelancerName,
      freelancerAvatar: proposal.freelancerAvatar,
      totalAmountPaise: totalPaise,
      paidAmountPaise: 0,
      vaultAmountPaise: 0,
      status: 'active',
      startedAt: 'Today',
      milestones: contractMilestones
    };

    setContracts(prev => [newContract, ...prev]);

    // Mark proposal accepted
    setProposals(prev => prev.map(p => p.id === proposalId ? { ...p, status: 'accepted' } : p));

    // Update project status to in_progress
    if (project) {
      setProjects(prev => prev.map(p => p.id === project.id ? { ...p, status: 'in_progress' } : p));
    }

    // Add conversation if doesn't exist
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      projectId: proposal.projectId,
      projectTitle: project?.title || 'Engagement Chat',
      clientId: project?.clientId || currentUser?.id || '',
      clientName: project?.clientName || currentUser?.name || 'Client',
      freelancerId: proposal.freelancerId,
      freelancerName: proposal.freelancerName,
      freelancerAvatar: proposal.freelancerAvatar,
      lastMessage: 'Contract created! Fund the first milestone in Project Vault to kick off.',
      lastMessageTime: 'Just now',
      unreadCount: 1
    };
    setConversations(prev => [newConv, ...prev]);

    // Notifications
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Contract Created',
        description: `Offer accepted with ${proposal.freelancerName}. Milestone 1 is awaiting funding.`,
        timestamp: 'Just now',
        read: false,
        type: 'contract'
      },
      ...prev
    ]);

    return newContract;
  };

  // Direct Work / Normal Tasks (No Bidding)
  const claimDirectTask = (projectId: string) => {
    if (!currentUser) {
      showToast('Sign In Required', 'Please sign in as a freelancer to claim this work.', 'warning');
      return;
    }

    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          status: 'in_progress' as const,
          assignedFreelancerId: currentUser.id,
          assignedFreelancerName: currentUser.name,
          assignedFreelancerAvatar: currentUser.avatar
        };
      }
      return p;
    }));

    showToast(
      'Work Claimed',
      'You have claimed this task. You can now work on it and submit your completed deliverables when ready.',
      'success'
    );
  };

  const submitDirectWork = (projectId: string, submission: { deliverableUrl: string; archiveFileName?: string; notes: string }) => {
    if (!currentUser) {
      showToast('Sign In Required', 'Please sign in as a freelancer to submit deliverables.', 'warning');
      return;
    }

    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const directSubmission = {
      id: `sub-${Date.now()}`,
      freelancerId: currentUser.id,
      freelancerName: currentUser.name,
      freelancerAvatar: currentUser.avatar,
      freelancerTitle: currentUser.title,
      deliverableUrl: submission.deliverableUrl,
      archiveFileName: submission.archiveFileName || 'work-deliverables.zip',
      notes: submission.notes,
      submittedAt: 'Just now',
      status: 'submitted' as const
    };

    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          status: 'in_progress' as const,
          assignedFreelancerId: currentUser.id,
          assignedFreelancerName: currentUser.name,
          assignedFreelancerAvatar: currentUser.avatar,
          directSubmission
        };
      }
      return p;
    }));

    // Send notification to client
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Work Deliverable Submitted',
        description: `${currentUser.name} has submitted deliverables for "${project.title}". Review and approve payment.`,
        timestamp: 'Just now',
        read: false,
        type: 'milestone'
      },
      ...prev
    ]);

    showToast(
      'Work Submitted Successfully',
      `Deliverables for "${project.title.slice(0, 40)}..." have been sent to the client for verification.`,
      'success'
    );
  };

  // ---------- Withdrawals: User requests -> Admin approves / rejects ----------
  const getAvailableWithdrawalBalancePaise = (userId?: string): number => {
    const uid = userId || currentUser?.id;
    if (!uid) return 0;
    const u = registeredUsers.find(x => x.id === uid) || currentUser;
    const profile = freelancers.find(f => f.id === uid || f.userId === uid || (u ? f.name === u.name : false));
    const earned = profile?.totalEarningsPaise || 0;
    const locked = withdrawalRequests
      .filter(r => r.userId === uid && (r.status === 'pending' || r.status === 'approved'))
      .reduce((acc, r) => acc + r.amountPaise, 0);
    return Math.max(0, earned - locked);
  };

  const requestWithdrawal = (data: {
    amountINR: number;
    method: 'IMPS' | 'NEFT' | 'UPI';
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    accountHolderName?: string;
    upiId?: string;
    note?: string;
  }): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: 'Please sign in first.' };
    const amountPaise = Math.round((data.amountINR || 0) * 100);
    if (!amountPaise || amountPaise < 10000) return { success: false, message: 'Minimum withdrawal is ₹100.' };
    const available = getAvailableWithdrawalBalancePaise(currentUser.id);
    if (amountPaise > available) {
      return { success: false, message: `Insufficient balance. Available: ₹${(available / 100).toLocaleString('en-IN')}.` };
    }
    if (data.method === 'UPI') {
      if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test((data.upiId || '').trim())) {
        return { success: false, message: 'Enter a valid UPI ID (example: name@okaxis).' };
      }
    } else {
      if (!/^\d{9,18}$/.test((data.accountNumber || '').trim())) return { success: false, message: 'Account number must be 9 to 18 digits.' };
      if (!/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test((data.ifscCode || '').trim())) return { success: false, message: 'Enter a valid IFSC code (example: HDFC0000240).' };
      if (!(data.accountHolderName || '').trim()) return { success: false, message: 'Enter the account holder name.' };
    }

    const req: WithdrawalRequest = {
      id: `wd-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role === 'client' ? 'client' : 'freelancer',
      amountPaise,
      method: data.method,
      bankName: data.bankName?.trim(),
      accountNumber: data.accountNumber?.trim(),
      ifscCode: data.ifscCode?.trim().toUpperCase(),
      accountHolderName: data.accountHolderName?.trim(),
      upiId: data.upiId?.trim(),
      note: data.note?.trim(),
      status: 'pending',
      requestedAt: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setWithdrawalRequests(prev => [req, ...prev]);
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Withdrawal Request Pending',
        description: `${currentUser.name} requested a withdrawal of ₹${(amountPaise / 100).toLocaleString('en-IN')} via ${data.method}. Admin must approve or reject.`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);
    showToast('Withdrawal Request Sent', 'Your request is sent to the admin for approval.', 'success');
    return { success: true, message: 'Request sent to admin. You will be notified once it is approved or rejected.' };
  };

  const adminApproveWithdrawal = (id: string) => {
    if (currentUser?.role !== 'admin') {
      showToast('Admin Only', 'Only the admin can approve withdrawals.', 'warning');
      return;
    }
    const req = withdrawalRequests.find(r => r.id === id);
    if (!req || req.status !== 'pending') return;
    const utr = `UTR${new Date().getFullYear()}${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const nowStr = 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const masked = req.accountNumber ? `A/C ***${req.accountNumber.slice(-4)}` : '';
    const destination = req.method === 'UPI' ? `UPI: ${req.upiId}` : `${req.bankName || 'Bank'} ${masked} (${req.ifscCode})`;

    setWithdrawalRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' as const, reviewedAt: nowStr, utrReference: utr, adminNote: undefined } : r));

    const payout: PayoutRequest = {
      id: `pout-${Date.now()}`,
      freelancerId: req.userId,
      freelancerName: req.userName,
      amountPaise: req.amountPaise,
      tdsPaise: 0,
      netAmountPaise: req.amountPaise,
      payoutMethod: req.method === 'UPI' ? 'UPI' : 'NEFT_IMPS',
      destinationDetail: destination,
      bankName: req.bankName,
      ifscCode: req.ifscCode,
      status: 'completed',
      utrReference: utr,
      requestedAt: req.requestedAt,
      completedAt: 'Just now'
    };
    setPayouts(prev => [payout, ...prev]);

    const tx: PaymentTransaction = {
      id: `tx-wd-${Date.now()}`,
      type: 'freelancer_payout',
      category: 'payout_credit',
      entryType: 'credit',
      amountPaise: req.amountPaise,
      netCreditPaise: req.amountPaise,
      currency: 'INR',
      status: 'success',
      protectionStatus: 'payout_credited',
      gateway: req.method === 'UPI' ? 'IMPS/UPI Payout' : 'IMPS/NEFT Bank Transfer',
      settlementMode: req.method,
      referenceId: utr,
      utrNumber: utr,
      bankAccountMasked: destination,
      idempotencyKey: `idemp_wd_${id}`,
      timestamp: nowStr,
      description: `Admin-approved withdrawal of ₹${(req.amountPaise / 100).toLocaleString('en-IN')} sent to ${destination}`,
      payerName: 'SCALIA Nodal Settlement Account',
      payeeName: req.userName,
      freelancerId: req.userId,
      freelancerName: req.userName
    };
    setTransactions(prev => [tx, ...prev]);

    addAdminAuditLog({
      targetType: 'vault',
      targetId: id,
      targetName: req.userName,
      action: 'Withdrawal Approved',
      details: `₹${(req.amountPaise / 100).toLocaleString('en-IN')} sent via ${req.method} to ${destination}. UTR: ${utr}`,
      badge: 'Disbursed'
    });
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Withdrawal Approved',
        description: `${req.userName}: ₹${(req.amountPaise / 100).toLocaleString('en-IN')} sent to ${destination}. UTR: ${utr}`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);
    showToast('Withdrawal Approved', `₹${(req.amountPaise / 100).toLocaleString('en-IN')} sent to ${req.userName}. UTR: ${utr}`, 'success');
  };

  const adminRejectWithdrawal = (id: string, reason: string) => {
    if (currentUser?.role !== 'admin') {
      showToast('Admin Only', 'Only the admin can reject withdrawals.', 'warning');
      return;
    }
    const req = withdrawalRequests.find(r => r.id === id);
    if (!req || req.status !== 'pending') return;
    const cleanReason = reason.trim() || 'Rejected by admin. Please check your details and request again.';
    setWithdrawalRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' as const, adminNote: cleanReason, reviewedAt: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : r));
    addAdminAuditLog({
      targetType: 'vault',
      targetId: id,
      targetName: req.userName,
      action: 'Withdrawal Rejected',
      details: `₹${(req.amountPaise / 100).toLocaleString('en-IN')}: ${cleanReason}`,
      badge: 'Rejected'
    });
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Withdrawal Rejected',
        description: `${req.userName}: ₹${(req.amountPaise / 100).toLocaleString('en-IN')} was not approved. Reason: ${cleanReason}`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);
    showToast('Withdrawal Rejected', 'The amount stays in the user balance.', 'warning');
  };

  // ---------- Admin approval flow: Client approves -> Admin accepts -> Payout ----------
  const isAdminUser = () => currentUser?.role === 'admin';

  const requestAdminPaymentApproval = (contractId: string, milestoneId: string): { success: boolean; utr: string } => {
    const contract = contracts.find(c => c.id === contractId);
    const ms = contract?.milestones.find(m => m.id === milestoneId);
    if (!contract || !ms) return { success: false, utr: '' };

    if (ms.adminApprovalStatus === 'pending') {
      showToast('Already Sent to Admin', 'This payment is already waiting for admin approval.', 'info');
      return { success: true, utr: 'PENDING_ADMIN_APPROVAL' };
    }

    setContracts(prev => prev.map(c => {
      if (c.id !== contractId) return c;
      return {
        ...c,
        milestones: c.milestones.map(m => m.id === milestoneId
          ? { ...m, adminApprovalStatus: 'pending' as const, clientApprovedAt: 'Just now', adminApprovalNote: undefined }
          : m)
      };
    }));

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Payment Awaiting Admin Approval',
        description: `Client approved "${ms.title}" (₹${(ms.amountPaise / 100).toLocaleString('en-IN')}) on "${contract.projectTitle}". Admin must accept to release payout.`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);

    showToast(
      'Sent to Admin for Approval',
      'Your approval is recorded. The payout will be released to the freelancer once the admin accepts.',
      'success'
    );
    return { success: true, utr: 'PENDING_ADMIN_APPROVAL' };
  };

  const adminAcceptMilestonePayment = (contractId: string, milestoneId: string) => {
    if (!isAdminUser()) {
      showToast('Admin Only', 'Only the admin can accept and release this payment.', 'warning');
      return;
    }
    const c = contracts.find(x => x.id === contractId);
    const m = c?.milestones.find(x => x.id === milestoneId);
    const res = approveAndReleaseMilestone(contractId, milestoneId);
    addAdminAuditLog({
      targetType: 'vault',
      targetId: contractId,
      targetName: c?.projectTitle || contractId,
      action: 'Payment Accepted by Admin',
      details: `Milestone "${m?.title || milestoneId}" released to ${c?.freelancerName || 'freelancer'}. UTR: ${res.utr}`,
      badge: 'Disbursed'
    });
    showToast('Payment Accepted & Released', `Payout sent to ${c?.freelancerName || 'freelancer'}. UTR: ${res.utr}`, 'success');
  };

  const adminRejectMilestonePayment = (contractId: string, milestoneId: string, reason: string) => {
    if (!isAdminUser()) {
      showToast('Admin Only', 'Only the admin can reject this payment.', 'warning');
      return;
    }
    const c = contracts.find(x => x.id === contractId);
    const m = c?.milestones.find(x => x.id === milestoneId);
    const cleanReason = reason.trim() || 'Rejected by admin. Please re-verify the deliverables.';
    setContracts(prev => prev.map(ct => ct.id !== contractId ? ct : {
      ...ct,
      milestones: ct.milestones.map(ms => ms.id === milestoneId
        ? { ...ms, adminApprovalStatus: 'rejected' as const, adminApprovalNote: cleanReason }
        : ms)
    }));
    addAdminAuditLog({
      targetType: 'vault',
      targetId: contractId,
      targetName: c?.projectTitle || contractId,
      action: 'Payment Rejected by Admin',
      details: `Milestone "${m?.title || milestoneId}": ${cleanReason}`,
      badge: 'Rejected'
    });
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Payment Rejected by Admin',
        description: `"${m?.title || 'Milestone'}" was not accepted: ${cleanReason}`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);
    showToast('Payment Rejected', 'The client and freelancer have been notified.', 'warning');
  };

  const adminAcceptDirectPayment = (projectId: string) => {
    if (!isAdminUser()) {
      showToast('Admin Only', 'Only the admin can accept and release this payment.', 'warning');
      return;
    }
    const p = projects.find(x => x.id === projectId);
    approveDirectWorkAndReleasePayment(projectId);
    addAdminAuditLog({
      targetType: 'vault',
      targetId: projectId,
      targetName: p?.title || projectId,
      action: 'Direct Work Payment Accepted by Admin',
      details: `Payout released to ${p?.directSubmission?.freelancerName || 'freelancer'}.`,
      badge: 'Disbursed'
    });
  };

  const adminRejectDirectPayment = (projectId: string, reason: string) => {
    if (!isAdminUser()) {
      showToast('Admin Only', 'Only the admin can reject this payment.', 'warning');
      return;
    }
    const p = projects.find(x => x.id === projectId);
    const cleanReason = reason.trim() || 'Rejected by admin. Please re-verify the deliverables.';
    setProjects(prev => prev.map(pr => pr.id === projectId && pr.directSubmission
      ? { ...pr, directSubmission: { ...pr.directSubmission, adminApprovalStatus: 'rejected' as const, adminApprovalNote: cleanReason } }
      : pr));
    addAdminAuditLog({
      targetType: 'vault',
      targetId: projectId,
      targetName: p?.title || projectId,
      action: 'Direct Work Payment Rejected by Admin',
      details: cleanReason,
      badge: 'Rejected'
    });
    showToast('Payment Rejected', 'The client and freelancer have been notified.', 'warning');
  };

  const approveDirectWorkAndReleasePayment = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project || !project.directSubmission) return;

    // Client approval does NOT release money. It goes to the admin for acceptance first.
    if (!isAdminUser()) {
      if (project.directSubmission.adminApprovalStatus === 'pending') {
        showToast('Already Sent to Admin', 'This payment is already waiting for admin approval.', 'info');
        return;
      }
      setProjects(prev => prev.map(p => p.id === projectId && p.directSubmission
        ? { ...p, directSubmission: { ...p.directSubmission, adminApprovalStatus: 'pending' as const, clientApprovedAt: 'Just now', adminApprovalNote: undefined } }
        : p));
      setNotifications(prev => [
        {
          id: `notif-${Date.now()}`,
          title: 'Payment Awaiting Admin Approval',
          description: `Client approved the work for "${project.title}". Admin must accept to release the payout.`,
          timestamp: 'Just now',
          read: false,
          type: 'payment'
        },
        ...prev
      ]);
      showToast('Sent to Admin for Approval', 'Your approval is recorded. Payout will be released once the admin accepts.', 'success');
      return;
    }

    const payoutAmount = project.fixedPriceINR || project.budgetMaxINR || 5000;
    const payoutPaise = payoutAmount * 100;
    const platformFeePaise = Math.round(payoutPaise * (platformSettings.freelancerFeePercent / 100));
    const tdsPaise = Math.round(payoutPaise * (platformSettings.tdsPercent / 100));
    const netPayoutPaise = payoutPaise - platformFeePaise - tdsPaise;

    // Update project state
    setProjects(prev => prev.map(p => {
      if (p.id === projectId && p.directSubmission) {
        return {
          ...p,
          status: 'completed' as const,
          directSubmission: {
            ...p.directSubmission,
            status: 'approved' as const,
            adminApprovalStatus: 'approved' as const,
            reviewedAt: 'Just now'
          }
        };
      }
      return p;
    }));

    // Add ledger transaction
    const tx: PaymentTransaction = {
      id: `tx-direct-${Date.now()}`,
      type: 'milestone_release',
      amountPaise: payoutPaise,
      currency: 'INR',
      status: 'success',
      gateway: 'Razorpay Sandbox',
      referenceId: `rel_direct_${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      idempotencyKey: `idemp_direct_${projectId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Direct Work Payment Release for "${project.title}"`,
      payerName: project.clientCompany || project.clientName,
      payeeName: project.directSubmission.freelancerName
    };

    setTransactions(prev => [tx, ...prev]);

    // Update freelancer earnings
    setFreelancers(prev => prev.map(f => {
      if (f.id === project.directSubmission?.freelancerId || f.userId === project.directSubmission?.freelancerId) {
        return {
          ...f,
          totalEarningsPaise: f.totalEarningsPaise + netPayoutPaise,
          kaamScore: {
            ...f.kaamScore,
            totalCompletedProjects: f.kaamScore.totalCompletedProjects + 1
          }
        };
      }
      return f;
    }));

    // Notification
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Payment Released!',
        description: `₹${(netPayoutPaise / 100).toLocaleString('en-IN')} has been credited to ${project.directSubmission?.freelancerName} for "${project.title}".`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);

    showToast(
      'Work Approved & Payment Released',
      `₹${payoutAmount.toLocaleString('en-IN')} released to ${project.directSubmission.freelancerName}.`,
      'success'
    );
  };

  const requestDirectWorkRevision = (projectId: string, revisionNotes: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project || !project.directSubmission) return;

    setProjects(prev => prev.map(p => {
      if (p.id === projectId && p.directSubmission) {
        return {
          ...p,
          directSubmission: {
            ...p.directSubmission,
            status: 'revision_requested' as const,
            revisionNotes
          }
        };
      }
      return p;
    }));

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Adjustment Requested',
        description: `Client requested adjustments for "${project.title}": "${revisionNotes.slice(0, 60)}..."`,
        timestamp: 'Just now',
        read: false,
        type: 'milestone'
      },
      ...prev
    ]);

    showToast(
      'Revision Requested',
      'Freelancer has been notified with your adjustment notes.',
      'info'
    );
  };

  const fundMilestoneInVault = (contractId: string, milestoneId: string, paymentMethod: string) => {
    let fundedAmountPaise = 0;
    let milestoneTitle = '';

    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const updatedMilestones = c.milestones.map(m => {
          if (m.id === milestoneId) {
            fundedAmountPaise = m.amountPaise;
            milestoneTitle = m.title;
            return { ...m, status: 'funded_in_vault' as const };
          }
          return m;
        });
        return {
          ...c,
          vaultAmountPaise: c.vaultAmountPaise + fundedAmountPaise,
          milestones: updatedMilestones
        };
      }
      return c;
    }));

    // Record ledger entry
    const newTx: PaymentTransaction = {
      id: `tx-${Date.now()}`,
      contractId,
      milestoneId,
      type: 'milestone_fund',
      amountPaise: fundedAmountPaise,
      currency: 'INR',
      status: 'success',
      gateway: paymentMethod.includes('Razorpay') ? 'Razorpay Sandbox' : 'Cashfree Sandbox',
      referenceId: `pay_RZP_${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      idempotencyKey: `idemp_fund_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Project Vault Deposit: ${milestoneTitle} (Secured via ${paymentMethod})`,
      payerName: currentUser ? currentUser.name : 'Client',
      payeeName: 'SCALIA Project Vault Protected Holding'
    };
    setTransactions(prev => [newTx, ...prev]);

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Milestone Funded in Vault',
        description: `₹${(fundedAmountPaise / 100).toLocaleString('en-IN')} secured in Project Vault for "${milestoneTitle}". Work may begin.`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);
  };

  const submitMilestoneDeliverable = (contractId: string, milestoneId: string, deliverableUrl: string, notes: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const newScan: DeliveryActivityScan = {
          id: `scan-${Date.now()}`,
          step: 'shipped_review',
          title: 'Deliverables Shipped for Client Inspection',
          description: notes ? `Dispatched deliverable package: "${notes.slice(0, 80)}" · Link: ${deliverableUrl}` : `Shipped deliverable package: ${deliverableUrl}`,
          location: 'Staging Delivery Inspection Center',
          timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actorName: currentUser?.name || c.freelancerName,
          actorRole: 'freelancer',
          status: 'in_progress',
          metadata: { deliverableUrl }
        };
        const updatedScans = c.deliveryActivityScans ? [newScan, ...c.deliveryActivityScans] : [newScan];
        return {
          ...c,
          deliveryStatus: 'shipped_review',
          deliveryActivityScans: updatedScans,
          milestones: c.milestones.map(m => {
            if (m.id === milestoneId) {
              return {
                ...m,
                status: 'submitted',
                deliverableUrl,
                deliverableNotes: notes,
                submittedAt: 'Just now'
              };
            }
            return m;
          })
        };
      }
      return c;
    }));

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Deliverable Shipped for Review',
        description: `Work has been shipped for client inspection. Track live delivery status in Work Tracker.`,
        timestamp: 'Just now',
        read: false,
        type: 'milestone'
      },
      ...prev
    ]);
  };

  const requestMilestoneRevision = (contractId: string, milestoneId: string, feedbackNotes: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const newScan: DeliveryActivityScan = {
          id: `scan-${Date.now()}`,
          step: 'in_development',
          title: 'Package Sent Back for Targeted Revision',
          description: `Client requested modifications: "${feedbackNotes.slice(0, 100)}"`,
          location: 'Client QA Gate, Revision Desk',
          timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actorName: currentUser?.name || c.clientName,
          actorRole: 'client',
          status: 'in_progress'
        };
        const updatedScans = c.deliveryActivityScans ? [newScan, ...c.deliveryActivityScans] : [newScan];
        return {
          ...c,
          deliveryStatus: 'in_development',
          deliveryActivityScans: updatedScans,
          milestones: c.milestones.map(m => {
            if (m.id === milestoneId) {
              return {
                ...m,
                status: 'revision_requested',
                revisionNotes: feedbackNotes
              };
            }
            return m;
          })
        };
      }
      return c;
    }));

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Revision Requested',
        description: `Client requested adjustments: "${feedbackNotes.slice(0, 60)}..."`,
        timestamp: 'Just now',
        read: false,
        type: 'milestone'
      },
      ...prev
    ]);
  };

  const approveAndReleaseMilestone = (contractId: string, milestoneId: string): { success: boolean; utr: string } => {
    // Only the admin can actually release money. Others send it for admin approval.
    if (!isAdminUser()) {
      return requestAdminPaymentApproval(contractId, milestoneId);
    }
    let releasedAmountPaise = 0;
    let milestoneTitle = '';
    let freelancerName = '';
    let contractTitle = '';
    let contractClientId = '';
    let contractFreelancerId = '';
    let contractClientCompany = 'Client';
    const utr = `CMS${Date.now().toString().slice(-9)}${Math.floor(1000000 + Math.random() * 9000000)}`;

    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        if (c.dealClosed) {
          return c;
        }

        freelancerName = c.freelancerName;
        contractTitle = c.projectTitle;
        contractClientId = c.clientId;
        contractFreelancerId = c.freelancerId;
        contractClientCompany = c.clientCompany || c.clientName;

        const updatedMilestones = c.milestones.map(m => {
          if (m.id === milestoneId) {
            releasedAmountPaise = m.amountPaise;
            milestoneTitle = m.title;
            return {
              ...m,
              status: 'approved_released' as const,
              adminApprovalStatus: 'approved' as const,
              releasedAt: 'Just now'
            };
          }
          return m;
        });

        const allFinished = updatedMilestones.every(m => m.status === 'approved_released');

        const utrScan: DeliveryActivityScan = {
          id: `scan-utr-${Date.now()}`,
          step: 'delivered_credited',
          title: 'Package Delivered & Payout Credited to Bank Account',
          description: `Final deliverable accepted! ₹${((releasedAmountPaise * 0.94) / 100).toLocaleString('en-IN')} net payout settled to freelancer bank account via IMPS. UTR: ${utr}. Deal marked complete.`,
          location: 'NPCI IMPS Core Gateway / Bank Settlement Desk',
          timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actorName: 'SCALIA Nodal Switch',
          actorRole: 'bank',
          status: 'completed',
          metadata: { utr, amountINR: (releasedAmountPaise * 0.94) / 100 }
        };
        const inspectScan: DeliveryActivityScan = {
          id: `scan-insp-${Date.now()}`,
          step: 'inspection',
          title: 'Quality Verification Completed & Sign-off Granted',
          description: `Deliverables verified and accepted by ${contractClientCompany}. Payout released from Project Vault.`,
          location: 'Client QA Desk, Acceptance Terminal',
          timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actorName: currentUser?.name || contractClientCompany,
          actorRole: 'client',
          status: 'completed'
        };
        const updatedScans = c.deliveryActivityScans 
          ? [utrScan, inspectScan, ...c.deliveryActivityScans]
          : [utrScan, inspectScan];

        return {
          ...c,
          paidAmountPaise: c.paidAmountPaise + releasedAmountPaise,
          vaultAmountPaise: Math.max(0, c.vaultAmountPaise - releasedAmountPaise),
          status: allFinished ? 'completed' : c.status,
          dealClosed: allFinished ? true : c.dealClosed,
          closedAt: allFinished ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : c.closedAt,
          deliveryStatus: allFinished ? 'delivered_credited' : 'in_development',
          workProgressPercent: allFinished ? 100 : c.workProgressPercent,
          deliveryActivityScans: updatedScans,
          milestones: updatedMilestones
        };
      }
      return c;
    }));

    if (releasedAmountPaise === 0) {
      releasedAmountPaise = 1500000;
    }

    // Financial ledger updates:
    // 1. Release from vault to freelancer gross
    // 2. Deduct 5% platform service fee
    // 3. Deduct 1% TDS Section 194-O (remitted to CBDT)
    const platformFeePaise = Math.round(releasedAmountPaise * (platformSettings.freelancerFeePercent / 100));
    const tdsPaise = Math.round(releasedAmountPaise * (platformSettings.tdsPercent / 100));
    const netEarningsPaise = releasedAmountPaise - platformFeePaise - tdsPaise;
    const releaseRef = `REL_PAY_${Math.floor(1000000000 + Math.random() * 9000000000)}`;

    const txRelease: PaymentTransaction = {
      id: `tx-rel-${Date.now()}`,
      contractId,
      milestoneId,
      contractTitle: contractTitle || `Contract #${contractId}`,
      type: 'milestone_release',
      category: 'payout_credit',
      entryType: 'credit',
      amountPaise: netEarningsPaise,
      grossAmountPaise: releasedAmountPaise,
      platformFeePaise,
      tdsPaise,
      netCreditPaise: netEarningsPaise,
      currency: 'INR',
      status: 'success',
      protectionStatus: 'payout_released',
      gateway: 'IMPS Bank Transfer',
      settlementMode: 'IMPS',
      referenceId: releaseRef,
      utrNumber: utr,
      idempotencyKey: `idemp_rel_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Vault Release & Bank Payout: "${milestoneTitle}" approved. Net payout transferred to verified bank account.`,
      payerName: 'SCALIA Project Vault Protected Holding',
      payeeName: freelancerName,
      clientId: contractClientId,
      freelancerId: contractFreelancerId,
      freelancerName,
      clientName: contractClientCompany
    };

    const txFee: PaymentTransaction = {
      id: `tx-fee-${Date.now()}`,
      contractId,
      milestoneId,
      contractTitle: contractTitle || `Contract #${contractId}`,
      type: 'platform_fee',
      category: 'platform_fee',
      entryType: 'debit',
      amountPaise: platformFeePaise,
      grossAmountPaise: releasedAmountPaise,
      currency: 'INR',
      status: 'success',
      gateway: 'Platform Commission Ledger',
      settlementMode: 'Internal Deduction',
      referenceId: `FEE_KS_${Date.now()}`,
      idempotencyKey: `idemp_fee_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `5% SCALIA Service Commission on "${milestoneTitle}" (incl. 18% GST)`,
      payerName: freelancerName,
      payeeName: 'SCALIA Technologies Pvt Ltd',
      clientId: contractClientId,
      freelancerId: contractFreelancerId,
      freelancerName,
      clientName: contractClientCompany
    };

    const txTds: PaymentTransaction = {
      id: `tx-tds-${Date.now()}`,
      contractId,
      milestoneId,
      contractTitle: contractTitle || `Contract #${contractId}`,
      type: 'tds_deduction',
      category: 'tax_tds',
      entryType: 'debit',
      amountPaise: tdsPaise,
      grossAmountPaise: releasedAmountPaise,
      currency: 'INR',
      status: 'success',
      gateway: 'CBDT Tax Pool (NSDL OLTAS)',
      settlementMode: 'Govt Treasury Challan ITNS-281',
      referenceId: `TDS_CHL_${Date.now()}`,
      idempotencyKey: `idemp_tds_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `1% Statutory TDS u/s 194-O on "${milestoneTitle}" deposited to CBDT Govt Tax Pool`,
      payerName: freelancerName,
      payeeName: 'Govt of India (CBDT Tax Pool)',
      clientId: contractClientId,
      freelancerId: contractFreelancerId,
      freelancerName,
      clientName: contractClientCompany
    };

    setTransactions(prev => [txRelease, txFee, txTds, ...prev]);

    // Credit net earnings to the freelancer balance (they withdraw it later with admin approval)
    const earnCt = contracts.find(c => c.id === contractId);
    if (earnCt) {
      setFreelancers(prev => prev.map(f =>
        (f.id === earnCt.freelancerId || f.userId === earnCt.freelancerId || f.name === earnCt.freelancerName)
          ? { ...f, totalEarningsPaise: f.totalEarningsPaise + netEarningsPaise }
          : f
      ));
    }

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Milestone Approved & Released',
        description: `₹${(releasedAmountPaise / 100).toLocaleString('en-IN')} approved. Net payout of ₹${(netEarningsPaise / 100).toLocaleString('en-IN')} settled to verified bank account (UTR: ${utr}).`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);

    return { success: true, utr };
  };

  const updateWorkDeliveryProgress = (contractId: string, progressPercent: number, notes?: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const scan: DeliveryActivityScan = {
          id: `scan-${Date.now()}`,
          step: progressPercent >= 100 ? 'shipped_review' : 'in_development',
          title: progressPercent >= 100 ? 'Sprint Completed · 100% Ready' : `Work Progress Update: ${progressPercent}% Completed`,
          description: notes || `Production sprint advanced to ${progressPercent}% by ${currentUser?.name || c.freelancerName}.`,
          location: 'Freelancer Dev Environment / Work Desk',
          timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actorName: currentUser?.name || c.freelancerName,
          actorRole: 'freelancer',
          status: progressPercent >= 100 ? 'completed' : 'in_progress',
          metadata: { progressPercent }
        };
        return {
          ...c,
          workProgressPercent: progressPercent,
          deliveryStatus: progressPercent >= 100 ? 'shipped_review' : 'in_development',
          deliveryActivityScans: c.deliveryActivityScans ? [scan, ...c.deliveryActivityScans] : [scan]
        };
      }
      return c;
    }));

    showToast('Work Progress Logged', `Delivery sprint progress updated to ${progressPercent}%.`, 'success');
  };

  const shipWorkDeliverables = (contractId: string, milestoneId: string, deliverableUrl: string, notes: string) => {
    submitMilestoneDeliverable(contractId, milestoneId, deliverableUrl, notes);
    showToast('Work Package Shipped', 'Deliverables dispatched for client inspection.', 'success');
  };

  const extendDeliveryDeadline = (contractId: string, additionalDays: number, reason: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const currentDays = c.deliveryDaysRemaining || 7;
        const newDays = currentDays + additionalDays;
        const scan: DeliveryActivityScan = {
          id: `scan-${Date.now()}`,
          step: 'in_development',
          title: `Delivery Schedule Extended (+${additionalDays} Days)`,
          description: `ETA extended by mutual agreement. Reason: "${reason.slice(0, 100)}". New delivery window in ${newDays} days.`,
          location: 'SCALIA Delivery Schedule Desk',
          timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actorName: currentUser?.name || 'Authorized Party',
          actorRole: currentUser?.role === 'client' ? 'client' : 'freelancer',
          status: 'in_progress'
        };
        return {
          ...c,
          deliveryDaysRemaining: newDays,
          deliveryActivityScans: c.deliveryActivityScans ? [scan, ...c.deliveryActivityScans] : [scan]
        };
      }
      return c;
    }));

    showToast('Delivery Date Extended', `Estimated delivery extended by ${additionalDays} days.`, 'info');
  };

  const approveWorkDeliveryAndRelease = (contractId: string, milestoneId: string) => {
    const res = approveAndReleaseMilestone(contractId, milestoneId);
    if (res.utr !== 'PENDING_ADMIN_APPROVAL') {
      showToast('Delivery Accepted & Payout Sent', 'IMPS transfer initiated to freelancer bank account.', 'success');
    }
    return res;
  };

  const logProjectWorkAction = (
    contractId: string,
    actionData: {
      actionTitle: string;
      actionDetails: string;
      category: WorkActionLog['category'];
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
      progressPercent?: number;
      currentFocus?: string;
    }
  ) => {
    const actorRole = (currentUser?.role === 'client' ? 'client' : 'freelancer') as 'client' | 'freelancer';
    const actorName = currentUser?.name || (actorRole === 'client' ? 'Client' : 'Freelancer');
    const timestampStr = 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newLog: WorkActionLog = {
      id: `act-${Date.now()}`,
      actionTitle: actionData.actionTitle,
      actionDetails: actionData.actionDetails,
      category: actionData.category,
      timestamp: timestampStr,
      actorName,
      actorRole,
      hasProblem: !!actionData.hasProblem,
      problemDetails: actionData.problemDetails,
      problemResolution: actionData.problemResolution,
      problemStatus: actionData.problemStatus || (actionData.hasProblem ? (actionData.problemResolution ? 'resolved' : 'client_input_needed') : undefined),
      deliverableLinks: actionData.deliverableLinks,
      progressPercentAfterAction: actionData.progressPercent
    };

    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const nextProgress = actionData.progressPercent !== undefined ? actionData.progressPercent : c.workProgressPercent;
        const nextFocus = actionData.currentFocus || c.currentWorkFocus;
        const updatedLogs = [newLog, ...(c.workActionLogs || [])];
        const blockerCount = updatedLogs.filter(l => l.hasProblem && l.problemStatus === 'client_input_needed').length;

        // Also add activity scan for backward compatibility
        const activityScan: DeliveryActivityScan = {
          id: `scan-${Date.now()}`,
          step: (nextProgress || 0) >= 100 ? 'shipped_review' : 'in_development',
          title: actionData.actionTitle,
          description: actionData.actionDetails,
          location: 'Project Development Studio',
          timestamp: timestampStr,
          actorName,
          actorRole,
          status: 'completed',
          metadata: {
            progressPercent: nextProgress,
            deliverableUrl: actionData.deliverableLinks?.stagingUrl || actionData.deliverableLinks?.githubUrl
          }
        };

        return {
          ...c,
          workProgressPercent: nextProgress,
          currentWorkFocus: nextFocus,
          activeBlockerCount: blockerCount,
          workActionLogs: updatedLogs,
          deliveryActivityScans: c.deliveryActivityScans ? [activityScan, ...c.deliveryActivityScans] : [activityScan]
        };
      }
      return c;
    }));

    // Notification to counterpart
    const contract = contracts.find(c => c.id === contractId);
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: actionData.hasProblem ? '⚠️ Problem / Blocker Logged on Project' : '⚡ New Work Action Logged',
        description: `"${actionData.actionTitle}" logged by ${actorName} on ${contract?.projectTitle || 'project'}.`,
        timestamp: 'Just now',
        read: false,
        type: 'contract'
      },
      ...prev
    ]);

    showToast(
      actionData.hasProblem ? 'Work Action & Blocker Logged' : 'Work Action Recorded',
      `"${actionData.actionTitle}" added to the project work log.`,
      'success'
    );
  };

  const updateProjectWorkFocus = (contractId: string, currentFocus: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        return {
          ...c,
          currentWorkFocus: currentFocus
        };
      }
      return c;
    }));
    showToast('Work Focus Updated', `Current ongoing focus set to: "${currentFocus}"`, 'info');
  };

  const addClientFeedbackToWorkAction = (contractId: string, logId: string, feedbackNote: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        return {
          ...c,
          workActionLogs: (c.workActionLogs || []).map(l => {
            if (l.id === logId) {
              return { ...l, clientFeedbackNote: feedbackNote };
            }
            return l;
          })
        };
      }
      return c;
    }));
    showToast('Feedback Added', 'Your note has been posted to the freelancer.', 'success');
  };

  const resolveWorkActionProblem = (contractId: string, logId: string, resolutionNote: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const updatedLogs = (c.workActionLogs || []).map(l => {
          if (l.id === logId) {
            return {
              ...l,
              problemStatus: 'resolved' as const,
              problemResolution: resolutionNote || l.problemResolution || 'Resolved by mutual coordination'
            };
          }
          return l;
        });
        const blockerCount = updatedLogs.filter(l => l.hasProblem && l.problemStatus === 'client_input_needed').length;
        return {
          ...c,
          activeBlockerCount: blockerCount,
          workActionLogs: updatedLogs
        };
      }
      return c;
    }));
    showToast('Problem Resolved', 'Status updated to Resolved in the project work log.', 'success');
  };

  const requestFreelancerPayout = (freelancerId: string, amountINR: number, method: 'UPI' | 'NEFT_IMPS', destination: string) => {
    const grossPaise = amountINR * 100;
    const utr = `UTR${new Date().getFullYear()}${Math.floor(100000000000 + Math.random() * 900000000000)}`;

    const newPayout: PayoutRequest = {
      id: `pout-${Date.now()}`,
      freelancerId,
      freelancerName: currentUser?.name || 'Freelancer',
      amountPaise: grossPaise,
      tdsPaise: 0, // already deducted at release
      netAmountPaise: grossPaise,
      payoutMethod: method,
      destinationDetail: destination,
      status: 'completed',
      utrReference: utr,
      requestedAt: 'Just now',
      completedAt: 'Just now'
    };

    setPayouts(prev => [newPayout, ...prev]);

    const txPayout: PaymentTransaction = {
      id: `tx-pout-${Date.now()}`,
      type: 'freelancer_payout',
      amountPaise: grossPaise,
      currency: 'INR',
      status: 'success',
      gateway: 'IMPS/UPI Payout',
      referenceId: utr,
      idempotencyKey: `idemp_pout_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Instant ${method} Payout to ${destination}`,
      payerName: 'SCALIA Nodal Settlement Account',
      payeeName: currentUser?.name || 'Freelancer'
    };

    setTransactions(prev => [txPayout, ...prev]);

    return { success: true, utr };
  };

  const depositToPaymentVault = (
    contractId: string, 
    milestoneId: string, 
    amountINR: number, 
    paymentMethod: string, 
    gatewayDetails?: { bankName?: string; upiId?: string; cardLast4?: string }
  ) => {
    const paise = amountINR * 100;
    const refId = `PG_RZP_${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    const contract = contracts.find(c => c.id === contractId);
    const milestone = contract?.milestones.find(m => m.id === milestoneId);
    const contractTitle = contract?.projectTitle || 'Project Milestone Contract';
    const milestoneTitle = milestone?.title || 'Deliverable Milestone';
    const clientName = contract?.clientCompany || contract?.clientName || currentUser?.name || 'Client Hirer';

    // Update contract state
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        const updatedMilestones = c.milestones.map(m => {
          if (m.id === milestoneId) {
            return { ...m, status: 'funded_in_vault' as const };
          }
          return m;
        });
        return {
          ...c,
          vaultAmountPaise: c.vaultAmountPaise + paise,
          milestones: updatedMilestones
        };
      }
      return c;
    }));

    // Record Gateway Deposit & Vault Transaction
    const tx: PaymentTransaction = {
      id: `tx-dep-${Date.now()}`,
      contractId,
      milestoneId,
      contractTitle,
      type: 'milestone_fund',
      category: 'deposit',
      entryType: 'debit',
      amountPaise: paise,
      grossAmountPaise: paise,
      currency: 'INR',
      status: 'success',
      protectionStatus: 'vault_locked',
      gateway: paymentMethod,
      settlementMode: paymentMethod.toLowerCase().includes('upi') ? 'UPI' : paymentMethod.toLowerCase().includes('banking') ? 'NetBanking' : 'Corporate Nodal Transfer',
      referenceId: refId,
      idempotencyKey: `idemp_vault_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Vault Deposit: "${milestoneTitle}" funded via ${paymentMethod} into Protected Vault`,
      payerName: clientName,
      payeeName: 'SCALIA Protected Vault',
      clientId: contract?.clientId || currentUser?.id || '',
      freelancerId: contract?.freelancerId || '',
      freelancerName: contract?.freelancerName || 'Assigned Freelancer',
      clientName: clientName
    };

    setTransactions(prev => [tx, ...prev]);

    // Send notifications to both Client and Freelancer
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}-1`,
        title: 'Funds Secured in Vault',
        description: `₹${amountINR.toLocaleString('en-IN')} deposited into Admin Vault for "${milestoneTitle}". Money is securely held until work is verified.`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);

    showToast(
      'Payment Deposit Successful',
      `₹${amountINR.toLocaleString('en-IN')} secured in Admin Nodal Account for "${milestoneTitle}".`,
      'success'
    );

    return { success: true, referenceId: refId };
  };

  const releasePayoutToFreelancer = (contractId: string, milestoneId: string, releasedByAdmin = false) => {
    // Only the admin can actually release money. Others send it for admin approval.
    if (!isAdminUser()) {
      requestAdminPaymentApproval(contractId, milestoneId);
      return { success: true, referenceId: 'PENDING_ADMIN_APPROVAL' };
    }
    let releasedPaise = 0;
    let milestoneTitle = '';
    let freelancerName = '';
    let contractTitle = '';
    let contractClientId = '';
    let contractFreelancerId = '';
    let contractClientCompany = 'Client';

    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        // If deal is already closed, do not allow further changes
        if (c.dealClosed) {
          return c;
        }

        freelancerName = c.freelancerName;
        contractTitle = c.projectTitle;
        contractClientId = c.clientId;
        contractFreelancerId = c.freelancerId;
        contractClientCompany = c.clientCompany || c.clientName;

        const updatedMilestones = c.milestones.map(m => {
          if (m.id === milestoneId) {
            releasedPaise = m.amountPaise;
            milestoneTitle = m.title;
            return {
              ...m,
              status: 'approved_released' as const,
              adminApprovalStatus: 'approved' as const,
              releasedAt: 'Just now'
            };
          }
          return m;
        });

        const allFinished = updatedMilestones.every(m => m.status === 'approved_released');

        return {
          ...c,
          paidAmountPaise: c.paidAmountPaise + releasedPaise,
          vaultAmountPaise: Math.max(0, c.vaultAmountPaise - releasedPaise),
          status: allFinished ? 'closed' : c.status,
          dealClosed: allFinished ? true : c.dealClosed,
          closedAt: allFinished ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : c.closedAt,
          milestones: updatedMilestones
        };
      }
      return c;
    }));

    if (releasedPaise === 0) {
      releasedPaise = 1500000;
    }

    const platformFeePaise = Math.round(releasedPaise * (platformSettings.freelancerFeePercent / 100));
    const tdsPaise = Math.round(releasedPaise * (platformSettings.tdsPercent / 100));
    const netEarningsPaise = releasedPaise - platformFeePaise - tdsPaise;
    const releaseRef = `REL_PAY_${Math.floor(1000000000 + Math.random() * 9000000000)}`;

    const txRelease: PaymentTransaction = {
      id: `tx-rel-${Date.now()}`,
      contractId,
      milestoneId,
      contractTitle,
      type: 'milestone_release',
      category: 'payout_credit',
      entryType: 'credit',
      amountPaise: releasedPaise,
      grossAmountPaise: releasedPaise,
      platformFeePaise,
      tdsPaise,
      netCreditPaise: netEarningsPaise,
      currency: 'INR',
      status: 'success',
      protectionStatus: 'payout_released',
      gateway: 'SCALIA Nodal Protected Payments',
      settlementMode: 'IMPS',
      referenceId: releaseRef,
      idempotencyKey: `idemp_rel_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `${releasedByAdmin ? 'Admin-Arbitrated' : 'Client-Approved'} Payout Release for "${milestoneTitle || 'Milestone'}"`,
      payerName: 'SCALIA Protected Vault',
      payeeName: freelancerName || 'Freelancer',
      clientId: contractClientId,
      freelancerId: contractFreelancerId,
      freelancerName,
      clientName: contractClientCompany
    };

    const txFee: PaymentTransaction = {
      id: `tx-fee-${Date.now()}`,
      contractId,
      milestoneId,
      contractTitle,
      type: 'platform_fee',
      category: 'platform_fee',
      entryType: 'debit',
      amountPaise: platformFeePaise,
      grossAmountPaise: releasedPaise,
      platformFeePaise,
      currency: 'INR',
      status: 'success',
      gateway: 'SCALIA Billing Platform',
      settlementMode: 'Corporate Nodal Transfer',
      referenceId: `fee_KS_${Date.now()}`,
      idempotencyKey: `idemp_fee_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `5% SCALIA Service Fee (incl. 18% GST) on "${milestoneTitle || 'Milestone'}"`,
      payerName: freelancerName || 'Freelancer',
      payeeName: 'SCALIA Technologies Pvt Ltd',
      clientId: contractClientId,
      freelancerId: contractFreelancerId,
      freelancerName,
      clientName: contractClientCompany
    };

    const txTds: PaymentTransaction = {
      id: `tx-tds-${Date.now()}`,
      contractId,
      milestoneId,
      contractTitle,
      type: 'tds_deduction',
      category: 'tax_tds',
      entryType: 'debit',
      amountPaise: tdsPaise,
      grossAmountPaise: releasedPaise,
      tdsPaise,
      currency: 'INR',
      status: 'success',
      gateway: 'Income Tax Dept Portal',
      settlementMode: 'Corporate Nodal Transfer',
      referenceId: `tds_194O_${Date.now()}`,
      idempotencyKey: `idemp_tds_${milestoneId}_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `1% Statutory TDS Deducted u/s 194-O (Challan ITNS-281 for PAN: ABCPS1234F)`,
      payerName: freelancerName || 'Freelancer',
      payeeName: 'Government of India (CBDT Central Pool)',
      clientId: contractClientId,
      freelancerId: contractFreelancerId,
      freelancerName,
      clientName: contractClientCompany
    };

    setTransactions(prev => [txRelease, txFee, txTds, ...prev]);

    // Update freelancer earnings
    setFreelancers(prev => prev.map(f => {
      if (f.name === freelancerName || f.id === contractFreelancerId || f.userId === contractFreelancerId) {
        return {
          ...f,
          totalEarningsPaise: f.totalEarningsPaise + netEarningsPaise
        };
      }
      return f;
    }));

    // Notification
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Payout Released',
        description: `₹${(releasedPaise / 100).toLocaleString('en-IN')} released to freelancer. Net earnings ₹${(netEarningsPaise / 100).toLocaleString('en-IN')} ready for bank account payout.`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);

    showToast(
      'Payout Sent to Freelancer',
      `₹${(releasedPaise / 100).toLocaleString('en-IN')} released by Admin. Deal closed permanently upon completion.`,
      'success'
    );

    return { success: true, referenceId: releaseRef };
  };

  const withdrawPayoutToBankAccount = (
    freelancerId: string, 
    amountINR: number, 
    bankDetails: { 
      bankName: string; 
      accountNumber: string; 
      ifscCode: string; 
      accountHolderName: string; 
      payoutMode?: 'IMPS' | 'NEFT';
      contractId?: string;
      contractTitle?: string;
      milestoneId?: string;
      milestoneTitle?: string;
      clientId?: string;
      clientName?: string;
      grossAmountINR?: number;
      platformFeeINR?: number;
      tdsINR?: number;
    }
  ) => {
    const netPaise = amountINR * 100;
    const grossPaise = bankDetails.grossAmountINR ? bankDetails.grossAmountINR * 100 : netPaise;
    const feePaise = bankDetails.platformFeeINR ? bankDetails.platformFeeINR * 100 : Math.round(grossPaise * 0.05);
    const tdsPaise = bankDetails.tdsINR ? bankDetails.tdsINR * 100 : Math.round(grossPaise * 0.01);
    const mode = bankDetails.payoutMode || 'IMPS';
    const utr = `UTR${new Date().getFullYear()}${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const maskedAccount = `A/C ***${bankDetails.accountNumber.slice(-4)}`;

    const newPayout: PayoutRequest = {
      id: `pout-bank-${Date.now()}`,
      freelancerId,
      freelancerName: bankDetails.accountHolderName || currentUser?.name || 'Freelancer',
      amountPaise: grossPaise,
      tdsPaise: tdsPaise,
      netAmountPaise: netPaise,
      payoutMethod: 'NEFT_IMPS',
      destinationDetail: `${bankDetails.bankName} - ${maskedAccount} (${bankDetails.ifscCode})`,
      bankName: bankDetails.bankName,
      ifscCode: bankDetails.ifscCode,
      status: 'completed',
      utrReference: utr,
      requestedAt: 'Just now',
      completedAt: 'Just now'
    };

    setPayouts(prev => [newPayout, ...prev]);

    const txPayout: PaymentTransaction = {
      id: `tx-bank-pout-${Date.now()}`,
      contractId: bankDetails.contractId,
      milestoneId: bankDetails.milestoneId,
      contractTitle: bankDetails.contractTitle,
      type: 'freelancer_payout',
      category: 'payout_credit',
      entryType: 'credit',
      amountPaise: netPaise,
      grossAmountPaise: grossPaise,
      platformFeePaise: feePaise,
      tdsPaise: tdsPaise,
      netCreditPaise: netPaise,
      currency: 'INR',
      status: 'success',
      protectionStatus: 'payout_credited',
      vaultStatus: 'payout_credited',
      gateway: 'IMPS/NEFT Bank Transfer',
      settlementMode: mode,
      referenceId: utr,
      utrNumber: utr,
      bankAccountMasked: `${bankDetails.bankName} (${maskedAccount})`,
      idempotencyKey: `idemp_bank_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Direct Bank Account Payout via ${mode}: ₹${amountINR.toLocaleString('en-IN')} credited to ${maskedAccount} (IFSC: ${bankDetails.ifscCode})`,
      payerName: 'SCALIA Nodal Settlement Account',
      payeeName: `${bankDetails.accountHolderName || currentUser?.name || 'Freelancer'} (${bankDetails.bankName})`,
      clientId: bankDetails.clientId || '',
      freelancerId,
      freelancerName: bankDetails.accountHolderName || currentUser?.name || 'Freelancer',
      clientName: bankDetails.clientName || 'Client'
    };

    setTransactions(prev => [txPayout, ...prev]);

    // Notification
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Bank Payout Credited',
        description: `₹${amountINR.toLocaleString('en-IN')} credited to ${bankDetails.bankName} (${maskedAccount}) via ${mode}. UTR: ${utr}`,
        timestamp: 'Just now',
        read: false,
        type: 'payment'
      },
      ...prev
    ]);

    showToast(
      'Payout Credited to Bank Account',
      `₹${amountINR.toLocaleString('en-IN')} sent via ${mode} to ${bankDetails.bankName}. UTR: ${utr}`,
      'success'
    );

    return { success: true, utr };
  };

  const adminOverrideVault = (
    contractId: string, 
    milestoneId: string, 
    action: 'release_to_freelancer' | 'refund_to_client' | 'freeze_vault', 
    adminNotes: string
  ) => {
    if (action === 'release_to_freelancer') {
      releasePayoutToFreelancer(contractId, milestoneId, true);
    } else if (action === 'refund_to_client') {
      const contract = contracts.find(c => c.id === contractId);
      const milestone = contract?.milestones.find(m => m.id === milestoneId);
      const amountPaise = milestone?.amountPaise || 1500000;

      const txRefund: PaymentTransaction = {
        id: `tx-ref-${Date.now()}`,
        contractId,
        milestoneId,
        contractTitle: contract?.projectTitle,
        type: 'refund',
        amountPaise,
        currency: 'INR',
        status: 'success',
        protectionStatus: 'refunded',
        adminVerified: true,
        gateway: 'Razorpay Sandbox (Refund)',
        referenceId: `REF_ADMIN_${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        idempotencyKey: `idemp_ref_${Date.now()}`,
        timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        description: `Admin Refund to Client: ${adminNotes || 'Dispute resolution outcome'}`,
        payerName: 'SCALIA Admin Nodal Account',
        payeeName: contract?.clientCompany || contract?.clientName || 'Client'
      };

      setTransactions(prev => [txRefund, ...prev]);
      showToast('Admin Refund Executed', `₹${(amountPaise / 100).toLocaleString('en-IN')} refunded to client account.`, 'info');
    } else {
      showToast('Funds Frozen by Admin', 'Funds placed under compliance hold.', 'warning');
    }
  };

  const refundClientDeposit = (contractId: string, amountINR: number, reason: string) => {
    const paise = amountINR * 100;
    const contract = contracts.find(c => c.id === contractId);
    const clientName = contract?.clientCompany || contract?.clientName || currentUser?.name || 'Client';

    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        return {
          ...c,
          vaultAmountPaise: Math.max(0, c.vaultAmountPaise - paise),
          status: 'cancelled',
          dealClosed: true,
          closedAt: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        };
      }
      return c;
    }));

    const txRefund: PaymentTransaction = {
      id: `tx-ref-${Date.now()}`,
      contractId,
      contractTitle: contract?.projectTitle,
      type: 'refund',
      amountPaise: paise,
      currency: 'INR',
      status: 'success',
      protectionStatus: 'refunded',
      gateway: 'Direct Bank Transfer / UPI Refund',
      referenceId: `REF_${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      idempotencyKey: `idemp_ref_${Date.now()}`,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: `Client Refund / Withdrawal: ₹${amountINR.toLocaleString('en-IN')} returned to registered bank account (${reason})`,
      payerName: 'SCALIA Admin Protected Vault',
      payeeName: clientName
    };

    setTransactions(prev => [txRefund, ...prev]);

    showToast('Withdrawal Processed', `₹${amountINR.toLocaleString('en-IN')} refunded to your registered corporate bank account.`, 'success');
  };

  const raiseDispute = (contractId: string, milestoneId: string, reason: string, description: string, evidenceNotes: string) => {
    const contract = contracts.find(c => c.id === contractId);
    const milestone = contract?.milestones.find(m => m.id === milestoneId);

    const newDispute: Dispute = {
      id: `disp-${Date.now()}`,
      contractId,
      projectTitle: contract?.projectTitle || 'Contract Engagement',
      milestoneId,
      milestoneTitle: milestone?.title || 'Milestone',
      amountPaise: milestone?.amountPaise || 0,
      raisedByRole: currentUser ? (currentUser.role === 'client' ? 'client' : 'freelancer') : 'client',
      raisedByName: currentUser ? currentUser.name : 'Authorized User',
      reason,
      description,
      evidenceNotes,
      status: 'open',
      createdAt: 'Today'
    };

    setDisputes(prev => [newDispute, ...prev]);

    // Update milestone state to disputed
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        return {
          ...c,
          status: 'disputed',
          milestones: c.milestones.map(m => m.id === milestoneId ? { ...m, status: 'disputed' } : m)
        };
      }
      return c;
    }));

    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Dispute Raised for Arbitration',
        description: `Case #${newDispute.id} created. Project Vault has locked the milestone pending compliance officer review.`,
        timestamp: 'Just now',
        read: false,
        type: 'contract'
      },
      ...prev
    ]);
  };

  const resolveDispute = (disputeId: string, outcome: 'split_50_50' | 'full_refund_to_client' | 'released_to_freelancer', adminNotes: string) => {
    setDisputes(prev => prev.map(d => {
      if (d.id === disputeId) {
        return {
          ...d,
          status: 'resolved',
          resolutionOutcome: outcome,
          adminNotes,
          resolvedAt: 'Today'
        };
      }
      return d;
    }));

    // Unlock contract
    const dispute = disputes.find(d => d.id === disputeId);
    if (dispute) {
      setContracts(prev => prev.map(c => {
        if (c.id === dispute.contractId) {
          return {
            ...c,
            status: 'active',
            milestones: c.milestones.map(m => {
              if (m.id === dispute.milestoneId) {
                return {
                  ...m,
                  status: outcome === 'full_refund_to_client' ? 'refunded' : 'approved_released'
                };
              }
              return m;
            })
          };
        }
        return c;
      }));
    }
  };

  const sendMessage = (
    conversationId: string, 
    text: string, 
    optionsOrAttachment?: string | {
      attachmentName?: string;
      attachmentSize?: string;
      attachmentType?: MessageAttachmentType;
      attachmentUrl?: string;
      attachments?: MessageAttachment[];
      codeSnippet?: { language: string; code: string; filename?: string };
      milestonePayload?: MilestoneSubmissionPayload;
      isDeliverable?: boolean;
    }
  ) => {
    let options: SendMessageOptions = {};
    if (typeof optionsOrAttachment === 'string') {
      options = {
        attachmentName: optionsOrAttachment,
        attachmentSize: '2.4 MB',
        attachmentType: 'document'
      };
    } else if (optionsOrAttachment) {
      options = optionsOrAttachment;
    }

    const activeSender = currentUser;
    if (!activeSender) return;
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: activeSender.id,
      senderName: activeSender.name,
      senderRole: activeSender.role === 'client' ? 'client' : 'freelancer',
      senderAvatar: activeSender.avatar,
      text,
      timestamp: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachmentName: options.attachmentName,
      attachmentSize: options.attachmentSize || (options.attachmentName ? '3.8 MB' : undefined),
      attachmentType: options.attachmentType || (options.attachmentName ? 'document' : undefined),
      attachmentUrl: options.attachmentUrl,
      attachments: options.attachments,
      codeSnippet: options.codeSnippet,
      milestonePayload: options.milestonePayload,
      isDeliverable: options.isDeliverable || !!options.milestonePayload,
      reactions: []
    };

    setMessages(prev => [...prev, newMsg]);

    const summaryText = text 
      || (options.milestonePayload ? `Submitted deliverable for ${options.milestonePayload.milestoneTitle}` : '')
      || (options.attachmentName ? `Shared attachment: ${options.attachmentName}` : '')
      || (options.codeSnippet ? `Shared code snippet (${options.codeSnippet.language})` : 'New message');

    setConversations(prev => prev.map(c => {
      if (c.id === conversationId) {
        return {
          ...c,
          lastMessage: summaryText,
          lastMessageTime: 'Just now',
          unreadCount: 0
        };
      }
      return c;
    }));
  };

  const toggleMessageReaction = (messageId: string, emoji: string) => {
    if (!currentUser) return;
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        const existingReactions = msg.reactions || [];
        const existingIdx = existingReactions.findIndex(r => r.emoji === emoji);

        if (existingIdx >= 0) {
          const currentReaction = existingReactions[existingIdx];
          const hasReacted = currentReaction.users.includes(currentUser.id);
          
          let updatedList;
          if (hasReacted) {
            // Remove user reaction
            const newUsers = currentReaction.users.filter(u => u !== currentUser.id);
            if (newUsers.length === 0) {
              updatedList = existingReactions.filter(r => r.emoji !== emoji);
            } else {
              updatedList = existingReactions.map(r => r.emoji === emoji ? { ...r, count: newUsers.length, users: newUsers } : r);
            }
          } else {
            // Add user reaction
            const newUsers = [...currentReaction.users, currentUser.id];
            updatedList = existingReactions.map(r => r.emoji === emoji ? { ...r, count: newUsers.length, users: newUsers } : r);
          }
          return { ...msg, reactions: updatedList };
        } else {
          // New reaction emoji
          return {
            ...msg,
            reactions: [...existingReactions, { emoji, count: 1, users: [currentUser.id] }]
          };
        }
      }
      return msg;
    }));
  };

  const submitMilestoneFromChat = (
    conversationId: string, 
    contractId: string, 
    milestoneId: string, 
    deliverableUrl: string, 
    notes: string, 
    attachments?: MessageAttachment[]
  ) => {
    // 1. Update the contract milestone state
    submitMilestoneDeliverable(contractId, milestoneId, deliverableUrl, notes);

    // 2. Locate milestone details
    const contract = contracts.find(c => c.id === contractId);
    const milestone = contract?.milestones.find(m => m.id === milestoneId);
    const milestoneTitle = milestone?.title || 'Contract Deliverable';
    const amountPaise = milestone?.amountPaise || 0;

    // 3. Post rich deliverable handover message into the conversation
    sendMessage(conversationId, notes || `Submitted deliverables for review: ${milestoneTitle}`, {
      isDeliverable: true,
      milestonePayload: {
        milestoneId,
        milestoneTitle,
        amountPaise,
        deliverableUrl,
        deliverableNotes: notes,
        status: 'pending_review',
        submittedAt: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      attachments: attachments && attachments.length > 0 ? attachments : [
        {
          name: `${milestoneTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')}-release.zip`,
          size: '28.4 MB',
          type: 'archive',
          url: deliverableUrl,
          extension: 'ZIP'
        },
        {
          name: 'Staging / Production Verification Link',
          size: 'Live URL',
          type: 'link',
          url: deliverableUrl,
          extension: 'WEB'
        }
      ]
    });

    showToast(
      'Deliverables Submitted to Client',
      `Milestone "${milestoneTitle}" is now under review. Client has been notified.`,
      'success'
    );
  };

  const createOrOpenConversation = (freelancerId: string, projectId?: string): string => {
    // Check if conversation already exists for this freelancer
    const existing = conversations.find(c => 
      c.freelancerId === freelancerId && (!projectId || c.projectId === projectId)
    );
    if (existing) {
      return existing.id;
    }

    const freelancer = freelancers.find(f => f.id === freelancerId);
    const project = projectId ? projects.find(p => p.id === projectId) : projects[0];

    const newId = `conv-${Date.now()}`;
    const activeClient = currentUser || PRESET_USERS[0];
    const newConv: Conversation = {
      id: newId,
      projectId: project?.id || 'proj-general',
      projectTitle: project?.title || 'Direct Freelance Consultation',
      category: project?.category || 'General Consultation',
      clientId: activeClient.id,
      clientName: activeClient.name,
      clientAvatar: activeClient.avatar,
      clientCompany: activeClient.role === 'client' ? 'Client Organization' : 'Independent Client',
      freelancerId: freelancerId,
      freelancerName: freelancer?.name || 'Freelancer',
      freelancerAvatar: freelancer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      lastMessage: 'Conversation initiated. Ready to discuss requirements and project milestones.',
      lastMessageTime: 'Just now',
      unreadCount: 0,
      isPinned: false,
      contractStatus: 'none',
      milestoneCount: 0,
      completedMilestones: 0
    };

    setConversations(prev => [newConv, ...prev]);

    // Send initial greeting
    const welcomeMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId: newId,
      senderId: activeClient.id,
      senderName: activeClient.name,
      senderRole: activeClient.role === 'client' ? 'client' : 'freelancer',
      senderAvatar: activeClient.avatar,
      text: `Hello! I would love to connect regarding ${project?.title || 'a potential project collaboration'}.`,
      timestamp: 'Just now'
    };
    setMessages(prev => [...prev, welcomeMsg]);

    return newId;
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const switchRole = (role: 'freelancer' | 'client' | 'admin') => {
    const targetUser = registeredUsers.find(u => u.role === role) || PRESET_USERS.find(u => u.role === role);
    if (targetUser) {
      setCurrentUser(targetUser);
      persistActiveSession(targetUser, role === 'admin' ? 'admin' : 'email', DEFAULT_SESSION_TTL_HOURS);
      showToast(`Switched active profile to ${targetUser.name} (${role.toUpperCase()})`, 'info');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        sessionInfo,
        isLoggedIn: currentUser !== null,
        availableUsers: PRESET_USERS,
        registeredUsers,
        isAuthModalOpen,
        authModalRole,
        authModalMode,
        isAdminLoginModalOpen,
        openAdminLoginModal,
        closeAdminLoginModal,
        isProfileModalOpen,
        openProfileModal,
        closeProfileModal,
        updateUserProfile,
        login,
        validateCredentials,
        findUserByMobile,
        lookupGoogleUser,
        finalizeUserLogin,
        loginWithCredentials,
        loginWithGoogle,
        registerNewAccount,
        completeAccountOnboarding,
        logout,
        openAuthModal,
        closeAuthModal,
        addFreelancerReview,
        projects,
        freelancers,
        proposals,
        contracts,
        transactions,
        payouts,
        disputes,
        reviews,
        conversations,
        messages,
        notifications,
        platformSettings,
        toasts,
        showToast,
        dismissToast,
        addProject,
        submitProposal,
        submitAuctionBid,
        shortlistProposal,
        acceptProposalAndCreateContract,
        claimDirectTask,
        submitDirectWork,
        approveDirectWorkAndReleasePayment,
        requestDirectWorkRevision,
        fundMilestoneInVault,
        submitMilestoneDeliverable,
        requestMilestoneRevision,
        approveAndReleaseMilestone,
        requestFreelancerPayout,
        raiseDispute,
        resolveDispute,
        sendMessage,
        toggleMessageReaction,
        submitMilestoneFromChat,
        createOrOpenConversation,
        markNotificationRead,
        switchRole,
        updateUserKycDocument,
        updateUserKycStatus,
        updateUserKycInfo,
        submitKycForReview,
        resetKycToDemoState,
        vaultDocuments,
        addVaultDocument,
        updateVaultDocument,
        removeVaultDocument,
        depositToPaymentVault,
        releasePayoutToFreelancer,
        refundClientDeposit,
        withdrawPayoutToBankAccount,
        adminOverrideVault,
        updateWorkDeliveryProgress,
        shipWorkDeliverables,
        extendDeliveryDeadline,
        approveWorkDeliveryAndRelease,
        logProjectWorkAction,
        updateProjectWorkFocus,
        addClientFeedbackToWorkAction,
        resolveWorkActionProblem,
        adminUpdateUserKycStatus,
        adminUpdateUserDocumentStatus,
        adminToggleUserBlock,
        adminUpdateUserRoleOrDetails,
        adminCreateTeamMember,
        adminUpdateTeamMember,
        adminDeleteUserAccount,
        adminResetFreshPanel,
        adminDirectGatewayTransfer,
        adminAuditLogs,
        addAdminAuditLog,
        adminAcceptMilestonePayment,
        adminRejectMilestonePayment,
        adminAcceptDirectPayment,
        adminRejectDirectPayment,
        withdrawalRequests,
        getAvailableWithdrawalBalancePaise,
        requestWithdrawal,
        adminApproveWithdrawal,
        adminRejectWithdrawal,
        isBankVerificationModalOpen,
        openBankVerificationModal,
        closeBankVerificationModal,
        verifyUserBankAccount,
        dismissKycCompletedAlert
      }}
    >
      {children}
      {kycPopup && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          onClick={() => setKycPopup(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Clean Single-Color Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0">
                  {kycPopup.type === 'rejected' ? (
                    <AlertTriangle className="w-4 h-4 text-slate-800" />
                  ) : (
                    <Clock className="w-4 h-4 text-slate-800" />
                  )}
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {kycPopup.type === 'rejected'
                      ? 'Action Required'
                      : kycPopup.type === 'submitted'
                      ? 'Submission Received'
                      : 'Compliance Review'}
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {kycPopup.type === 'submitted' && 'KYC Submitted Successfully'}
                    {kycPopup.type === 'pending' && 'KYC Verification In Progress'}
                    {kycPopup.type === 'rejected' && 'KYC Needs Your Attention'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setKycPopup(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                aria-label="Close KYC notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clean Single-Color Body */}
            <div className="p-6 space-y-4 bg-white">
              <p className="text-xs text-slate-600 leading-relaxed">
                {kycPopup.type === 'submitted' &&
                  `Thank you, ${kycPopup.name.split(' ')[0]}! Your documents have been received by the SCALIA Compliance Desk. Verification is typically completed within 24 hours.`}
                {kycPopup.type === 'pending' &&
                  'Your KYC documents are currently being audited by our compliance officers. We will notify you as soon as verification completes.'}
                {kycPopup.type === 'rejected' &&
                  `Your KYC could not be approved. Reason: ${kycPopup.reason || 'One or more documents require a clearer upload.'} Please open your KYC & Documents tab to re-upload.`}
              </p>

              <div className="p-3.5 rounded-md border border-slate-200 bg-white space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Current Status</span>
                  <span className="font-bold text-[11px] uppercase tracking-wider text-slate-900">
                    {kycPopup.type === 'rejected' ? 'Re-upload Needed' : 'Pending Review'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {kycPopup.type === 'rejected'
                    ? 'Tip: Ensure PAN/Aadhaar/Business registration scans are sharp and all four corners are visible.'
                    : 'Once KYC is approved, your ₹1 Bank / UPI Verification unlocks automatically in your dashboard.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setKycPopup(null)}
                className={`w-full py-2.5 px-4 text-xs font-bold text-white rounded-md transition-colors ${
                  kycPopup.type === 'rejected'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {kycPopup.type === 'rejected' ? 'Okay, I Will Re-upload Now' : 'Got It, Continue to Dashboard'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KYC Completed Alert Window in User Panel (Clean Single-Color Rectangular Card) */}
      {!kycPopup &&
        currentUser &&
        currentUser.role !== 'admin' &&
        currentUser.onboardingStage === 'completed' &&
        currentUser.kycStatus === 'verified' &&
        currentUser.kycCompletedAlertSeen === false && (
          <div className="fixed inset-0 z-[105] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4">
            <div className="w-full max-w-md bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      SCALIA Verification Notice
                    </div>
                    <h2 className="text-sm font-bold text-slate-900">
                      KYC Status Completed
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissKycCompletedAlert}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                  aria-label="Close KYC alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4 bg-white">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Congratulations, <strong className="text-slate-900">{currentUser.name}</strong>. Your{' '}
                  {currentUser.role === 'client' ? 'business KYC & statutory documents' : 'identity KYC & statutory documents'}{' '}
                  are officially approved on SCALIA.
                </p>

                {/* Status Table */}
                <div className="border border-slate-200 rounded-md divide-y divide-slate-200 text-xs bg-white">
                  <div className="px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">KYC Status</span>
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-700" />
                      <span>Verified &amp; Completed</span>
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">Workspace</span>
                    <span className="font-semibold text-slate-900">
                      {currentUser.role === 'client' ? 'Client / Business Panel' : 'Freelancer Panel'}
                    </span>
                  </div>
                  {currentUser.kycVerifiedDate && (
                    <div className="px-3.5 py-2.5 flex items-center justify-between">
                      <span className="text-slate-500">Verified On</span>
                      <span className="font-mono font-semibold text-slate-900">{currentUser.kycVerifiedDate}</span>
                    </div>
                  )}
                </div>

                {!currentUser.bankVerified && (
                  <div className="p-3.5 border border-slate-200 rounded-md bg-white flex items-start gap-3 text-xs">
                    <div className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 mt-0.5">
                      <QrCode className="w-4 h-4" />
                    </div>
                    <div>
                      <strong className="font-semibold text-slate-900 block">
                        Next Step: Verify Bank via UPI or Account (₹1)
                      </strong>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                        Choose either <strong>UPI ID</strong> or <strong>Bank Account &amp; IFSC</strong> and complete a refundable{' '}
                        <strong>₹1.00 transaction</strong> to activate{' '}
                        {currentUser.role === 'client' ? 'Project Vault deposits & refunds.' : 'instant UPI & bank withdrawals.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Colored Action Buttons Only */}
                <div className="space-y-2 pt-1">
                  {!currentUser.bankVerified ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          dismissKycCompletedAlert();
                          openBankVerificationModal();
                        }}
                        className="w-full py-2.5 px-4 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors flex items-center justify-center gap-2"
                      >
                        <Landmark className="w-4 h-4" />
                        <span>Verify Bank / UPI Now (₹1)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={dismissKycCompletedAlert}
                        className="w-full py-2 px-4 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-md transition-colors"
                      >
                        Continue to Panel (Verify Later)
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={dismissKycCompletedAlert}
                      className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
                    >
                      Continue to Dashboard
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      <BankVerificationModal
        isOpen={isBankVerificationModalOpen}
        onClose={closeBankVerificationModal}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};