import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AdminDepartment, AdminPermission, AdminTier, User } from '../types';
import {
  ShieldCheck,
  Crown,
  UserPlus,
  Megaphone,
  Code2,
  Landmark,
  UsersRound,
  UserCog,
  GitBranch,
  Lock,
  Unlock,
  Trash2,
  Check,
  X,
  KeyRound,
  Mail,
  Phone,
  Edit3,
  Copy,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface DepartmentMeta {
  key: AdminDepartment;
  label: string;
  shortLabel: string;
  defaultTier: AdminTier;
  defaultTitle: string;
  defaultPermissions: AdminPermission[];
  accentBorder: string;
  accentBg: string;
  accentText: string;
  icon: React.FC<{ className?: string }>;
}

const DEPARTMENT_CONFIGS: DepartmentMeta[] = [
  {
    key: 'administration',
    label: 'Head of Admin',
    shortLabel: 'Head of Admin',
    defaultTier: 'head_of_admin',
    defaultTitle: 'Head of Administration',
    defaultPermissions: ['manage_users', 'kyc_review', 'payment_vault', 'disputes', 'google_drive', 'manage_admins'],
    accentBorder: 'border-indigo-300',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    icon: ShieldCheck
  },
  {
    key: 'marketing',
    label: 'Marketing',
    shortLabel: 'Marketing',
    defaultTier: 'department_admin',
    defaultTitle: 'Marketing Admin',
    defaultPermissions: ['manage_users', 'google_drive'],
    accentBorder: 'border-amber-300',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    icon: Megaphone
  },
  {
    key: 'software_developer',
    label: 'Software Developer',
    shortLabel: 'Software Dev',
    defaultTier: 'department_admin',
    defaultTitle: 'Software Developer Admin',
    defaultPermissions: ['manage_users', 'google_drive', 'disputes'],
    accentBorder: 'border-sky-300',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-800',
    icon: Code2
  },
  {
    key: 'finance',
    label: 'Finance',
    shortLabel: 'Finance',
    defaultTier: 'department_admin',
    defaultTitle: 'Finance & Payouts Admin',
    defaultPermissions: ['payment_vault', 'kyc_review', 'google_drive'],
    accentBorder: 'border-emerald-300',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-800',
    icon: Landmark
  },
  {
    key: 'teams',
    label: 'Teams',
    shortLabel: 'Teams',
    defaultTier: 'department_admin',
    defaultTitle: 'Teams Operations Admin',
    defaultPermissions: ['manage_users', 'kyc_review', 'disputes'],
    accentBorder: 'border-violet-300',
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-800',
    icon: UsersRound
  },
  {
    key: 'sub_admin',
    label: 'Sub-Admin',
    shortLabel: 'Sub-Admin',
    defaultTier: 'sub_admin',
    defaultTitle: 'Sub-Admin Officer',
    defaultPermissions: ['manage_users', 'kyc_review'],
    accentBorder: 'border-slate-300',
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-700',
    icon: UserCog
  }
];

const LEVEL3_BRANCHES: DepartmentMeta[] = DEPARTMENT_CONFIGS.filter(
  (d) => d.key !== 'administration'
);

const ALL_PERMISSIONS: Array<{ id: AdminPermission; label: string }> = [
  { id: 'manage_users', label: 'Manage Users & IDs' },
  { id: 'kyc_review', label: 'KYC & Compliance' },
  { id: 'payment_vault', label: 'Finance & Vault' },
  { id: 'disputes', label: 'Dispute Resolution' },
  { id: 'google_drive', label: 'Google Drive Docs' },
  { id: 'manage_admins', label: 'Manage Admin Tree' }
];

export const getDepartmentLabel = (dept?: AdminDepartment, tier?: AdminTier): string => {
  if (tier === 'super_admin' || dept === 'executive') return 'Super Admin';
  if (tier === 'head_of_admin' || dept === 'administration') return 'Head of Admin';
  const match = DEPARTMENT_CONFIGS.find((d) => d.key === dept);
  return match ? match.label : 'Admin Officer';
};

export const AdminHierarchySection: React.FC = () => {
  const {
    currentUser,
    registeredUsers,
    adminCreateTeamMember,
    adminUpdateTeamMember,
    adminToggleUserBlock,
    adminDeleteUserAccount,
    showToast
  } = useApp();

  const adminUsers = useMemo(
    () => registeredUsers.filter((u) => u.role === 'admin'),
    [registeredUsers]
  );

  const superAdmin = useMemo(
    () =>
      adminUsers.find((u) => u.id === 'admin-1' || u.adminTier === 'super_admin') ||
      adminUsers[0],
    [adminUsers]
  );

  const headOfAdmins = useMemo(
    () =>
      adminUsers.filter(
        (u) =>
          u.id !== superAdmin?.id &&
          (u.adminTier === 'head_of_admin' || u.adminDepartment === 'administration')
      ),
    [adminUsers, superAdmin]
  );

  const branchAdmins = useMemo(
    () =>
      adminUsers.filter(
        (u) =>
          u.id !== superAdmin?.id &&
          u.adminTier !== 'head_of_admin' &&
          u.adminDepartment !== 'administration'
      ),
    [adminUsers, superAdmin]
  );

  // Add Admin Form State
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<AdminDepartment>('administration');
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formTitle, setFormTitle] = useState('Head of Administration');
  const [formReportsTo, setFormReportsTo] = useState<string>('admin-1');
  const [formPermissions, setFormPermissions] = useState<AdminPermission[]>([
    'manage_users',
    'kyc_review',
    'payment_vault',
    'disputes',
    'google_drive',
    'manage_admins'
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  // Selected Node Inspector & Editor State
  const [selectedAdminId, setSelectedAdminId] = useState<string>(superAdmin?.id || 'admin-1');
  const [isEditingNode, setIsEditingNode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editDepartment, setEditDepartment] = useState<AdminDepartment>('sub_admin');
  const [editTier, setEditTier] = useState<AdminTier>('sub_admin');
  const [editReportsTo, setEditReportsTo] = useState<string>('admin-1');
  const [editPermissions, setEditPermissions] = useState<AdminPermission[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedAdmin = useMemo(
    () => adminUsers.find((u) => u.id === selectedAdminId) || superAdmin,
    [adminUsers, selectedAdminId, superAdmin]
  );

  const openCreateWithDepartment = (deptKey: AdminDepartment) => {
    const cfg = DEPARTMENT_CONFIGS.find((d) => d.key === deptKey) || DEPARTMENT_CONFIGS[0];
    setSelectedPreset(cfg.key);
    setFormTitle(cfg.defaultTitle);
    setFormPermissions([...cfg.defaultPermissions]);
    // Connect Head of Admin directly to Super Admin; connect department/sub-admins to Head of Admin if one exists, otherwise Super Admin
    if (cfg.key === 'administration') {
      setFormReportsTo(superAdmin?.id || 'admin-1');
    } else {
      setFormReportsTo(headOfAdmins[0]?.id || superAdmin?.id || 'admin-1');
    }
    setFormError(null);
    setShowCreateForm(true);
  };

  const toggleFormPermission = (perm: AdminPermission) => {
    setFormPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreateAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cfg =
      DEPARTMENT_CONFIGS.find((d) => d.key === selectedPreset) || DEPARTMENT_CONFIGS[0];
    const res = adminCreateTeamMember({
      name: formName,
      email: formEmail,
      phone: formPhone,
      password: formPassword,
      title: formTitle,
      adminTier: cfg.defaultTier,
      adminDepartment: cfg.key,
      reportsToAdminId: formReportsTo || superAdmin?.id || 'admin-1',
      adminPermissions: formPermissions
    });

    if (!res.success) {
      setFormError(res.message || 'Could not create Admin ID.');
      return;
    }

    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormPassword('');
    setShowCreateForm(false);
    if (res.user) {
      setSelectedAdminId(res.user.id);
      setIsEditingNode(false);
    }
  };

  const startEditingNode = (admin: User) => {
    setSelectedAdminId(admin.id);
    setEditName(admin.name);
    setEditTitle(admin.title || '');
    setEditEmail(admin.email);
    setEditPhone(admin.phone || '');
    setEditPassword(admin.password || '');
    setEditDepartment(admin.adminDepartment || (admin.id === 'admin-1' ? 'executive' : 'sub_admin'));
    setEditTier(admin.adminTier || (admin.id === 'admin-1' ? 'super_admin' : 'sub_admin'));
    setEditReportsTo(admin.reportsToAdminId || superAdmin?.id || 'admin-1');
    setEditPermissions(admin.adminPermissions || ['manage_users', 'kyc_review']);
    setIsEditingNode(true);
  };

  const handleSaveNodeEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmin) return;
    const res = adminUpdateTeamMember(selectedAdmin.id, {
      name: editName.trim(),
      title: editTitle.trim(),
      email: editEmail.trim(),
      phone: editPhone.trim(),
      password: editPassword.trim() || selectedAdmin.password,
      adminDepartment: selectedAdmin.id === 'admin-1' ? 'executive' : editDepartment,
      adminTier:
        selectedAdmin.id === 'admin-1'
          ? 'super_admin'
          : editDepartment === 'administration'
          ? 'head_of_admin'
          : editDepartment === 'sub_admin'
          ? 'sub_admin'
          : 'department_admin',
      reportsToAdminId: selectedAdmin.id === 'admin-1' ? undefined : editReportsTo,
      adminPermissions: editPermissions
    });
    if (res.success) {
      setIsEditingNode(false);
    }
  };

  const handleCopyCredentials = (admin: User) => {
    const text = `ID: ${admin.id} | Email: ${admin.email}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(admin.id);
    showToast('Copied Admin ID', text, 'info');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const getParentName = (parentId?: string) => {
    if (!parentId) return 'Root Authority';
    const found = adminUsers.find((u) => u.id === parentId);
    return found ? found.name : 'SCALIA Super Admin';
  };

  const getDirectReportsCount = (adminId: string) =>
    adminUsers.filter((u) => u.reportsToAdminId === adminId).length;

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Admin Team &amp; Super Admin Hierarchy Tree
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create Head of Admin, Marketing, Software Developer, Finance, Teams, and Sub-Admin IDs connected directly in a tree under Super Admin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (showCreateForm) {
                setShowCreateForm(false);
              } else {
                openCreateWithDepartment(headOfAdmins.length === 0 ? 'administration' : 'marketing');
              }
            }}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{showCreateForm ? 'Close Add Admin Form' : 'Add Admin ID'}</span>
          </button>
        </div>
      </div>

      {/* Inline Add Admin Provisioning Form */}
      {showCreateForm && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Create New Admin Account &amp; Connect to Tree
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="p-1 text-slate-400 hover:text-slate-700 rounded"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateAdminSubmit} className="p-5 space-y-5 text-xs">
            {/* Step 1: Pick Admin Role / Department */}
            <div>
              <label className="block font-semibold text-slate-700 mb-2">
                1. Select Admin Department / Tier
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {DEPARTMENT_CONFIGS.map((cfg) => {
                  const Icon = cfg.icon;
                  const active = selectedPreset === cfg.key;
                  return (
                    <button
                      key={cfg.key}
                      type="button"
                      onClick={() => openCreateWithDepartment(cfg.key)}
                      className={`p-2.5 rounded-md border text-left transition-colors ${
                        active
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 mb-1.5 ${
                          active ? 'text-indigo-600' : 'text-slate-500'
                        }`}
                      />
                      <div className="font-bold text-[11px] leading-tight">{cfg.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {cfg.key === 'administration'
                          ? 'Tier 2 · Head'
                          : cfg.key === 'sub_admin'
                          ? 'Tier 3 · Support'
                          : 'Tier 3 · Dept'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {formError && (
              <div className="p-2.5 rounded-md border border-rose-300 text-rose-700 flex items-center gap-2 text-[11px]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Step 2: Admin Identity & Credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Rohan Sharma"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Admin Login Email *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="e.g. marketing@scalia.in"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Login Password *</label>
                <input
                  type="text"
                  required
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="Set secure password"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs font-mono focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Designation / Title</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Head of Administration"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tree Parent (Reports To) *
                </label>
                <select
                  value={formReportsTo}
                  onChange={(e) => setFormReportsTo(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                >
                  {adminUsers.map((adm) => (
                    <option key={adm.id} value={adm.id}>
                      {adm.name} ({getDepartmentLabel(adm.adminDepartment, adm.adminTier)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 3: Access Permissions */}
            <div>
              <label className="block font-semibold text-slate-700 mb-2">
                Console Permissions
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_PERMISSIONS.map((perm) => {
                  const checked = formPermissions.includes(perm.id);
                  return (
                    <button
                      key={perm.id}
                      type="button"
                      onClick={() => toggleFormPermission(perm.id)}
                      className={`px-3 py-1.5 rounded-md border text-[11px] font-semibold transition-colors inline-flex items-center gap-1.5 ${
                        checked
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                      <span>{perm.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
              >
                Create Admin &amp; Attach to Tree
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VISUAL ORGANIZATION TREE: SUPER ADMIN -> HEAD OF ADMIN -> DEPARTMENTS */}
      {/* ===================================================================== */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs overflow-x-auto">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-slate-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              SCALIA Command Hierarchy Tree
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
            Total Active Admin IDs: {adminUsers.filter((u) => !u.isBlocked).length} / {adminUsers.length}
          </span>
        </div>

        <div className="min-w-[820px] flex flex-col items-center">
          {/* LEVEL 1: SUPER ADMIN (ROOT) */}
          {superAdmin && (
            <button
              type="button"
              onClick={() => {
                setSelectedAdminId(superAdmin.id);
                setIsEditingNode(false);
              }}
              className={`w-80 text-left p-4 rounded-lg border-2 transition-all bg-slate-900 text-white ${
                selectedAdmin?.id === superAdmin.id
                  ? 'border-indigo-400 ring-2 ring-indigo-200'
                  : 'border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Tier 1 · Super Admin</span>
                </span>
                <span className="text-[10px] font-mono text-slate-300">
                  {superAdmin.id}
                </span>
              </div>
              <div className="mt-2 font-bold text-sm text-white">{superAdmin.name}</div>
              <div className="text-[11px] text-slate-300 truncate">{superAdmin.email}</div>
              <div className="mt-2.5 pt-2 border-t border-slate-700/80 flex items-center justify-between text-[10px] text-slate-300">
                <span>Master Authority</span>
                <span className="font-mono tabular-nums">
                  {adminUsers.length - 1} Connected Admins
                </span>
              </div>
            </button>
          )}

          {/* Trunk Line: Super Admin -> Head of Admin */}
          <div className="w-0.5 h-8 bg-slate-300" />

          {/* LEVEL 2: HEAD OF ADMIN TIER */}
          <div className="w-full flex flex-col items-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-2">
              Tier 2 · Head of Admin
            </div>

            {headOfAdmins.length === 0 ? (
              <button
                type="button"
                onClick={() => openCreateWithDepartment('administration')}
                className="w-72 p-4 rounded-lg border-2 border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 text-center transition-colors"
              >
                <div className="w-8 h-8 rounded-md bg-white border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto mb-2">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-indigo-900">
                  Assign Head of Admin
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Connects directly to Super Admin &amp; leads all departments
                </p>
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-4">
                {headOfAdmins.map((head) => (
                  <button
                    key={head.id}
                    type="button"
                    onClick={() => {
                      setSelectedAdminId(head.id);
                      setIsEditingNode(false);
                    }}
                    className={`w-72 text-left p-3.5 rounded-lg border-2 transition-all bg-white ${
                      selectedAdmin?.id === head.id
                        ? 'border-indigo-600 ring-2 ring-indigo-100'
                        : 'border-indigo-200 hover:border-indigo-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Head of Admin</span>
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          head.isBlocked ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {head.isBlocked ? 'Suspended' : 'Active'}
                      </span>
                    </div>
                    <div className="mt-1.5 font-bold text-xs text-slate-900">{head.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{head.email}</div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                      <span>Reports to: {getParentName(head.reportsToAdminId)}</span>
                      <span className="font-mono tabular-nums">
                        {getDirectReportsCount(head.id)} direct
                      </span>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => openCreateWithDepartment('administration')}
                  className="px-3 py-2 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md inline-flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Head</span>
                </button>
              </div>
            )}
          </div>

          {/* Trunk Line + Horizontal Branch Rail down to Tier 3 Departments */}
          <div className="w-0.5 h-8 bg-slate-300" />
          <div className="w-[82%] h-0.5 bg-slate-300" />

          {/* LEVEL 3: 5 DEPARTMENT & SUB-ADMIN BRANCHES */}
          <div className="w-full grid grid-cols-5 gap-3">
            {LEVEL3_BRANCHES.map((branch) => {
              const Icon = branch.icon;
              const members = branchAdmins.filter(
                (u) => (u.adminDepartment || 'sub_admin') === branch.key
              );

              return (
                <div key={branch.key} className="flex flex-col items-center">
                  {/* Vertical drop connector */}
                  <div className="w-0.5 h-6 bg-slate-300" />

                  {/* Branch Header Card */}
                  <div
                    className={`w-full rounded-lg border ${branch.accentBorder} bg-white overflow-hidden`}
                  >
                    <div
                      className={`px-3 py-2 ${branch.accentBg} border-b ${branch.accentBorder} flex items-center justify-between gap-1`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${branch.accentText}`} />
                        <span
                          className={`text-[11px] font-bold truncate ${branch.accentText}`}
                        >
                          {branch.shortLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCreateWithDepartment(branch.key)}
                        className="p-1 rounded bg-white/80 hover:bg-white text-slate-700 border border-slate-200 transition-colors"
                        title={`Add ${branch.label} Admin`}
                      >
                        <UserPlus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Branch Members */}
                    <div className="p-2 space-y-2">
                      {members.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => openCreateWithDepartment(branch.key)}
                          className="w-full py-4 px-2 rounded border border-dashed border-slate-200 hover:border-slate-300 text-center text-[11px] text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          + Add {branch.shortLabel}
                        </button>
                      ) : (
                        members.map((member) => {
                          const isSelected = selectedAdmin?.id === member.id;
                          return (
                            <button
                              key={member.id}
                              type="button"
                              onClick={() => {
                                setSelectedAdminId(member.id);
                                setIsEditingNode(false);
                              }}
                              className={`w-full text-left p-2.5 rounded-md border transition-colors ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-50/60'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {member.name}
                                </span>
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    member.isBlocked ? 'bg-rose-500' : 'bg-emerald-500'
                                  }`}
                                />
                              </div>
                              <div className="text-[10px] text-slate-500 truncate mt-0.5">
                                {member.email}
                              </div>
                              <div className="text-[9px] text-slate-400 mt-1 truncate">
                                ↑ {getParentName(member.reportsToAdminId)}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SELECTED NODE INSPECTOR & INLINE EDITOR                               */}
      {/* ===================================================================== */}
      {selectedAdmin && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                {selectedAdmin.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{selectedAdmin.name}</h3>
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-900 text-white">
                    {getDepartmentLabel(selectedAdmin.adminDepartment, selectedAdmin.adminTier)}
                  </span>
                  {selectedAdmin.isBlocked && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-rose-100 text-rose-700">
                      Suspended
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {selectedAdmin.id} · {selectedAdmin.email}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyCredentials(selectedAdmin)}
                className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md inline-flex items-center gap-1"
              >
                {copiedId === selectedAdmin.id ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy ID</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  isEditingNode ? setIsEditingNode(false) : startEditingNode(selectedAdmin)
                }
                className="px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-md inline-flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditingNode ? 'Cancel Edit' : 'Edit Node & Access'}</span>
              </button>

              {selectedAdmin.id !== 'admin-1' && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      adminToggleUserBlock(
                        selectedAdmin.id,
                        !selectedAdmin.isBlocked,
                        selectedAdmin.isBlocked
                          ? 'Re-activated by Super Admin'
                          : 'Suspended by Super Admin'
                      )
                    }
                    className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md border inline-flex items-center gap-1 ${
                      selectedAdmin.isBlocked
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                        : 'text-amber-800 bg-amber-50 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {selectedAdmin.isBlocked ? (
                      <Unlock className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    <span>{selectedAdmin.isBlocked ? 'Activate' : 'Suspend'}</span>
                  </button>

                  {confirmDeleteId === selectedAdmin.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          adminDeleteUserAccount(selectedAdmin.id);
                          setConfirmDeleteId(null);
                          setSelectedAdminId(superAdmin?.id || 'admin-1');
                        }}
                        className="px-2.5 py-1.5 text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-md"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-[11px] font-semibold text-slate-600 bg-white border border-slate-300 rounded-md"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedAdmin.id)}
                      className="px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-md inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete ID</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {!isEditingNode ? (
            <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Identity &amp; Contact
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedAdmin.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedAdmin.phone || 'Not set'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">
                    {selectedAdmin.password ? '•••••••• (Configured)' : 'Default configured'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Tree Reporting Chain
                </div>
                <div className="text-slate-700">
                  <span className="text-slate-500">Title:</span>{' '}
                  <strong className="text-slate-900">{selectedAdmin.title}</strong>
                </div>
                <div className="text-slate-700">
                  <span className="text-slate-500">Reports To:</span>{' '}
                  <strong className="text-slate-900">
                    {getParentName(selectedAdmin.reportsToAdminId)}
                  </strong>
                </div>
                <div className="text-slate-700">
                  <span className="text-slate-500">Direct Reports:</span>{' '}
                  <strong className="font-mono text-slate-900">
                    {getDirectReportsCount(selectedAdmin.id)}
                  </strong>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Active Permissions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedAdmin.adminPermissions || ['manage_users', 'kyc_review']).map((perm) => {
                    const label = ALL_PERMISSIONS.find((p) => p.id === perm)?.label || perm;
                    return (
                      <span
                        key={perm}
                        className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 rounded"
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveNodeEdits} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Reset Password
                  </label>
                  <input
                    type="text"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs font-mono"
                  />
                </div>

                {selectedAdmin.id !== 'admin-1' && (
                  <>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Department / Tier
                      </label>
                      <select
                        value={editDepartment}
                        onChange={(e) => setEditDepartment(e.target.value as AdminDepartment)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white"
                      >
                        {DEPARTMENT_CONFIGS.map((d) => (
                          <option key={d.key} value={d.key}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Reports To (Tree Parent)
                      </label>
                      <select
                        value={editReportsTo}
                        onChange={(e) => setEditReportsTo(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white"
                      >
                        {adminUsers
                          .filter((u) => u.id !== selectedAdmin.id)
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name} ({getDepartmentLabel(u.adminDepartment, u.adminTier)})
                            </option>
                          ))}
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-2">Permissions</label>
                <div className="flex flex-wrap gap-2">
                  {ALL_PERMISSIONS.map((perm) => {
                    const active = editPermissions.includes(perm.id);
                    return (
                      <button
                        key={perm.id}
                        type="button"
                        onClick={() =>
                          setEditPermissions((prev) =>
                            prev.includes(perm.id)
                              ? prev.filter((p) => p !== perm.id)
                              : [...prev, perm.id]
                          )
                        }
                        className={`px-3 py-1.5 rounded-md border text-[11px] font-semibold inline-flex items-center gap-1 ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-300'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{perm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditingNode(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* ALL ADMIN IDS DIRECTORY TABLE                                         */}
      {/* ===================================================================== */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            All Provisioned Admin IDs ({adminUsers.length})
          </h3>
          <span className="text-[11px] text-slate-500">
            Signed in as: <strong className="text-slate-900">{currentUser?.name}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="py-2.5 px-4">Admin Name &amp; ID</th>
                <th className="py-2.5 px-4">Department / Tier</th>
                <th className="py-2.5 px-4">Reports To</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adminUsers.map((adm) => (
                <tr key={adm.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-900">{adm.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {adm.email} · {adm.id}
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-100 text-slate-800 border border-slate-200">
                      {getDepartmentLabel(adm.adminDepartment, adm.adminTier)}
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5">{adm.title}</div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {getParentName(adm.reportsToAdminId)}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`text-[11px] font-semibold ${
                        adm.isBlocked ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {adm.isBlocked ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditingNode(adm)}
                        className="px-2.5 py-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded"
                      >
                        Manage
                      </button>
                      {adm.id !== 'admin-1' && (
                        confirmDeleteId === `row-${adm.id}` ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                adminDeleteUserAccount(adm.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-700 rounded"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-[11px] font-medium text-slate-600 bg-slate-100 rounded"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(`row-${adm.id}`)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                            title="Delete Admin ID"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
