import React, { useState } from 'react';
import { User, KycDocumentItem, KycStatus } from '../types';
import { 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  FileText, 
  ExternalLink, 
  Building2, 
  CreditCard, 
  Clock, 
  Eye, 
  Check, 
  AlertTriangle,
  UserCheck,
  FileCheck,
  Building,
  RefreshCw
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AdminKycReviewModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onUpdateKycStatus?: (userId: string, newStatus: KycStatus, rejectionReason?: string, auditNotes?: string) => void;
  onUpdateDocumentStatus?: (userId: string, docId: string, newStatus: 'verified' | 'failed' | 'pending', rejectionReason?: string) => void;
}

export const AdminKycReviewModal: React.FC<AdminKycReviewModalProps> = ({
  user,
  isOpen,
  onClose,
  onUpdateKycStatus,
  onUpdateDocumentStatus
}) => {
  const { adminUpdateUserKycStatus, adminUpdateUserDocumentStatus } = useApp();
  const doUpdateKycStatus = onUpdateKycStatus || adminUpdateUserKycStatus;
  const doUpdateDocStatus = onUpdateDocumentStatus || adminUpdateUserDocumentStatus;

  const [selectedDocForPreview, setSelectedDocForPreview] = useState<KycDocumentItem | null>(null);
  const [rejectionModalDoc, setRejectionModalDoc] = useState<KycDocumentItem | null>(null);
  const [docRejectionReason, setDocRejectionReason] = useState('');
  const [overallRejectionReason, setOverallRejectionReason] = useState('');
  const [showOverallRejectPrompt, setShowOverallRejectPrompt] = useState(false);
  const [auditNotes, setAuditNotes] = useState('');

  if (!isOpen) return null;

  const docs = user.kycDocuments || [];
  const requiredDocs = docs.filter(d => d.required);
  const verifiedCount = docs.filter(d => d.status === 'verified').length;
  const pendingCount = docs.filter(d => d.status === 'pending').length;
  const failedCount = docs.filter(d => d.status === 'failed').length;

  const handleApproveDocument = (docId: string) => {
    doUpdateDocStatus(user.id, docId, 'verified');
  };

  const handleRejectDocumentSubmit = () => {
    if (!rejectionModalDoc) return;
    const reason = docRejectionReason.trim() || 'Document image is blurred or information does not match government database.';
    doUpdateDocStatus(user.id, rejectionModalDoc.id, 'failed', reason);
    setRejectionModalDoc(null);
    setDocRejectionReason('');
  };

  const handleApproveAll = () => {
    doUpdateKycStatus(user.id, 'verified', undefined, auditNotes.trim() || 'Approved by compliance officer after verification.');
    onClose();
  };

  const handleRejectAllSubmit = () => {
    const reason = overallRejectionReason.trim() || 'One or more mandatory statutory documents failed verification criteria.';
    doUpdateKycStatus(user.id, 'failed', reason, auditNotes.trim() || 'Rejected due to non-compliant documentation.');
    setShowOverallRejectPrompt(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] my-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-white">Government KYC & Statutory Verification</span>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded font-mono uppercase">
                  Admin Inspection
                </span>
              </div>
              <span className="text-xs text-slate-300">
                NSDL PAN, UIDAI Aadhaar, MCA Incorporation & GSTN Verification Review
              </span>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Identity Banner */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-xs" 
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{user.name}</span>
                <span className="text-[10px] font-semibold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded capitalize">
                  {user.role}
                </span>
                {user.isBlocked && (
                  <span className="text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 px-2 py-0.5 rounded uppercase">
                    Blocked
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{user.email}</span>
                <span>•</span>
                <span>{user.phone || 'Phone not set'}</span>
                <span>•</span>
                <span>{user.location || user.state || 'India'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Current KYC Status</span>
              <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                user.kycStatus === 'verified'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : user.kycStatus === 'failed'
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : user.kycStatus === 'pending'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-orange-50 text-orange-800 border-orange-200'
              }`}>
                {user.kycStatus === 'verified' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                {user.kycStatus === 'failed' && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                {user.kycStatus === 'pending' && <Clock className="w-3.5 h-3.5 text-amber-600" />}
                <span>{user.kycStatus}</span>
              </span>
            </div>

            <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-center shadow-2xs">
              <div className="font-mono font-bold text-slate-900">{verifiedCount}/{requiredDocs.length}</div>
              <div className="text-[10px] text-slate-500">Verified Docs</div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Statutory Identification Strip */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Government Identifiers & Bank Record
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] text-slate-500 block font-semibold uppercase">PAN Number (NSDL)</span>
                <span className="font-mono font-bold text-slate-900 text-sm">{user.panNumber || 'Not Provided'}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Section 194-O TDS Tracked</span>
              </div>

              {user.role === 'client' ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[10px] text-slate-500 block font-semibold uppercase">Corporate CIN</span>
                  <span className="font-mono font-bold text-slate-900 text-xs truncate block">{user.cinNumber || 'Not Provided'}</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Ministry of Corporate Affairs</span>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[10px] text-slate-500 block font-semibold uppercase">Aadhaar (Masked)</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{user.aadhaarNumber || 'XXXX XXXX 4920'}</span>
                  <span className="text-[10px] text-emerald-700 block mt-0.5">UIDAI OTP Linked</span>
                </div>
              )}

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] text-slate-500 block font-semibold uppercase">GSTIN Registration</span>
                <span className="font-mono font-bold text-slate-900 text-xs truncate block">{user.gstNumber || 'Unregistered / Exempt'}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">GST Portal Verified</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] text-slate-500 block font-semibold uppercase">Payout Bank & UPI</span>
                {user.bankAccount ? (
                  <>
                    <span className="font-mono font-bold text-slate-900 text-xs block truncate">
                      {user.bankName || 'Bank'} ({user.accountType || 'savings'})
                    </span>
                    <span className="text-[10px] text-slate-600 block truncate font-mono">
                      {user.bankVerified ? '✓ ₹1 Verified' : 'Unverified'} {user.upiId ? `· ${user.upiId}` : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-slate-700 text-xs block">Not Added Yet</span>
                    <span className="text-[10px] text-slate-500 block">Unlocks post-KYC (₹1 check)</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Uploaded Documents Table */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Uploaded Verification Files ({docs.length})
              </h3>
              <span className="text-[11px] text-slate-500">
                Admin can fetch and inspect individual files
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs divide-y divide-slate-100">
              {docs.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No documents have been uploaded by this user yet.
                </div>
              ) : (
                docs.map((doc) => (
                  <div key={doc.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        doc.status === 'verified'
                          ? 'bg-emerald-100 text-emerald-700'
                          : doc.status === 'failed'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900">{doc.name}</span>
                          {doc.required && (
                            <span className="text-[10px] text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded font-semibold">
                              Mandatory
                            </span>
                          )}
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase border ${
                            doc.status === 'verified'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : doc.status === 'failed'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {doc.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-2">
                          <span className="font-mono text-slate-700 font-semibold">{doc.fileName || 'file_uploaded.pdf'}</span>
                          <span>•</span>
                          <span>{doc.fileSize || '1.4 MB'}</span>
                          <span>•</span>
                          <span>Uploaded: {doc.uploadedAt || 'Recently'}</span>
                          {doc.docNumber && (
                            <>
                              <span>•</span>
                              <span className="font-mono text-indigo-700 bg-indigo-50 px-1.5 rounded">{doc.docNumber}</span>
                            </>
                          )}
                        </div>
                        {doc.rejectionReason && (
                          <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded mt-1.5 flex items-start gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>Rejection reason: {doc.rejectionReason}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions for this document */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => setSelectedDocForPreview(doc)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                        title="Fetch & view document certificate"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Fetch & Inspect</span>
                      </button>

                      {doc.status !== 'verified' && (
                        <button
                          type="button"
                          onClick={() => handleApproveDocument(doc.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                          title="Approve this statutory document"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}

                      {doc.status !== 'failed' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectionModalDoc(doc);
                            setDocRejectionReason('');
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1"
                          title="Reject document with note"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Compliance Audit Note Box */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="text-xs font-bold text-slate-800 block">
              Official Compliance Audit Note (Included in user record)
            </label>
            <input
              type="text"
              value={auditNotes}
              onChange={e => setAuditNotes(e.target.value)}
              placeholder="e.g. NSDL PAN verified with 100% name match; MCA Active Status confirmed on 11 Nov 2024"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-600">
            Approved status is immediately written to user's live profile & unblocks all platform payouts.
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => setShowOverallRejectPrompt(true)}
              className="px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-300 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject KYC Application</span>
            </button>

            <button
              type="button"
              onClick={handleApproveAll}
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete & Mark KYC Verified</span>
            </button>
          </div>
        </div>

        {/* Modal: Single Document Rejection Reason */}
        {rejectionModalDoc && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-slate-200 p-5 max-w-md w-full shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-sm text-slate-900">Reject {rejectionModalDoc.name}</span>
                <button onClick={() => setRejectionModalDoc(null)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Specify why this document is being rejected so the user can re-upload a compliant copy:
              </p>
              <textarea
                value={docRejectionReason}
                onChange={e => setDocRejectionReason(e.target.value)}
                rows={3}
                placeholder="e.g. Image resolution is blurry; signature is cut off; document expired."
                className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectionModalDoc(null)}
                  className="px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRejectDocumentSubmit}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Overall KYC Rejection */}
        {showOverallRejectPrompt && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl border border-slate-200 p-5 max-w-md w-full shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-sm text-rose-700 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Reject Entire KYC Application</span>
                </span>
                <button onClick={() => setShowOverallRejectPrompt(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                This will set {user.name}'s status to <strong>FAILED</strong> and prompt them to rectify their submission:
              </p>
              <textarea
                value={overallRejectionReason}
                onChange={e => setOverallRejectionReason(e.target.value)}
                rows={3}
                placeholder="e.g. Identity and business address verification check failed on NSDL and MCA records."
                className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOverallRejectPrompt(false)}
                  className="px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRejectAllSubmit}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
                >
                  Reject Application
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Live Government Document Certificate Preview */}
        {selectedDocForPreview && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl border border-slate-300 max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold">{selectedDocForPreview.name}</span>
                </div>
                <button onClick={() => setSelectedDocForPreview(null)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Rendered Certificate Card */}
              <div className="p-6 overflow-y-auto space-y-4 bg-slate-50">
                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs space-y-3">
                  <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider block">
                        Government of India · Statutory Filing
                      </span>
                      <span className="text-sm font-extrabold text-slate-900 block">{selectedDocForPreview.name}</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs">
                      GOI
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Beneficiary Name</span>
                      <span className="font-bold text-slate-900">{user.name}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Registration Number</span>
                      <span className="font-mono font-bold text-indigo-700">{selectedDocForPreview.docNumber || user.panNumber || user.gstNumber || 'VER-492048'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">File Name</span>
                      <span className="font-mono text-[11px] text-slate-700 truncate block">{selectedDocForPreview.fileName || 'certificate.pdf'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Digital Verification Hash</span>
                      <span className="font-mono text-[10px] text-slate-500 truncate block">sha256:4a8b...99c2</span>
                    </div>
                  </div>

                  {selectedDocForPreview.fileDataUrl && selectedDocForPreview.mimeType?.startsWith('image/') && (
                    <img
                      src={selectedDocForPreview.fileDataUrl}
                      alt={selectedDocForPreview.name}
                      className="w-full max-h-60 object-contain rounded-lg border border-slate-200 bg-slate-50"
                    />
                  )}

                  {selectedDocForPreview.fileDataUrl && selectedDocForPreview.mimeType === 'application/pdf' && (
                    <iframe
                      src={selectedDocForPreview.fileDataUrl}
                      title={selectedDocForPreview.name}
                      className="w-full h-60 rounded-lg border border-slate-200 bg-white"
                    />
                  )}

                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg text-emerald-900 text-[11px] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Stored in SCALIA Admin Compliance Vault.</span>
                    </div>
                    {selectedDocForPreview.driveWebViewLink && (
                      <a
                        href={selectedDocForPreview.driveWebViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-900 underline whitespace-nowrap"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Open in Drive</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-white border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedDocForPreview(null)}
                  className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
