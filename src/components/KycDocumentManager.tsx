import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KycDocumentItem, KycStatus } from '../types';
import { readFileAsDataUrl, formatBytes } from '../lib/googleDrive';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Upload, 
  FileText, 
  Edit3, 
  ExternalLink, 
  Download, 
  Building2, 
  CreditCard, 
  FileCheck, 
  X, 
  RotateCw, 
  Check, 
  Info,
  HelpCircle,
  Eye,
  FileSpreadsheet,
  AlertTriangle,
  Phone,
  Smartphone,
  Building,
  Landmark
} from 'lucide-react';

interface KycDocumentManagerProps {
  onStatusChange?: (status: KycStatus) => void;
  showTesterControls?: boolean;
}

export const KycDocumentManager: React.FC<KycDocumentManagerProps> = ({ 
  showTesterControls = true 
}) => {
  const { 
    currentUser, 
    updateUserKycDocument, 
    updateUserKycStatus, 
    updateUserKycInfo, 
    submitKycForReview, 
    resetKycToDemoState,
    openBankVerificationModal,
    showToast 
  } = useApp();

  const [activeUploadDoc, setActiveUploadDoc] = useState<KycDocumentItem | null>(null);
  const [activeDocViewer, setActiveDocViewer] = useState<KycDocumentItem | null>(null);
  const [isEditingStatutoryInfo, setIsEditingStatutoryInfo] = useState(false);
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);

  // Upload modal state
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileSize, setUploadFileSize] = useState('');
  const [uploadFileMime, setUploadFileMime] = useState('');
  const [uploadFileDataUrl, setUploadFileDataUrl] = useState<string | undefined>(undefined);
  const [uploadDocNumber, setUploadDocNumber] = useState('');
  const [uploadNotes, setUploadNotes] = useState('');

  // Statutory numbers form state
  const [formPan, setFormPan] = useState(currentUser?.panNumber || '');
  const [formGst, setFormGst] = useState(currentUser?.gstNumber || '');
  const [formAadhaar, setFormAadhaar] = useState(currentUser?.aadhaarNumber || '');
  const [formAadhaarPhone, setFormAadhaarPhone] = useState(currentUser?.aadhaarLinkedPhone || currentUser?.phone || '');
  const [formAadhaarMobileLinked, setFormAadhaarMobileLinked] = useState(currentUser?.aadhaarMobileLinked !== false);
  const [isVerifyingMobileOtp, setIsVerifyingMobileOtp] = useState(false);
  const [mobileOtpInput, setMobileOtpInput] = useState('');
  const [otpSentNotice, setOtpSentNotice] = useState(false);
  const [formBankName, setFormBankName] = useState(currentUser?.bankName || '');
  const [formBankAccount, setFormBankAccount] = useState(currentUser?.bankAccount || '');
  const [formIfsc, setFormIfsc] = useState(currentUser?.ifscCode || '');
  const [formAccountHolder, setFormAccountHolder] = useState(currentUser?.accountHolderName || currentUser?.name || '');
  const [formAccountType, setFormAccountType] = useState<'savings' | 'current'>(currentUser?.accountType || (currentUser?.role === 'freelancer' ? 'savings' : 'current'));
  const [formUpi, setFormUpi] = useState(currentUser?.upiId || '');
  const [formCompanyName, setFormCompanyName] = useState(currentUser?.companyName || '');
  const [formCin, setFormCin] = useState(currentUser?.cinNumber || '');
  const [formBusinessType, setFormBusinessType] = useState<'proprietorship' | 'partnership' | 'llp' | 'company'>(currentUser?.businessType || 'company');
  const [formTurnover, setFormTurnover] = useState(currentUser?.financialYearTurnover || '');
  const [formBillingAddress, setFormBillingAddress] = useState(currentUser?.billingAddress || '');

  if (!currentUser) return null;

  const isFreelancer = currentUser.role === 'freelancer';
  const kycStatus = currentUser.kycStatus || 'pending';
  const docs = currentUser.kycDocuments || [];

  // Summary counts
  const totalMandatory = docs.filter(d => d.required).length;
  const verifiedMandatory = docs.filter(d => d.required && d.status === 'verified').length;
  const failedCount = docs.filter(d => d.status === 'failed').length;
  const missingCount = docs.filter(d => d.required && (d.status === 'missing' || !d.fileName)).length;
  const pendingCount = docs.filter(d => d.status === 'pending').length;

  // Open upload modal for a specific document
  const handleOpenUpload = (doc: KycDocumentItem) => {
    setActiveUploadDoc(doc);
    setUploadFileName(doc.fileName || '');
    setUploadFileSize(doc.fileSize || '');
    setUploadFileMime(doc.mimeType || '');
    setUploadFileDataUrl(doc.fileDataUrl);
    setUploadDocNumber(doc.docNumber || '');
    setUploadNotes(doc.notes || '');
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFileName(file.name);
    setUploadFileSize(formatBytes(file.size));
    setUploadFileMime(file.type || 'application/octet-stream');
    if (file.size <= 3 * 1024 * 1024) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setUploadFileDataUrl(dataUrl);
      } catch {
        setUploadFileDataUrl(undefined);
      }
    } else {
      setUploadFileDataUrl(undefined);
    }
  };

  // Submit new document upload
  const handleSaveUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUploadDoc) return;

    if (!uploadFileName.trim()) {
      showToast('Document File Required', 'Please select a document file to upload.', 'warning');
      return;
    }

    updateUserKycDocument(activeUploadDoc.id, {
      fileName: uploadFileName.trim(),
      fileSize: uploadFileSize || '1.4 MB',
      mimeType: uploadFileMime || (uploadFileName.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'),
      fileDataUrl: uploadFileDataUrl,
      docNumber: uploadDocNumber.trim() || activeUploadDoc.docNumber,
      status: 'pending',
      rejectionReason: undefined,
      notes: uploadNotes.trim() || activeUploadDoc.notes
    });

    setActiveUploadDoc(null);
  };

  // Save updated statutory details
  const handleSaveStatutoryInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserKycInfo({
      panNumber: formPan.toUpperCase().trim() || undefined,
      gstNumber: !isFreelancer ? (formGst.toUpperCase().trim() || undefined) : undefined,
      aadhaarNumber: formAadhaar.trim() || undefined,
      aadhaarMobileLinked: formAadhaarMobileLinked,
      aadhaarLinkedPhone: formAadhaarPhone.trim() || undefined,
      bankName: formBankName.trim() || undefined,
      bankAccount: formBankAccount.trim() || undefined,
      ifscCode: formIfsc.toUpperCase().trim() || undefined,
      accountHolderName: formAccountHolder.trim() || undefined,
      accountType: formAccountType,
      upiId: formUpi.trim() || undefined,
      companyName: !isFreelancer ? (formCompanyName.trim() || undefined) : undefined,
      cinNumber: !isFreelancer && (formBusinessType === 'company' || formBusinessType === 'llp') ? (formCin.toUpperCase().trim() || undefined) : undefined,
      businessType: !isFreelancer ? formBusinessType : undefined,
      billingAddress: !isFreelancer ? (formBillingAddress.trim() || undefined) : undefined,
      financialYearTurnover: !isFreelancer ? (formTurnover.trim() || undefined) : undefined
    });
    setIsEditingStatutoryInfo(false);
  };

  // Status configuration details
  const getStatusBadgeConfig = () => {
    switch (kycStatus) {
      case 'verified':
        return {
          title: 'Account Verified & Compliant',
          subtext: 'Your statutory identity, tax IDs, and banking records have passed compliance validation.',
          badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dotColor: 'bg-emerald-500',
          icon: ShieldCheck,
          accentBorder: 'border-emerald-200 bg-emerald-50/40',
          etaText: 'Active & Verified',
          badgeLabel: 'VERIFIED'
        };
      case 'pending':
        return {
          title: 'Verification In Progress',
          subtext: 'Your documents are being audited by the SCALIA Compliance Desk. Review usually takes 1-2 hours.',
          badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
          dotColor: 'bg-amber-500 animate-pulse',
          icon: Clock,
          accentBorder: 'border-amber-200 bg-amber-50/40',
          etaText: 'Avg Review Time: ~1-2 Hours',
          badgeLabel: 'UNDER REVIEW'
        };
      case 'failed':
        return {
          title: 'Verification Action Required',
          subtext: currentUser.kycRejectionReason || 'One or more submitted documents did not pass automated or manual compliance checks. Please review and re-upload.',
          badgeColor: 'bg-rose-50 text-rose-800 border-rose-200',
          dotColor: 'bg-rose-500',
          icon: ShieldAlert,
          accentBorder: 'border-rose-200 bg-rose-50/40',
          etaText: 'Requires Your Correction',
          badgeLabel: 'FAILED / REJECTED'
        };
      case 'incomplete':
      default:
        return {
          title: 'KYC & Business Profile Incomplete',
          subtext: 'Mandatory statutory documents are missing. Submit your records to enable unrestricted project payment transactions.',
          badgeColor: 'bg-orange-50 text-orange-800 border-orange-200',
          dotColor: 'bg-orange-500',
          icon: AlertCircle,
          accentBorder: 'border-orange-200 bg-orange-50/40',
          etaText: 'Mandatory Documents Missing',
          badgeLabel: 'INCOMPLETE'
        };
    }
  };

  const statusConfig = getStatusBadgeConfig();
  const StatusIcon = statusConfig.icon;

  return (
    <div className="space-y-6">
      {/* 1. Main Overall KYC Status Hero Banner */}
      <div className={`p-6 rounded-2xl border ${statusConfig.accentBorder} transition-all shadow-xs`}>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${statusConfig.badgeColor}`}>
              <StatusIcon className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide border ${statusConfig.badgeColor}`}>
                  <span className={`w-2 h-2 rounded-full ${statusConfig.dotColor}`} />
                  {statusConfig.badgeLabel}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {isFreelancer ? 'Freelancer Compliance Track' : 'Corporate Hirer Compliance Track'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{statusConfig.title}</h2>
              <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">{statusConfig.subtext}</p>

              {/* Progress & Metadata Bar */}
              <div className="flex flex-wrap items-center gap-4 pt-2 text-[11px] text-slate-500">
                <span className="font-medium text-slate-700">
                  Mandatory Documents: <strong className="text-slate-900">{verifiedMandatory}/{totalMandatory} Verified</strong>
                </span>
                <span>·</span>
                <span>{statusConfig.etaText}</span>
                {currentUser.kycSubmissionDate && (
                  <>
                    <span>·</span>
                    <span>Submitted: {currentUser.kycSubmissionDate}</span>
                  </>
                )}
                {currentUser.kycVerifiedDate && (
                  <>
                    <span>·</span>
                    <span className="text-emerald-700 font-semibold">Verified on {currentUser.kycVerifiedDate}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap sm:flex-col items-stretch gap-2 shrink-0">
            {kycStatus === 'verified' && (
              <button
                type="button"
                onClick={() => setIsCertificateModalOpen(true)}
                className="px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Verification Certificate</span>
              </button>
            )}

            {(kycStatus === 'failed' || kycStatus === 'incomplete') && (
              <button
                type="button"
                onClick={() => submitKycForReview()}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Submit for Re-Verification</span>
              </button>
            )}

            {kycStatus === 'pending' && (
              <button
                type="button"
                onClick={() => submitKycForReview()}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                title="Ping compliance queue"
              >
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>Check Queue Status</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsEditingStatutoryInfo(true)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-400" />
              <span>Edit Government IDs</span>
            </button>
          </div>
        </div>

        {/* Rejection Alert Callout if failed */}
        {kycStatus === 'failed' && currentUser.kycRejectionReason && (
          <div className="mt-4 p-3.5 bg-rose-100/70 border border-rose-300 rounded-xl text-xs text-rose-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-700" />
              <span>Auditor Feedback & Action Required:</span>
            </div>
            <p className="leading-relaxed pl-5.5">{currentUser.kycRejectionReason}</p>
          </div>
        )}
      </div>

      {/* 2. Tester Controls / Simulation Bar (Crucial for user to test all 4 states!) */}
      {showTesterControls && (
        <div className="p-3 bg-slate-100/80 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-indigo-600" />
              <span>KYC State Tester:</span>
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Simulate different verification scenarios to test your workflow
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => resetKycToDemoState('verified')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                kycStatus === 'verified'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              ✓ Verified
            </button>
            <button
              type="button"
              onClick={() => resetKycToDemoState('pending')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                kycStatus === 'pending'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              ⏳ Pending
            </button>
            <button
              type="button"
              onClick={() => resetKycToDemoState('failed')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                kycStatus === 'failed'
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              ✕ Failed
            </button>
            <button
              type="button"
              onClick={() => resetKycToDemoState('incomplete')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                kycStatus === 'incomplete'
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              ⚠ Incomplete
            </button>
          </div>
        </div>
      )}

      {/* 3. Statutory Numbers & Government IDs Overview Card */}
      <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {isFreelancer ? 'Freelancer Statutory ID & Banking Credentials' : 'Corporate Business Registration & Statutory Records'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isFreelancer 
                ? 'Required: PAN Card, Aadhaar Card, Aadhaar-Linked Mobile, and Bank Details (UPI & Bank Transfer) only.'
                : 'Required: All Business Registration Forms (CIN/MCA), Corporate PAN, GSTIN, Audited Financial Statements, and Bank Details (UPI & Bank Transfer).'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingStatutoryInfo(true)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1 shrink-0"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Update Details</span>
          </button>
        </div>

        {isFreelancer ? (
          /* Freelancer: Strictly 4 Credentials (PAN, Aadhaar, Mobile Linking, Bank & UPI) */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* 1. PAN Card */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block">
                Permanent Account Number (PAN)
              </span>
              <div className="font-mono font-bold text-slate-900 text-sm">
                {currentUser.panNumber || <span className="text-rose-600 font-sans font-normal italic">Not Registered</span>}
              </div>
              <span className="text-[10px] text-emerald-700 font-medium block">
                {currentUser.panNumber ? 'CBDT Verified · Section 194-O' : 'Action Required'}
              </span>
            </div>

            {/* 2. Aadhaar Identity */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block">
                Aadhaar UIDAI Identity
              </span>
              <div className="font-mono font-bold text-slate-900 text-sm">
                {currentUser.aadhaarNumber || 'XXXX-XXXX-8921'}
              </div>
              <span className="text-[10px] text-emerald-700 font-medium block">
                Masked UID · DigiLocker Validated
              </span>
            </div>

            {/* 3. Aadhaar-Linked Mobile */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block flex items-center gap-1">
                <Smartphone className="w-3 h-3 text-indigo-600" />
                <span>Aadhaar-Linked Mobile</span>
              </span>
              <div className="font-mono font-bold text-slate-900 text-sm">
                {currentUser.aadhaarLinkedPhone || currentUser.phone || '+91 98765 43210'}
              </div>
              <span className={`text-[10px] font-medium block ${
                currentUser.aadhaarMobileLinked !== false ? 'text-emerald-700' : 'text-rose-600'
              }`}>
                {currentUser.aadhaarMobileLinked !== false ? '✓ UIDAI OTP Linked' : '⚠ Linking Pending'}
              </span>
            </div>

            {/* 4. Bank Account & UPI Details */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block flex items-center gap-1">
                <Landmark className="w-3 h-3 text-indigo-600" />
                <span>Bank Details & UPI Mandate</span>
              </span>
              {currentUser.bankVerified && (currentUser.bankAccount || currentUser.upiId) ? (
                <>
                  {currentUser.bankAccount ? (
                    <div className="font-mono font-bold text-slate-900 text-xs truncate">
                      {currentUser.bankName} · A/C •••• {currentUser.bankAccount.slice(-4)}
                    </div>
                  ) : (
                    <div className="font-mono font-bold text-slate-900 text-xs truncate">
                      {currentUser.bankName || 'UPI Linked Bank'}
                    </div>
                  )}
                  {currentUser.upiId && (
                    <div className="text-[10px] font-mono text-indigo-700 truncate">
                      UPI: {currentUser.upiId}
                    </div>
                  )}
                  <span className="text-[10px] text-emerald-700 font-semibold block">
                    ✓ Verified via ₹1 Transaction
                  </span>
                </>
              ) : kycStatus === 'verified' ? (
                <div className="space-y-1.5 pt-0.5">
                  <div className="text-xs font-semibold text-amber-800">Not Verified Yet</div>
                  <button
                    type="button"
                    onClick={openBankVerificationModal}
                    className="px-2.5 py-1 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors"
                  >
                    Verify Bank / UPI (₹1) →
                  </button>
                </div>
              ) : (
                <>
                  <div className="text-xs font-medium text-slate-500 italic">Unlocks after KYC approval</div>
                  <span className="text-[10px] text-slate-400 block">
                    Verify via ₹1 once KYC completes
                  </span>
                </>
              )}
            </div>
          </div>
        ) : (
          /* Client: Comprehensive Business & Financial Credentials */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* 1. Business Registration & CIN */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block">
                Business Reg & CIN Number
              </span>
              <div className="font-mono font-bold text-slate-900 text-xs truncate">
                {currentUser.cinNumber || 'U72900MH2021PTC368912'}
              </div>
              <span className="text-[10px] text-emerald-700 font-medium block">
                MCA Active Corporate Entity
              </span>
            </div>

            {/* 2. Corporate Entity PAN & GSTIN */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block">
                Corporate PAN & GSTIN
              </span>
              <div className="font-mono font-bold text-slate-900 text-xs truncate">
                PAN: {currentUser.panNumber || 'AABCS9912C'}
              </div>
              <div className="text-[10px] font-mono text-indigo-700 truncate">
                GSTIN: {currentUser.gstNumber || '27AABCS9912C1Z8'}
              </div>
              <span className="text-[10px] text-emerald-700 font-medium block">
                GST REG-06 Verified
              </span>
            </div>

            {/* 3. Financial Statements & Turnover */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block flex items-center gap-1">
                <FileSpreadsheet className="w-3 h-3 text-indigo-600" />
                <span>Financial Statements & ITR</span>
              </span>
              <div className="font-mono font-bold text-slate-900 text-xs truncate">
                Turnover: {currentUser.financialYearTurnover || '₹14.2 Crore'}
              </div>
              <span className="text-[10px] text-emerald-700 font-medium block">
                FY24 Audited Balance Sheet
              </span>
            </div>

            {/* 4. Corporate Bank Details & UPI Vault Mandate */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
              <span className="text-[11px] text-slate-500 font-medium block flex items-center gap-1">
                <Landmark className="w-3 h-3 text-emerald-600" />
                <span>Corporate Bank & UPI Vault</span>
              </span>
              {currentUser.bankVerified && (currentUser.bankAccount || currentUser.upiId) ? (
                <>
                  {currentUser.bankAccount ? (
                    <div className="font-mono font-bold text-slate-900 text-xs truncate">
                      {currentUser.bankName} · A/C •••• {currentUser.bankAccount.slice(-4)}
                    </div>
                  ) : (
                    <div className="font-mono font-bold text-slate-900 text-xs truncate">
                      {currentUser.bankName || 'Corporate UPI Linked Bank'}
                    </div>
                  )}
                  {currentUser.upiId && (
                    <div className="text-[10px] font-mono text-indigo-700 truncate">
                      UPI: {currentUser.upiId}
                    </div>
                  )}
                  <span className="text-[10px] text-emerald-700 font-semibold block">
                    ✓ Verified via ₹1 Transaction
                  </span>
                </>
              ) : kycStatus === 'verified' ? (
                <div className="space-y-1.5 pt-0.5">
                  <div className="text-xs font-semibold text-amber-800">Not Verified Yet</div>
                  <button
                    type="button"
                    onClick={openBankVerificationModal}
                    className="px-2.5 py-1 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors"
                  >
                    Verify Bank / UPI (₹1) →
                  </button>
                </div>
              ) : (
                <>
                  <div className="text-xs font-medium text-slate-500 italic">Unlocks after KYC approval</div>
                  <span className="text-[10px] text-slate-400 block">
                    Verify via ₹1 once KYC completes
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Document-by-Document Management Cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Submitted Documents & Statutory Scans ({docs.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Review verification status, download submitted copies, or re-upload clearer scans.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-medium">
              <Check className="w-3 h-3 text-emerald-600" />
              <span>{docs.filter(d => d.status === 'verified').length} Approved</span>
            </span>
            {pendingCount > 0 && (
              <span className="inline-flex items-center gap-1.5 text-amber-800 bg-amber-50 px-2 py-0.5 rounded font-medium">
                <Clock className="w-3 h-3 text-amber-600" />
                <span>{pendingCount} Pending</span>
              </span>
            )}
            {failedCount > 0 && (
              <span className="inline-flex items-center gap-1.5 text-rose-800 bg-rose-50 px-2 py-0.5 rounded font-medium">
                <AlertCircle className="w-3 h-3 text-rose-600" />
                <span>{failedCount} Rejected</span>
              </span>
            )}
            {missingCount > 0 && (
              <span className="inline-flex items-center gap-1.5 text-orange-800 bg-orange-50 px-2 py-0.5 rounded font-medium">
                <AlertTriangle className="w-3 h-3 text-orange-600" />
                <span>{missingCount} Missing</span>
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => {
            const isDocVerified = doc.status === 'verified';
            const isDocPending = doc.status === 'pending';
            const isDocFailed = doc.status === 'failed';
            const isDocMissing = doc.status === 'missing' || !doc.fileName;

            return (
              <div 
                key={doc.id}
                className={`p-5 bg-white rounded-xl border transition-all text-xs space-y-4 shadow-xs ${
                  isDocFailed 
                    ? 'border-rose-300 ring-1 ring-rose-200' 
                    : isDocMissing
                    ? 'border-orange-300 ring-1 ring-orange-200'
                    : isDocPending
                    ? 'border-amber-200'
                    : 'border-slate-200'
                }`}
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{doc.name}</span>
                      {doc.required ? (
                        <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                          Mandatory
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          Optional
                        </span>
                      )}
                    </div>
                    {doc.notes && (
                      <p className="text-[11px] text-slate-500 leading-tight">{doc.notes}</p>
                    )}
                  </div>

                  {/* Individual status badge */}
                  <div>
                    {isDocVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Verified</span>
                      </span>
                    )}
                    {isDocPending && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200">
                        <Clock className="w-3 h-3 text-amber-600 animate-pulse" />
                        <span>Under Review</span>
                      </span>
                    )}
                    {isDocFailed && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-200">
                        <AlertCircle className="w-3 h-3 text-rose-600" />
                        <span>Failed</span>
                      </span>
                    )}
                    {isDocMissing && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold text-orange-800 bg-orange-50 border border-orange-200">
                        <AlertTriangle className="w-3 h-3 text-orange-600" />
                        <span>Incomplete</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* File scan & ID metadata strip */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">ID / Reference Number:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {doc.docNumber || '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">Attached File Scan:</span>
                    <span className="font-medium text-slate-700 flex items-center gap-1 truncate max-w-[200px]">
                      <FileText className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{doc.fileName || <em className="text-slate-400">No file uploaded</em>}</span>
                    </span>
                  </div>

                  {doc.uploadedAt && (
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                      <span>Uploaded / Updated:</span>
                      <span>{doc.uploadedAt}</span>
                    </div>
                  )}
                </div>

                {/* If failed: show reason */}
                {isDocFailed && doc.rejectionReason && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-900 space-y-0.5">
                    <strong className="block font-semibold">Correction Reason:</strong>
                    <p className="leading-relaxed">{doc.rejectionReason}</p>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center justify-between pt-1">
                  {doc.fileName ? (
                    <button
                      type="button"
                      onClick={() => setActiveDocViewer(doc)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Scan</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-orange-600 font-medium">
                      Upload required to complete KYC
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenUpload(doc)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                        isDocFailed || isDocMissing
                          ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isDocMissing ? 'Upload File' : isDocFailed ? 'Re-upload Scan' : 'Replace Scan'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. UPLOAD / RE-UPLOAD MODAL */}
      {activeUploadDoc && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Upload Statutory Document</h3>
                  <p className="text-xs text-slate-500">{activeUploadDoc.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveUploadDoc(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUpload} className="space-y-4 text-xs">
              {/* If previously failed: show prompt */}
              {activeUploadDoc.status === 'failed' && activeUploadDoc.rejectionReason && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900">
                  <span className="font-bold block">Previous Rejection Note:</span>
                  <p className="mt-0.5">{activeUploadDoc.rejectionReason}</p>
                </div>
              )}

              {/* Document Number */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">
                  Document / Tax Registration Number:
                </label>
                <input
                  type="text"
                  value={uploadDocNumber}
                  onChange={(e) => setUploadDocNumber(e.target.value)}
                  placeholder="e.g. ABCPS1234F or 29ABCPS1234F1Z5"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Real File Upload Input */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 block">
                  Upload Document File (PDF, JPG, PNG, DOCX up to 10MB):
                </label>
                <label className="block p-5 border-2 border-dashed border-slate-300 rounded-xl text-center space-y-2 bg-slate-50/60 hover:bg-slate-50 hover:border-indigo-400 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.csv,.txt"
                    onChange={handleFilePicked}
                    className="sr-only"
                  />
                  <Upload className="w-7 h-7 text-indigo-600 mx-auto" />
                  <div>
                    <span className="font-semibold text-slate-900 block">
                      {uploadFileName || 'Click to choose a file from your device'}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {uploadFileSize
                        ? `Selected (${uploadFileSize}) · Ready for admin review & Google Drive archive`
                        : 'Ensure clear edges, readable text, and matching legal name.'}
                    </p>
                  </div>
                </label>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">
                  Notes for Compliance Officer (Optional):
                </label>
                <textarea
                  rows={2}
                  value={uploadNotes}
                  onChange={(e) => setUploadNotes(e.target.value)}
                  placeholder="e.g. Uploaded revised high-resolution scan with visible signature stamp."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveUploadDoc(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Submit Document</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. STATUTORY INFORMATION EDIT DRAWER/MODAL */}
      {isEditingStatutoryInfo && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {isFreelancer ? 'Edit Freelancer Statutory Credentials' : 'Edit Corporate Business & Financial Registration'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isFreelancer 
                      ? 'Required: PAN, Aadhaar, Mobile Linking, and Bank/UPI details only.'
                      : 'Required: All business registration forms, CIN, PAN, GSTIN, financials, and Bank/UPI.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingStatutoryInfo(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStatutoryInfo} className="space-y-4 text-xs">
              {isFreelancer ? (
                /* ================= FREELANCER FORM FIELDS ================= */
                <div className="space-y-3.5">
                  <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-1">
                    <span className="font-bold text-indigo-950 block">Freelancer Statutory Scope:</span>
                    <p className="text-[11px] text-indigo-800">
                      Freelancers require only <strong>PAN Card, Aadhaar Card, Aadhaar-linked mobile verification, and bank details</strong> (active for both UPI and IMPS/NEFT bank transfer payouts). No business registration forms or GSTIN are required.
                    </p>
                  </div>

                  {/* PAN & Aadhaar */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        PAN Card Number (10 Characters) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={10}
                        value={formPan}
                        onChange={(e) => setFormPan(e.target.value.toUpperCase())}
                        placeholder="ABCPS1234F"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs uppercase focus:ring-2 focus:ring-indigo-500"
                      />
                      <span className="text-[10px] text-slate-500 block">Required for 1% TDS Section 194-O credit</span>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        Aadhaar Number (12 Digits / Masked) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formAadhaar}
                        onChange={(e) => setFormAadhaar(e.target.value)}
                        placeholder="XXXX-XXXX-8921"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                      />
                      <span className="text-[10px] text-slate-500 block">UIDAI government identity verification</span>
                    </div>
                  </div>

                  {/* Aadhaar-Linked Mobile Verification with OTP Simulator */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Aadhaar-Linked Mobile Verification <span className="text-rose-600">*</span></span>
                      </label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                        formAadhaarMobileLinked 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {formAadhaarMobileLinked ? '✓ OTP Linked' : 'Verification Needed'}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={formAadhaarPhone}
                        onChange={(e) => setFormAadhaarPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setIsVerifyingMobileOtp(true);
                          setOtpSentNotice(true);
                          setMobileOtpInput('');
                          showToast('UIDAI OTP Sent', `A 4-digit OTP was dispatched to ${formAadhaarPhone}.`, 'info');
                        }}
                        className="px-3 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shrink-0 transition-colors"
                      >
                        {formAadhaarMobileLinked ? 'Re-verify OTP' : 'Send UIDAI OTP'}
                      </button>
                    </div>

                    {isVerifyingMobileOtp && (
                      <div className="p-2.5 bg-indigo-50/80 border border-indigo-200 rounded-lg space-y-2 mt-2">
                        <div className="flex items-center justify-between text-[11px] text-indigo-900">
                          <span className="font-semibold">Enter 4-digit Aadhaar Linkage OTP:</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={mobileOtpInput}
                            onChange={(e) => {
                              const next = e.target.value.replace(/\D/g, '').slice(0, 4);
                              setMobileOtpInput(next);
                              if (next.length === 4) {
                                setFormAadhaarMobileLinked(true);
                                setIsVerifyingMobileOtp(false);
                                showToast('Mobile Linking Verified', 'Aadhaar-linked mobile linkage confirmed via UIDAI.', 'success');
                              }
                            }}
                            placeholder="4-digit OTP"
                            className="w-32 px-3 py-1.5 border border-indigo-300 rounded font-mono text-xs bg-white text-center tracking-[0.3em]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (mobileOtpInput.trim().length === 4) {
                                setFormAadhaarMobileLinked(true);
                                setIsVerifyingMobileOtp(false);
                                showToast('Mobile Linking Verified', 'Aadhaar-linked mobile linkage confirmed via UIDAI.', 'success');
                              } else {
                                showToast('Invalid OTP', 'Please enter a valid 4-digit OTP.', 'warning');
                              }
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-xs"
                          >
                            Confirm Linking
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bank Details & UPI for Payouts */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <Landmark className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Bank Details & UPI Mandate (UPI & Bank Transfer) <span className="text-rose-600">*</span></span>
                      </span>
                      <span className="text-[10px] text-emerald-700 font-semibold">Instant IMPS/NEFT + UPI</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Bank Name</label>
                        <select
                          value={formBankName}
                          onChange={(e) => setFormBankName(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        >
                          <option>HDFC Bank</option>
                          <option>State Bank of India</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                          <option>Punjab National Bank</option>
                          <option>Bank of Baroda</option>
                          <option>IndusInd Bank</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Account Holder Name</label>
                        <input
                          type="text"
                          required
                          value={formAccountHolder}
                          onChange={(e) => setFormAccountHolder(e.target.value)}
                          placeholder="Enter account holder full name"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Account Number (IMPS/NEFT)</label>
                        <input
                          type="text"
                          required
                          value={formBankAccount}
                          onChange={(e) => setFormBankAccount(e.target.value)}
                          placeholder="50100456789012"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Bank IFSC Code</label>
                        <input
                          type="text"
                          required
                          maxLength={11}
                          value={formIfsc}
                          onChange={(e) => setFormIfsc(e.target.value.toUpperCase())}
                          placeholder="HDFC0000240"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs uppercase bg-white"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-semibold text-slate-700 block">
                          Instant UPI VPA Handle (For 24x7 Payouts)
                        </label>
                        <input
                          type="text"
                          required
                          value={formUpi}
                          onChange={(e) => setFormUpi(e.target.value)}
                          placeholder="aarav.sharma@okaxis or yourname@upi"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                        />
                        <span className="text-[10px] text-slate-500 block">
                          Enabled for instant transfers over UPI and IMPS/NEFT bank routes.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* ================= CLIENT FORM FIELDS ================= */
                <div className="space-y-3.5">
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                    <span className="font-bold text-emerald-950 block">Client / Hirer Statutory Scope:</span>
                    <p className="text-[11px] text-emerald-800">
                      Clients must submit <strong>all financial business registration forms (MCA/CIN), Corporate Entity PAN, GSTIN, Audited Financial Statements, and Corporate Bank Details</strong> for transaction deposits over UPI and bank transfer.
                    </p>
                  </div>

                  {/* Business Type: decides which business proof documents are required */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">
                      Business Type <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={formBusinessType}
                      onChange={(e) => setFormBusinessType(e.target.value as 'proprietorship' | 'partnership' | 'llp' | 'company')}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    >
                      <option value="proprietorship">Proprietorship (Udyam / Shop Act, GST optional)</option>
                      <option value="partnership">Partnership Firm (Partnership Deed + Firm Registration)</option>
                      <option value="llp">LLP (LLPIN + LLP Agreement)</option>
                      <option value="company">Private / Public Limited Company (CIN, MOA / AOA)</option>
                    </select>
                    <span className="text-[10px] text-slate-500 block">
                      Changing this updates the list of business proof documents you need to upload. Documents already uploaded are kept.
                    </span>
                  </div>

                  {/* Corporate Legal Name & CIN */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        {formBusinessType === 'proprietorship' ? 'Business / Trade Name' : formBusinessType === 'partnership' ? 'Firm Name' : 'Registered Entity Legal Name'} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formCompanyName}
                        onChange={(e) => setFormCompanyName(e.target.value)}
                        placeholder="Enter registered entity legal name"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                      />
                    </div>

                    {(formBusinessType === 'company' || formBusinessType === 'llp') && (
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        {formBusinessType === 'llp' ? 'LLPIN / MCA Registration Number' : 'CIN / MCA Registration Number'} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required={formBusinessType === 'company' || formBusinessType === 'llp'}
                        maxLength={21}
                        value={formCin}
                        onChange={(e) => setFormCin(e.target.value.toUpperCase())}
                        placeholder="U72900MH2021PTC368912"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs uppercase"
                      />
                      <span className="text-[10px] text-slate-500 block">Certificate of Incorporation reference</span>
                    </div>
                    )}
                  </div>

                  {/* Business PAN & GSTIN */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        Corporate Entity PAN <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={10}
                        value={formPan}
                        onChange={(e) => setFormPan(e.target.value.toUpperCase())}
                        placeholder="AABCS9912C"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs uppercase"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">
                        GSTIN Registration Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={15}
                        value={formGst}
                        onChange={(e) => setFormGst(e.target.value.toUpperCase())}
                        placeholder="27AABCS9912C1Z8"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs uppercase"
                      />
                      <span className="text-[10px] text-slate-500 block">GST REG-06 Certificate active record</span>
                    </div>
                  </div>

                  {/* Financial Statements & Turnover */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Audited Financial Statements & Business Turnover <span className="text-rose-600">*</span></span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-medium text-slate-700 block">Annual Turnover (INR)</label>
                        <input
                          type="text"
                          required
                          value={formTurnover}
                          onChange={(e) => setFormTurnover(e.target.value)}
                          placeholder="e.g. ₹14.2 Crore"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-medium text-slate-700 block">Audit & ITR Status</label>
                        <input
                          type="text"
                          disabled
                          value="FY24 Audited · ITR-V Ack Verified"
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-slate-100 text-slate-600"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Registered Corporate Office Address */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">
                      Registered Corporate Office & Billing Address <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={formBillingAddress}
                      onChange={(e) => setFormBillingAddress(e.target.value)}
                      placeholder="Unit 402, Godrej One, Pirojshanagar, Vikhroli East, Mumbai, Maharashtra 400079"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  {/* Corporate Bank Details & UPI for Payment Deposits */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <Landmark className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Corporate Bank Details & UPI Mandate (UPI & Bank Transfer) <span className="text-rose-600">*</span></span>
                      </span>
                      <span className="text-[10px] text-emerald-700 font-semibold">Nodal Protected Deposit Source</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Bank Name</label>
                        <select
                          value={formBankName}
                          onChange={(e) => setFormBankName(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        >
                          <option>ICICI Bank</option>
                          <option>HDFC Bank</option>
                          <option>State Bank of India</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                          <option>Standard Chartered Bank</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Corporate Account Holder Name</label>
                        <input
                          type="text"
                          required
                          value={formAccountHolder || formCompanyName}
                          onChange={(e) => setFormAccountHolder(e.target.value)}
                          placeholder="Enter corporate account holder name"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Corporate Current Account Number</label>
                        <input
                          type="text"
                          required
                          value={formBankAccount}
                          onChange={(e) => setFormBankAccount(e.target.value)}
                          placeholder="000405012345"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700 block">Bank IFSC Code</label>
                        <input
                          type="text"
                          required
                          maxLength={11}
                          value={formIfsc}
                          onChange={(e) => setFormIfsc(e.target.value.toUpperCase())}
                          placeholder="ICIC0000004"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs uppercase bg-white"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-semibold text-slate-700 block">
                          Corporate UPI VPA / Netbanking Handle
                        </label>
                        <input
                          type="text"
                          required
                          value={formUpi}
                          onChange={(e) => setFormUpi(e.target.value)}
                          placeholder="swiftcart@icici or billing@company"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs bg-white"
                        />
                        <span className="text-[10px] text-slate-500 block">
                          Authorized for deposit transfers over UPI and RTGS/NEFT bank routes into RBI Nodal Vault.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditingStatutoryInfo(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
                >
                  Save Government Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. PREVIEW SCAN VIEWER MODAL */}
      {activeDocViewer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">{activeDocViewer.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDocViewer(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 bg-slate-100 rounded-xl border border-slate-200 text-center space-y-3">
              {activeDocViewer.fileDataUrl && activeDocViewer.mimeType?.startsWith('image/') ? (
                <img
                  src={activeDocViewer.fileDataUrl}
                  alt={activeDocViewer.name}
                  className="max-h-64 mx-auto rounded-lg border border-slate-300 object-contain bg-white"
                />
              ) : (
                <div className="w-16 h-20 bg-white border border-slate-300 rounded-lg shadow-xs mx-auto flex flex-col items-center justify-center text-slate-400">
                  <FileText className="w-8 h-8 text-indigo-500" />
                  <span className="text-[9px] font-mono font-bold mt-1 uppercase text-slate-600">
                    {activeDocViewer.fileName?.split('.').pop()?.toUpperCase() || 'DOC'}
                  </span>
                </div>
              )}
              <div>
                <span className="font-mono font-bold text-slate-900 text-xs block">
                  {activeDocViewer.fileName}
                </span>
                <span className="text-[11px] text-slate-500">
                  Size: {activeDocViewer.fileSize || '—'} · Reference ID: {activeDocViewer.docNumber || '—'}
                </span>
              </div>
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Status: {activeDocViewer.status.toUpperCase()}
                </span>
                {activeDocViewer.driveWebViewLink && (
                  <a
                    href={activeDocViewer.driveWebViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in Google Drive</span>
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleOpenUpload(activeDocViewer);
                  setActiveDocViewer(null);
                }}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Replace Scan</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveDocViewer(null)}
                className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. VERIFICATION CERTIFICATE MODAL */}
      {isCertificateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-xl w-full p-8 space-y-6 shadow-2xl border-4 border-indigo-900/10">
            <div className="text-center space-y-2 border-b border-slate-200 pb-5">
              <div className="w-14 h-14 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center justify-center mx-auto text-indigo-700 shadow-xs">
                <ShieldCheck className="w-8 h-8 text-emerald-600" />
              </div>
              <span className="text-[10px] font-bold tracking-widest text-indigo-700 uppercase block">
                SCALIA Trust & Safety Network
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">Certificate of Statutory Compliance</h2>
              <p className="text-xs text-slate-500">
                Issued in accordance with Section 194-O Income Tax Act 1961 & GST Rules
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Legal Name:</span>
                <span className="font-bold text-slate-900 text-sm">{currentUser.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Compliance Role:</span>
                <span className="font-semibold text-slate-800 capitalize">{currentUser.role}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Permanent Account Number (PAN):</span>
                <span className="font-mono font-bold text-slate-900">{currentUser.panNumber || 'ABCPS1234F'}</span>
              </div>
              {currentUser.gstNumber && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">GSTIN Registration:</span>
                  <span className="font-mono font-bold text-slate-900">{currentUser.gstNumber}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Verification Status:</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Fully Verified & Audit Approved</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Issued On:</span>
                <span className="text-slate-700">{currentUser.kycVerifiedDate || '15 Oct 2024'}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCertificateModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Certificate Downloaded', 'Compliance certificate PDF saved to downloads.', 'success');
                  setIsCertificateModalOpen(false);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Certificate PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};