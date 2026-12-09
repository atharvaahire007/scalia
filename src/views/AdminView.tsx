import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, 
  Scale, 
  IndianRupee, 
  Users, 
  AlertTriangle, 
  FileCheck, 
  CheckCircle2, 
  Sliders, 
  RotateCcw,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Download,
  Search,
  Filter,
  Ban,
  Unlock,
  Lock,
  Eye,
  CreditCard,
  Zap,
  Building2,
  Briefcase,
  History,
  AlertCircle,
  FileText,
  Cloud,
  GitBranch,
  Trash2
} from 'lucide-react';

import { KycDossierModal } from '../components/KycDossierModal';
import { LedgerExportModal } from '../components/LedgerExportModal';
import { AdminKycReviewModal } from '../components/AdminKycReviewModal';
import { AdminUserDetailModal } from '../components/AdminUserDetailModal';
import { AdminGatewayTransferModal } from '../components/AdminGatewayTransferModal';
import { AdminWithdrawalQueue } from '../components/AdminWithdrawalQueue';
import { AdminGoogleDriveVault } from '../components/AdminGoogleDriveVault';
import { AdminHierarchySection, getDepartmentLabel } from '../components/AdminHierarchySection';
import { FreelancerProfile, User, KycStatus } from '../types';

interface AdminViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ navigate }) => {
  const { 
    currentUser, 
    registeredUsers,
    contracts,
    disputes, 
    resolveDispute, 
    transactions, 
    projects, 
    freelancers, 
    platformSettings,
    adminAuditLogs,
    adminToggleUserBlock,
    adminDeleteUserAccount,
    adminResetFreshPanel,
    adminOverrideVault,
    adminAcceptMilestonePayment,
    adminRejectMilestonePayment,
    adminAcceptDirectPayment,
    adminRejectDirectPayment,
    openAdminLoginModal
  } = useApp();
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [showFreshResetConfirm, setShowFreshResetConfirm] = useState(false);

  type TabType = 'users' | 'admin_team' | 'kyc' | 'drive_vault' | 'vault' | 'disputes' | 'ledger' | 'audit' | 'settings';
  const [activeTab, setActiveTab] = useState<TabType>('users');
  
  // Selected user for inspection & KYC review
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<User | null>(null);
  const [selectedUserForKyc, setSelectedUserForKyc] = useState<User | null>(null);
  const [isGatewayTransferOpen, setIsGatewayTransferOpen] = useState(false);
  const [transferTargetUser, setTransferTargetUser] = useState<User | null>(null);

  // User search & filters
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'client' | 'freelancer'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const [kycFilter, setKycFilter] = useState<'all' | 'verified' | 'in_review' | 'rejected' | 'unverified'>('all');

  // Disputes & legacy modals
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [inspectingFreelancer, setInspectingFreelancer] = useState<FreelancerProfile | null>(null);
  const [isLedgerExportOpen, setIsLedgerExportOpen] = useState(false);

  // Financial summary
  const totalGMVPaise = transactions.reduce((acc, t) => t.type === 'milestone_fund' ? acc + t.amountPaise : acc, 0);
  const totalPlatformFeesPaise = transactions.reduce((acc, t) => t.type === 'platform_fee' ? acc + t.amountPaise : acc, 0);
  const totalTdsWithheldPaise = transactions.reduce((acc, t) => t.type === 'tds_deduction' ? acc + t.amountPaise : acc, 0);
  const totalSecuredInVaultPaise = contracts.reduce((acc, c) => acc + (c.vaultAmountPaise || 0), 0);

  const pendingDisputes = disputes.filter(d => d.status !== 'resolved');
  const pendingKycUsers = registeredUsers.filter(u => (u.kycStatus === 'in_review' || u.kycStatus === 'pending'));

