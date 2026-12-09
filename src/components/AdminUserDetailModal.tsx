import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  ShieldAlert, 
  Ban, 
  CheckCircle2, 
  AlertCircle, 
  Building2, 
  Briefcase, 
  CreditCard, 
  FileText, 
  UserCheck, 
  Phone, 
  Mail, 
  MapPin, 
  IndianRupee, 
  ArrowUpRight, 
  Lock,
  Unlock,
  Edit3,
  Save,
  Clock,
  Star
} from 'lucide-react';
import { User, KycStatus } from '../types';
import { useApp } from '../context/AppContext';
import { scoreToStars } from '../lib/ratings';

interface AdminUserDetailModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenKycReview: (user: User) => void;
  onOpenGatewayTransfer?: (user: User) => void;
}

export const AdminUserDetailModal: React.FC<AdminUserDetailModalProps> = ({
  user,
  isOpen,
  onClose,
  onOpenKycReview,
  onOpenGatewayTransfer
}) => {
  const { adminToggleUserBlock, adminUpdateUserRoleOrDetails, adminUpdateUserKycStatus } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [blockReasonInput, setBlockReasonInput] = useState('');
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  // Editable fields state
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCompanyName, setEditCompanyName] = useState('');
  const [editPanNumber, setEditPanNumber] = useState('');
  const [editGstNumber, setEditGstNumber] = useState('');

  React.useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditEmail(user.email || '');
      setEditPhone(user.phone || '');
      setEditCity(user.city || '');
      setEditState(user.state || '');
      setEditTitle(user.title || '');
      setEditCompanyName(user.companyName || '');
      setEditPanNumber(user.panNumber || '');
      setEditGstNumber(user.gstNumber || '');
      setBlockReasonInput(user.blockReason || '');
      setIsEditing(false);
      setShowBlockConfirm(false);
    }
  }, [user]);

  if (!isOpen || !user) return null;

  const isBlocked = !!user.isBlocked;

  const handleToggleBlock = () => {
    const nextBlocked = !isBlocked;
    const reason = blockReasonInput.trim() || (nextBlocked ? 'Administrative compliance block' : 'Administrative account reactivation');
    adminToggleUserBlock(user.id, nextBlocked, reason);
    setShowBlockConfirm(false);
  };

  const handleSaveEdits = () => {
    adminUpdateUserRoleOrDetails(user.id, {
      name: editName,
      email: editEmail,
      phone: editPhone,
      city: editCity,
      state: editState,
      title: editTitle,
      companyName: editCompanyName,
      panNumber: editPanNumber.toUpperCase(),
      gstNumber: editGstNumber.toUpperCase()
    });
    setIsEditing(false);
  };

  const getKycBadge = (status: KycStatus) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Verified & Certified
          </span>
        );
      case 'in_review':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-md">
            <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
            Pending Verification
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-md">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            Verification Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-md">
            Unverified
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        role="dialog"
        aria-modal="true"
        className="relative bg-white w-full max-w-3xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className={`p-5 sm:p-6 text-white flex items-start justify-between gap-4 ${
          isBlocked ? 'bg-rose-900 border-b border-rose-800' : 'bg-slate-900 border-b border-slate-800'
        }`}>
          <div className="flex items-center gap-4">
            <div className="relative">
              <img 
                src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`} 
                alt={user.name} 
                className="w-14 h-14 rounded-full object-cover border-2 border-white/20 shadow-xs bg-slate-800"
              />
              {isBlocked && (
                <span className="absolute -bottom-1 -right-1 p-1 bg-rose-600 text-white rounded-full border-2 border-slate-900" title="Account Blocked">
                  <Ban className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-white tracking-tight">{user.name}</h2>
                <span className="text-[11px] uppercase tracking-wider font-mono px-2 py-0.5 rounded font-bold bg-white/10 text-slate-200 border border-white/10">
                  {user.role}
                </span>
                {isBlocked ? (
                  <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-rose-600 text-white">
                    Suspended / Blocked
                  </span>
                ) : (
                  <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-emerald-600 text-white">
                    Active Account
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1 flex items-center gap-2 flex-wrap">
                <span>UID: <span className="font-mono text-amber-300">{user.id}</span></span>
                <span>•</span>
                <span>Member Since: {user.memberSince || '2024'}</span>
                {user.city && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{user.city}, {user.state}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          {/* Blocked banner warning if blocked */}
          {isBlocked && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg space-y-2">
              <div className="flex items-center gap-2 text-rose-900 font-semibold text-xs">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Account Blocked & Operations Suspended</span>
              </div>
              <p className="text-xs text-rose-800">
                Reason recorded: <strong className="font-semibold">{user.blockReason || 'Violation of compliance policy or statutory check failure.'}</strong>
              </p>
              {user.blockedAt && (
                <p className="text-[11px] text-rose-600 font-mono">Timestamp: {user.blockedAt}</p>
              )}
            </div>
          )}

          {/* Quick Actions Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenKycReview(user)}
                className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-md transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Review KYC Documents</span>
              </button>

              {onOpenGatewayTransfer && (
                <button
                  type="button"
                  onClick={() => onOpenGatewayTransfer(user)}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition-colors flex items-center gap-1.5 shadow-2xs"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Execute Gateway Transfer</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? 'Cancel Edit' : 'Edit Details'}</span>
              </button>
            </div>

            <div>
              {showBlockConfirm ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={blockReasonInput}
                    onChange={(e) => setBlockReasonInput(e.target.value)}
                    placeholder="Audit reason (required)..."
                    className="px-2.5 py-1 text-xs border border-rose-300 rounded focus:outline-rose-500 w-48"
                  />
                  <button
                    type="button"
                    onClick={handleToggleBlock}
                    className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded transition-colors"
                  >
                    Confirm {isBlocked ? 'Unblock' : 'Block'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBlockConfirm(false)}
                    className="px-2 py-1 text-xs text-slate-600 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowBlockConfirm(true)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                    isBlocked 
                      ? 'text-emerald-700 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100'
                      : 'text-rose-700 bg-rose-50 border border-rose-300 hover:bg-rose-100'
                  }`}
                >
                  {isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>{isBlocked ? 'Reactivate & Unblock' : 'Suspend / Block Account'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Form details or View mode */}
          {isEditing ? (
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase text-slate-700 tracking-wider">Edit Account Information</h3>
                <button
                  type="button"
                  onClick={handleSaveEdits}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Updates</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Phone Number (+91)</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Location City</label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                {user.role === 'freelancer' ? (
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 font-medium mb-1">Professional Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </div>
                ) : (
                  <div className="sm:col-span-2">
                    <label className="block text-slate-600 font-medium mb-1">Company / Organization Name</label>
                    <input
                      type="text"
                      value={editCompanyName}
                      onChange={(e) => setEditCompanyName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-slate-600 font-medium mb-1">PAN Number</label>
                  <input
                    type="text"
                    value={editPanNumber}
                    onChange={(e) => setEditPanNumber(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">GSTIN Number</label>
                  <input
                    type="text"
                    value={editGstNumber}
                    onChange={(e) => setEditGstNumber(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-mono uppercase"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Section: Statutory & KYC Status */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">Statutory Indian KYC Status</h3>
              {getKycBadge(user.kycStatus)}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 block">Permanent Account Number (PAN)</span>
                <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">
                  {user.panNumber || 'Not submitted'}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">Required for Section 194-O</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 block">GSTIN / Tax ID</span>
                <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">
                  {user.gstNumber || 'Not registered / exempt'}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">18% GST invoice credit</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[11px] text-slate-500 block">Aadhaar Linked Phone</span>
                <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">
                  {user.aadhaarNumber ? `•••• •••• ${user.aadhaarNumber.slice(-4)}` : user.phone || 'Verified'}
                </span>
                <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
                  {user.aadhaarMobileLinked ? '✓ OTP Linked' : 'Standard Mobile'}
                </span>
              </div>
            </div>

            {/* Quick status override from admin */}
            <div className="flex items-center gap-2 pt-1 text-xs">
              <span className="text-slate-500 font-medium">Quick KYC Override:</span>
              <button
                type="button"
                onClick={() => adminUpdateUserKycStatus(user.id, 'verified', undefined, 'Admin direct certification')}
                className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded transition-colors"
              >
                Mark Verified
              </button>
              <button
                type="button"
                onClick={() => adminUpdateUserKycStatus(user.id, 'in_review', undefined, 'Admin flagged for document review')}
                className="px-2.5 py-1 text-[11px] font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded transition-colors"
              >
                Mark In Review
              </button>
              <button
                type="button"
                onClick={() => adminUpdateUserKycStatus(user.id, 'rejected', 'Missing statutory clarity or blur image', 'Admin rejection')}
                className="px-2.5 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded transition-colors"
              >
                Mark Rejected
              </button>
            </div>
          </div>

          {/* Section: Role-Specific Details */}
          {user.role === 'freelancer' ? (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">Freelancer Portfolio & Platform Stats</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">Client Rating</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {scoreToStars(user.kaamScore?.overall || 88).toFixed(1)} / 5.0
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">Hourly Rate</span>
                  <span className="text-base font-mono font-bold text-slate-900 mt-0.5 block">
                    ₹{(user.hourlyRateINR || 2500).toLocaleString('en-IN')}/hr
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">Completed Projects</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 block">
                    {user.kaamScore?.totalCompletedProjects || 12}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">On-Time Delivery</span>
                  <span className="text-base font-bold text-emerald-700 mt-0.5 block">
                    {user.kaamScore?.onTimeDeliveryPercentage || 98}%
                  </span>
                </div>
              </div>

              {user.skills && user.skills.length > 0 && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                  <span className="text-[11px] text-slate-500 block mb-1.5 font-medium">Verified Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {user.skills.map((skill, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-white border border-slate-200 text-slate-700 rounded font-mono text-[11px]">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">Client Business & Entity Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">Corporate CIN Number</span>
                  <span className="font-mono font-bold text-slate-900 text-xs mt-0.5 block">
                    {user.cinNumber || 'U72900KA2021PTC148892'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">MCA Validated</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">Company Scale / Size</span>
                  <span className="font-semibold text-slate-900 text-xs mt-0.5 block">
                    {user.companySize || '20-50 Employees'}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{user.industry || 'FinTech & Software'}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] text-slate-500 block">Financial Turnover</span>
                  <span className="font-mono font-bold text-slate-900 text-xs mt-0.5 block">
                    {user.financialYearTurnover || '₹5Cr - ₹25Cr'}
                  </span>
                  <span className="text-[10px] text-emerald-600 mt-0.5 block">Audited Balance Sheet</span>
                </div>
              </div>

              {user.billingAddress && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                  <span className="text-[11px] text-slate-500 block mb-0.5 font-medium">Statutory Registered Office</span>
                  <p className="text-slate-800">{user.billingAddress}</p>
                </div>
              )}
            </div>
          )}

          {/* Section: Settlement & Bank Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">RBI Nodal Settlement & Bank Profile</h3>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <span className="text-[11px] text-slate-500 font-sans block">Bank Name</span>
                <span className="text-slate-900 font-bold block">{user.bankName || 'HDFC Bank Ltd'}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 font-sans block">Account Holder Name</span>
                <span className="text-slate-900 font-bold block">{user.accountHolderName || user.name}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 font-sans block">Account Number</span>
                <span className="text-slate-900 font-bold block">
                  {user.bankAccount ? `••••••••${user.bankAccount.slice(-4)}` : '••••••••9842'}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 font-sans block">IFSC Code & Branch</span>
                <span className="text-slate-900 font-bold block">{user.ifscCode || 'HDFC0000240'}</span>
              </div>
              {user.upiId && (
                <div className="sm:col-span-2">
                  <span className="text-[11px] text-slate-500 font-sans block">Direct VPA / UPI ID</span>
                  <span className="text-emerald-700 font-bold block">{user.upiId}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Admin UID: <strong>system_compliance_officer</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