  // Filtered users list
  const filteredUsers = registeredUsers.filter(u => {
    // Role filter
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    // Status filter
    if (statusFilter === 'active' && u.isBlocked) return false;
    if (statusFilter === 'blocked' && !u.isBlocked) return false;
    // KYC filter
    if (kycFilter === 'in_review') {
      if (u.kycStatus !== 'in_review' && u.kycStatus !== 'pending') return false;
    } else if (kycFilter === 'rejected') {
      if (u.kycStatus !== 'rejected' && u.kycStatus !== 'failed') return false;
    } else if (kycFilter !== 'all' && u.kycStatus !== kycFilter) return false;
    // Search query
    if (userSearchTerm.trim()) {
      const q = userSearchTerm.toLowerCase();
      const matchName = u.name?.toLowerCase().includes(q);
      const matchEmail = u.email?.toLowerCase().includes(q);
      const matchCompany = u.companyName?.toLowerCase().includes(q);
      const matchPan = u.panNumber?.toLowerCase().includes(q);
      const matchCity = u.city?.toLowerCase().includes(q);
      const matchId = u.id?.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchCompany && !matchPan && !matchCity && !matchId) {
        return false;
      }
    }
    return true;
  });

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mx-auto shadow-xs">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div>
          <span className="text-xs font-bold text-amber-800 uppercase tracking-wider bg-amber-100/70 px-2.5 py-1 rounded">
            Restricted System Area
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-3">Admin & Compliance Sign In Required</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            This console is restricted to authorized SCALIA officers for RBI regulatory oversight, user moderation, dispute arbitration, project vault management, and KYC approvals.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={openAdminLoginModal}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Open SCALIA Admin Login</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
          >
            Return to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const openKycReviewModal = (user: User) => {
    setSelectedUserForKyc(user);
  };

  const openGatewayTransfer = (user?: User) => {
    setTransferTargetUser(user || null);
    setIsGatewayTransferOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header */}
      <div className="p-6 bg-slate-900 text-white rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-extrabold tracking-tight">SCALIA Compliance, Users &amp; Operations Portal</h1>
            <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded font-mono">
              {getDepartmentLabel(currentUser.adminDepartment, currentUser.adminTier)}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Super Admin hierarchy management, client &amp; freelancer ID control, Indian statutory KYC verification, and payment vault oversight.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('admin_team')}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs whitespace-nowrap"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Add Admin &amp; Org Tree</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('drive_vault')}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs whitespace-nowrap"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Google Drive Vault</span>
          </button>
          <button
            type="button"
            onClick={() => openGatewayTransfer()}
            className="px-3.5 py-1.5 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Payment Gateway Hub</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg transition-colors border border-slate-700 shadow-2xs"
          >
            Marketplace View
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Marketplace GMV</span>
          <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
            ₹{(totalGMVPaise / 100).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-500 block">All funded contracts</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Secured in Project Vaults</span>
          <div className="text-2xl font-mono font-bold text-indigo-700 tabular-nums">
            ₹{(totalSecuredInVaultPaise / 100).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-500 block">Protected milestone balance</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Platform Revenue (5%)</span>
          <div className="text-2xl font-mono font-bold text-emerald-700 tabular-nums">
            ₹{(totalPlatformFeesPaise / 100).toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-slate-500 block">Service fee collected</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Pending KYC Dossiers</span>
          <div className="text-2xl font-mono font-bold text-amber-700 tabular-nums">
            {pendingKycUsers.length}
          </div>
          <span className="text-[11px] text-slate-500 block">Awaiting document review</span>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Disputes in Queue</span>
          <div className="text-2xl font-mono font-bold text-rose-600 tabular-nums">
            {pendingDisputes.length}
          </div>
          <span className="text-[11px] text-slate-500 block">Awaiting arbitration</span>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 text-xs overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'users' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>All IDs &amp; Users ({registeredUsers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('admin_team')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'admin_team' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          <span>Admin Team &amp; Org Tree ({registeredUsers.filter(u => u.role === 'admin').length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('kyc')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'kyc' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>KYC & Document Verification ({pendingKycUsers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('drive_vault')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'drive_vault' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Cloud className="w-3.5 h-3.5" />
          <span>Google Drive &amp; All Docs</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('vault')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'vault' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Project Vault & Gateway Control</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('disputes')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'disputes' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Disputes ({pendingDisputes.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ledger')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'ledger' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <IndianRupee className="w-3.5 h-3.5" />
          <span>Payment Ledger</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'audit' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Admin Audit Trail ({adminAuditLogs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-3.5 py-1.5 font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'settings' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Fee & Tax Config</span>
        </button>
      </div>

      {/* TAB 1: User & Client Management */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">User & Client Management Directory</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspect registered clients and freelancers, verify statutory files, enforce compliance blocks, or execute direct payouts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {showFreshResetConfirm ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-md text-xs">
                  <span className="text-rose-800 font-semibold">Clear all non-admin IDs &amp; records?</span>
                  <button
                    type="button"
                    onClick={() => {
                      adminResetFreshPanel(false);
                      setShowFreshResetConfirm(false);
                    }}
                    className="px-2 py-0.5 text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded"
                  >
                    Yes, Reset Panel
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFreshResetConfirm(false)}
                    className="px-2 py-0.5 text-[11px] font-semibold text-slate-600 bg-white border border-slate-300 rounded"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowFreshResetConfirm(true)}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-md transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Fresh Panel</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openGatewayTransfer()}
                className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition-colors flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Inter-Party Gateway Transfer</span>
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Search */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
                placeholder="Search by name, email, PAN, company, or UID..."
                className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-slate-900"
              />
            </div>

            {/* Role filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-medium">Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-700"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admins Only</option>
                <option value="client">Clients Only</option>
                <option value="freelancer">Freelancers Only</option>
              </select>
            </div>

            {/* Status filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-medium">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Accounts</option>
                <option value="blocked">Blocked / Suspended</option>
              </select>
            </div>

            {/* KYC filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-medium">KYC:</span>
              <select
                value={kycFilter}
                onChange={(e) => setKycFilter(e.target.value as any)}
                className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-700"
              >
                <option value="all">All KYC</option>
                <option value="verified">Verified</option>
                <option value="in_review">In Review (Pending)</option>
                <option value="rejected">Rejected</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <tr>
                    <th className="py-3 px-4">User & Identity</th>
                    <th className="py-3 px-4">Role & Entity</th>
                    <th className="py-3 px-4">PAN / Tax ID</th>
                    <th className="py-3 px-4">KYC Status</th>
                    <th className="py-3 px-4">Account State</th>
                    <th className="py-3 px-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        No users found matching current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const isBlocked = !!u.isBlocked;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id}`}
                                alt={u.name}
                                className="w-8 h-8 rounded-full object-cover border border-slate-200 bg-slate-100"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-slate-900">{u.name}</span>
                                  {isBlocked && (
                                    <span className="px-1.5 py-0.2 text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded uppercase">
                                      Blocked
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-slate-400 block">{u.email}</span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              {u.role === 'admin' ? (
                                <ShieldCheck className="w-3.5 h-3.5 text-slate-900" />
                              ) : u.role === 'client' ? (
                                <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                              ) : (
                                <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                              <span className="font-medium text-slate-800 capitalize">
                                {u.role === 'admin'
                                  ? getDepartmentLabel(u.adminDepartment, u.adminTier)
                                  : u.role}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 block truncate max-w-[160px]">
                              {u.role === 'client'
                                ? (u.companyName || 'Sole Proprietor')
                                : (u.title || 'Freelancer')}
                            </span>
                          </td>

                          <td className="py-3 px-4 font-mono font-bold text-slate-700">
                            {u.panNumber ? u.panNumber : <span className="text-slate-400 font-sans font-normal text-[11px]">Not provided</span>}
                          </td>

                          <td className="py-3 px-4">
                            {u.kycStatus === 'verified' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Verified</span>
                              </span>
                            )}
                            {(u.kycStatus === 'in_review' || u.kycStatus === 'pending') && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                <Clock className="w-3 h-3 text-amber-600" />
                                <span>In Review</span>
                              </span>
                            )}
                            {u.kycStatus === 'rejected' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                                <AlertCircle className="w-3 h-3 text-rose-600" />
                                <span>Rejected</span>
                              </span>
                            )}
                            {u.kycStatus === 'unverified' && (
                              <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-medium">
                                Unverified
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4">
                            {isBlocked ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                                <Ban className="w-3 h-3" />
                                <span>Blocked</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                                <span>Active</span>
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openKycReviewModal(u)}
                                className="px-2.5 py-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded transition-colors"
                                title="Inspect Documents & KYC"
                              >
                                Review KYC
                              </button>

                              <button
                                type="button"
                                onClick={() => setSelectedUserForDetail(u)}
                                className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                              >
                                Manage
                              </button>

                              {u.id !== 'admin-1' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const reason = isBlocked 
                                        ? 'Account unblocked by compliance officer' 
                                        : 'Administrative suspension due to policy audit';
                                      adminToggleUserBlock(u.id, !isBlocked, reason);
                                    }}
                                    className={`p-1 rounded transition-colors ${
                                      isBlocked 
                                        ? 'text-emerald-700 hover:bg-emerald-50' 
                                        : 'text-amber-600 hover:bg-amber-50'
                                    }`}
                                    title={isBlocked ? 'Unblock user' : 'Block user'}
                                  >
                                    {isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                                  </button>

                                  {confirmDeleteUserId === u.id ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          adminDeleteUserAccount(u.id);
                                          setConfirmDeleteUserId(null);
                                        }}
                                        className="px-2 py-1 text-[10px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded"
                                      >
                                        Delete
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteUserId(null)}
                                        className="px-1.5 py-1 text-[10px] font-medium text-slate-600 bg-slate-100 rounded"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(u.id)}
                                      className="p-1 text-rose-600 hover:bg-rose-50 rounded transition-colors"
                                      title="Permanently delete ID"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Admin Team & Super Admin Hierarchy Tree */}
      {activeTab === 'admin_team' && <AdminHierarchySection />}

      {/* TAB 2: KYC & Document Verification Queue */}
      {activeTab === 'kyc' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Statutory Indian KYC Verification & Document Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Fetch uploaded PAN cards, Aadhaar identity documents, cancelled bank cheques, and GSTIN/CIN certificates to verify and approve.
              </p>
            </div>
          </div>

          {/* Pending verification queue cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {registeredUsers.filter(u => (u.kycStatus === 'in_review' || u.kycStatus === 'pending')).length === 0 ? (
              <div className="md:col-span-2 p-8 bg-white border border-slate-200 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h3 className="text-sm font-bold text-slate-800">All Submitted Dossiers Reviewed</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  No pending dossiers in queue. When a user submits statutory documents, they appear here for verification.
                </p>
              </div>
            ) : (
              registeredUsers.filter(u => (u.kycStatus === 'in_review' || u.kycStatus === 'pending')).map((u) => (
                <div key={u.id} className="p-5 bg-white border border-amber-200 rounded-xl shadow-xs space-y-4 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id}`}
                        alt={u.name}
                        className="w-10 h-10 rounded-full object-cover border border-amber-200"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{u.name}</span>
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded font-semibold">
                            {u.role}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 block">
                          {u.role === 'client' ? u.companyName : u.title} · {u.city || 'India'}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                      Action Required
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-sans">PAN:</span>
                      <span className="font-bold text-slate-800">{u.panNumber || 'Not provided'}</span>
                    </div>
                    {u.gstNumber && (
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-sans">GSTIN:</span>
                        <span className="font-bold text-slate-800">{u.gstNumber}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-sans">Aadhaar Phone:</span>
                      <span className="text-slate-800">{u.phone} ({u.aadhaarMobileLinked ? 'Linked' : 'Standard'})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-sans">Bank:</span>
                      <span className="text-slate-800">{u.bankName || 'HDFC Bank'} ({u.ifscCode || 'HDFC0000240'})</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      {u.kycDocuments?.length || 3} documents uploaded
                    </span>
                    <button
                      type="button"
                      onClick={() => openKycReviewModal(u)}
                      className="px-3 py-1.5 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Fetch & Review Dossier</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Full directory overview */}
          <div className="pt-4">
            <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">All Users Verification Status</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">PAN Number</th>
                    <th className="py-3 px-4">GSTIN / CIN</th>
                    <th className="py-3 px-4">Verification Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registeredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 flex items-center gap-2">
                        <img src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id}`} alt={u.name} className="w-6 h-6 rounded-full object-cover" />
                        <div>
                          <span className="font-semibold text-slate-900 block">{u.name}</span>
                          <span className="text-[10px] text-slate-400">{u.email}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize text-slate-700">{u.role}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">
                        {u.panNumber || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {u.gstNumber || u.cinNumber || '—'}
                      </td>
                      <td className="py-3 px-4">
                        {u.kycStatus === 'verified' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Verified</span>
                          </span>
                        )}
                        {(u.kycStatus === 'in_review' || u.kycStatus === 'pending') && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>Pending Review</span>
                          </span>
                        )}
                        {u.kycStatus === 'rejected' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                            <AlertCircle className="w-3 h-3 text-rose-600" />
                            <span>Rejected</span>
                          </span>
                        )}
                        {u.kycStatus === 'unverified' && (
                          <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openKycReviewModal(u)}
                          className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                        >
                          Inspect Dossier
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Project Vault & Gateway Control */}
      {activeTab === 'vault' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Protected Project Vault & Gateway Disbursement Hub</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Oversee RBI nodal project vaults, force-disburse milestone funds, issue client refunds, and route gateway payments.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openGatewayTransfer()}
              className="px-4 py-2 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-xs flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4" />
              <span>Direct Gateway Settlement</span>
            </button>
          </div>

          {/* Pending Payment Approvals: client approved, waiting for admin accept */}
          {(() => {
            const pendingMilestones = contracts.flatMap(c =>
              c.dealClosed ? [] : c.milestones.filter(m => m.adminApprovalStatus === 'pending').map(m => ({ c, m }))
            );
            const pendingDirect = projects.filter(p => p.directSubmission?.adminApprovalStatus === 'pending' && p.status !== 'completed');
            const total = pendingMilestones.length + pendingDirect.length;
            const feePct = platformSettings.freelancerFeePercent;
            const tdsPct = platformSettings.tdsPercent;
            const breakdown = (grossINR: number) => {
              const fee = Math.round(grossINR * feePct / 100);
              const tds = Math.round(grossINR * tdsPct / 100);
              return { fee, tds, net: grossINR - fee - tds };
            };
            return (
              <div className="space-y-3 p-4 rounded-xl border border-amber-300 bg-amber-50/60">
                <h3 className="text-xs font-bold uppercase text-amber-900 tracking-wider">
                  Pending Payment Approvals ({total})
                </h3>
                {total === 0 && (
                  <p className="text-xs text-slate-600">No payments are waiting. When a client approves work, it will appear here for you to accept.</p>
                )}

                {pendingMilestones.map(({ c, m }) => {
                  const gross = Math.round(m.amountPaise / 100);
                  const b = breakdown(gross);
                  const key = `ms-${c.id}-${m.id}`;
                  return (
                    <div key={key} className="p-3 bg-white border border-amber-200 rounded-lg space-y-2 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900">{c.projectTitle} · {m.title}</div>
                          <div className="text-slate-500">Client: {c.clientCompany || c.clientName} → Freelancer: {c.freelancerName}</div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="font-bold text-slate-900">₹{gross.toLocaleString('en-IN')}</div>
                          <div className="text-[10px] text-slate-500">Fee ₹{b.fee.toLocaleString('en-IN')} · TDS ₹{b.tds.toLocaleString('en-IN')} · Net ₹{b.net.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                      {m.deliverableUrl && <div className="text-[11px] text-indigo-700 font-mono break-all">Deliverable: {m.deliverableUrl}</div>}
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={rejectReasons[key] || ''}
                          onChange={(e) => setRejectReasons(prev => ({ ...prev, [key]: e.target.value }))}
                          placeholder="Reason (only needed to reject)"
                          className="flex-1 min-w-[180px] px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                        />
                        <button type="button" onClick={() => adminAcceptMilestonePayment(c.id, m.id)} className="px-3 py-1.5 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md">Accept & Release</button>
                        <button type="button" onClick={() => adminRejectMilestonePayment(c.id, m.id, rejectReasons[key] || '')} className="px-3 py-1.5 font-bold text-rose-800 bg-rose-100 hover:bg-rose-200 rounded-md">Reject</button>
                      </div>
                    </div>
                  );
                })}

                {pendingDirect.map((p) => {
                  const gross = p.fixedPriceINR || p.budgetMaxINR || 5000;
                  const b = breakdown(gross);
                  const key = `dw-${p.id}`;
                  return (
                    <div key={key} className="p-3 bg-white border border-amber-200 rounded-lg space-y-2 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900">{p.title}</div>
                          <div className="text-slate-500">Client: {p.clientCompany || p.clientName} → Freelancer: {p.directSubmission?.freelancerName}</div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="font-bold text-slate-900">₹{gross.toLocaleString('en-IN')}</div>
                          <div className="text-[10px] text-slate-500">Fee ₹{b.fee.toLocaleString('en-IN')} · TDS ₹{b.tds.toLocaleString('en-IN')} · Net ₹{b.net.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                      {p.directSubmission?.deliverableUrl && <div className="text-[11px] text-indigo-700 font-mono break-all">Deliverable: {p.directSubmission.deliverableUrl}</div>}
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={rejectReasons[key] || ''}
                          onChange={(e) => setRejectReasons(prev => ({ ...prev, [key]: e.target.value }))}
                          placeholder="Reason (only needed to reject)"
                          className="flex-1 min-w-[180px] px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                        />
                        <button type="button" onClick={() => adminAcceptDirectPayment(p.id)} className="px-3 py-1.5 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md">Accept & Release</button>
                        <button type="button" onClick={() => adminRejectDirectPayment(p.id, rejectReasons[key] || '')} className="px-3 py-1.5 font-bold text-rose-800 bg-rose-100 hover:bg-rose-200 rounded-md">Reject</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          <AdminWithdrawalQueue />

          {/* Active Contract Vaults Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">Active Contract Vault Balances</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <tr>
                    <th className="py-3 px-4">Contract / Project</th>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Freelancer</th>
                    <th className="py-3 px-4">Contract Value</th>
                    <th className="py-3 px-4">Secured in Vault</th>
                    <th className="py-3 px-4">Delivery Status</th>
                    <th className="py-3 px-4 text-right">Vault Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contracts.map((c) => {
                    const firstPendingMilestone = c.milestones.find(m => m.status === 'funded_in_vault' || m.status === 'in_progress' || m.status === 'submitted');
                    const targetMilestoneId = firstPendingMilestone?.id || c.milestones[0]?.id || 'm-1';

                    return (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-900 block">{c.projectTitle}</span>
                          <span className="text-[10px] font-mono text-slate-400">ID: {c.id}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-800 block">{c.clientCompany || c.clientName}</span>
                          <span className="text-[10px] text-slate-400">{c.clientId}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-800 block">{c.freelancerName}</span>
                          <span className="text-[10px] text-slate-400">{c.freelancerId}</span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 tabular-nums">
                          ₹{(c.totalAmountPaise / 100).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-emerald-700 text-sm tabular-nums block">
                            ₹{(c.vaultAmountPaise / 100).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-slate-400">Protected in Nodal Vault</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 text-[10px] font-semibold uppercase bg-slate-100 text-slate-700 rounded border border-slate-200">
                            {c.deliveryStatus?.replace('_', ' ') || c.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                adminOverrideVault(c.id, targetMilestoneId, 'release_to_freelancer', 'Administrative release override');
                              }}
                              className="px-2 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded transition-colors"
                              title="Force disburse milestone to freelancer"
                            >
                              Release Payout
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                adminOverrideVault(c.id, targetMilestoneId, 'refund_to_client', 'Administrative refund to client');
                              }}
                              className="px-2 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded transition-colors"
                              title="Refund vault balance to client"
                            >
                              Refund
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                adminOverrideVault(c.id, targetMilestoneId, 'freeze_vault', 'Compliance freeze');
                              }}
                              className="p-1 text-amber-700 hover:bg-amber-50 rounded"
                              title="Freeze funds"
                            >
                              <Lock className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Dispute Resolution Center */}
      {activeTab === 'disputes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Project Vault Dispute Arbitration Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Arbitrate disagreements based on deliverable logs, milestone specifications, and communications.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {disputes.map((d) => (
              <div key={d.id} className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-slate-400">Case #{d.id}</span>
                      <span>·</span>
                      <span className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                        d.status === 'resolved' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                      }`}>
                        {d.status}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{d.projectTitle}</h3>
                    <p className="text-slate-600 mt-0.5">
                      Milestone: <span className="font-semibold text-slate-800">{d.milestoneTitle}</span>
                    </p>
                  </div>

                  <div className="text-left sm:text-right font-mono">
                    <span className="text-slate-500 text-[11px] block">Disputed Protected Amount</span>
                    <span className="text-lg font-bold text-rose-600 tabular-nums">
                      ₹{(d.amountPaise / 100).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">Raised By: {d.raisedByName} ({d.raisedByRole})</span>
                    <span className="text-slate-400 font-mono text-[11px]">{d.createdAt}</span>
                  </div>
                  <div className="font-medium text-slate-800">Reason: {d.reason}</div>
                  <p className="text-slate-600 leading-relaxed">{d.description}</p>
                </div>

                {d.status !== 'resolved' ? (
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex-1 max-w-md">
                      <input
                        type="text"
                        value={selectedDisputeId === d.id ? adminNotes : ''}
                        onChange={(e) => {
                          setSelectedDisputeId(d.id);
                          setAdminNotes(e.target.value);
                        }}
                        placeholder="Admin ruling rationale..."
                        className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => resolveDispute(d.id, 'split_50_50', adminNotes || 'Split 50/50')}
                        className="px-3 py-1.5 font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                      >
                        Split 50 / 50
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveDispute(d.id, 'full_refund_to_client', adminNotes || 'Full refund to client')}
                        className="px-3 py-1.5 font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md transition-colors"
                      >
                        Refund Client
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveDispute(d.id, 'released_to_freelancer', adminNotes || 'Released to freelancer')}
                        className="px-3 py-1.5 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors shadow-xs"
                      >
                        Release to Freelancer
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 text-xs">
                    <span className="font-semibold">Arbitration Concluded: </span>
                    <span>Ruled as <span className="font-bold">{d.resolutionOutcome?.replace('_', ' ')}</span>. {d.adminNotes}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Payment Ledger Audit Log */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Immutable Double-Entry Ledger (Paise Minor Units)</h2>
            <button
              type="button"
              onClick={() => setIsLedgerExportOpen(true)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit Ledger (CSV)</span>
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-sans font-medium">
                <tr>
                  <th className="py-3 px-4">Txn ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Payer → Payee</th>
                  <th className="py-3 px-4">Amount (INR)</th>
                  <th className="py-3 px-4">Idempotency Key</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{t.id}</td>
                    <td className="py-3 px-4 font-sans text-slate-700 capitalize">{t.type.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-slate-600 font-sans text-[11px]">
                      {t.payerName.split(' ')[0]} → {t.payeeName.split(' ')[0]}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 tabular-nums">
                      ₹{(t.amountPaise / 100).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-[10px] text-slate-400 select-all">{t.idempotencyKey}</td>
                    <td className="py-3 px-4 text-[11px] text-slate-400 font-sans">{t.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: Admin Action Audit Trail */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Administrative Governance & Security Audit Trail</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Chronological log of all administrative actions, KYC decisions, account blocks, and vault disbursements.
              </p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Admin Officer</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Entity</th>
                  <th className="py-3 px-4">Audit Details & Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminAuditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No admin actions logged yet.
                    </td>
                  </tr>
                ) : (
                  adminAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {log.adminName}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          log.badge === 'BLOCK' ? 'bg-rose-100 text-rose-800' :
                          log.badge === 'UNBLOCK' ? 'bg-emerald-100 text-emerald-800' :
                          log.badge === 'KYC' ? 'bg-indigo-100 text-indigo-800' :
                          log.badge === 'VAULT' ? 'bg-amber-100 text-amber-800' :
                          'bg-slate-100 text-slate-800'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800 block">{log.targetName}</span>
                        <span className="text-[10px] font-mono text-slate-400">{log.targetId}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {log.details}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: Platform Fee & Tax Config */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <h2 className="text-base font-bold text-slate-900">Platform Revenue & Statutory Tax Configuration</h2>
          <p className="text-slate-500">
            Governs commission deductions and mandatory Indian statutory tax withholdings.
          </p>

          <div className="space-y-4 pt-2">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Freelancer Platform Service Fee (%)</label>
              <input
                type="number"
                defaultValue={platformSettings.freelancerFeePercent}
                className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold"
                readOnly
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Configured at 5.0% (Fair Indian market rate)</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">Section 194-O TDS Rate (%)</label>
              <input
                type="number"
                defaultValue={platformSettings.tdsPercent}
                className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold"
                readOnly
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Mandatory 1.0% TDS on gross e-commerce marketplace payments</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">Goods & Services Tax (GST) Rate on Platform Fee (%)</label>
              <input
                type="number"
                defaultValue={platformSettings.gstPercent}
                className="w-full px-3 py-2 border border-slate-300 rounded font-mono font-bold"
                readOnly
              />
              <span className="text-[11px] text-slate-500 mt-1 block">18.0% GST (9% CGST + 9% SGST / 18% IGST)</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Google Drive & Unified Document Vault */}
      {activeTab === 'drive_vault' && <AdminGoogleDriveVault />}

      {/* MODALS */}
      {selectedUserForDetail && (
        <AdminUserDetailModal
          user={selectedUserForDetail}
          isOpen={!!selectedUserForDetail}
          onClose={() => setSelectedUserForDetail(null)}
          onOpenKycReview={(u) => {
            setSelectedUserForDetail(null);
            setSelectedUserForKyc(u);
          }}
          onOpenGatewayTransfer={(u) => {
            setSelectedUserForDetail(null);
            openGatewayTransfer(u);
          }}
        />
      )}

      {selectedUserForKyc && (
        <AdminKycReviewModal
          user={selectedUserForKyc}
          isOpen={!!selectedUserForKyc}
          onClose={() => setSelectedUserForKyc(null)}
        />
      )}

      {isGatewayTransferOpen && (
        <AdminGatewayTransferModal
          isOpen={isGatewayTransferOpen}
          onClose={() => {
            setIsGatewayTransferOpen(false);
            setTransferTargetUser(null);
          }}
          preselectedUser={transferTargetUser}
        />
      )}

      {inspectingFreelancer && (
        <KycDossierModal
          freelancer={inspectingFreelancer}
          isOpen={!!inspectingFreelancer}
          onClose={() => setInspectingFreelancer(null)}
        />
      )}

      {isLedgerExportOpen && (
        <LedgerExportModal
          isOpen={isLedgerExportOpen}
          onClose={() => setIsLedgerExportOpen(false)}
        />
      )}
    </div>
  );
};