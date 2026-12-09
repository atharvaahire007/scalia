import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { getFreelancerRatingSummary } from '../lib/ratings';
import {
  User as UserIcon,
  Briefcase,
  Building2,
  Landmark,
  ShieldCheck,
  Lock,
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Camera,
  Plus,
  X,
  Save,
  KeyRound,
  LogOut,
  FileText,
  Star,
  Smartphone,
  QrCode,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';

interface ProfileAccountViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
  initialSection?: string;
}

type AccountSection = 'personal' | 'entity' | 'bank' | 'kyc' | 'security';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
];

const maskAccountNumber = (acc?: string) => {
  if (!acc) return 'Not Linked';
  const clean = acc.replace(/\s+/g, '');
  if (clean.length <= 4) return clean;
  return `${'•'.repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
};

export const ProfileAccountView: React.FC<ProfileAccountViewProps> = ({ navigate, initialSection }) => {
  const {
    currentUser,
    freelancers,
    reviews,
    updateUserProfile,
    openBankVerificationModal,
    openAuthModal,
    logout,
    showToast
  } = useApp();

  const [activeSection, setActiveSection] = useState<AccountSection>(
    (['personal', 'entity', 'bank', 'kyc', 'security'].includes(initialSection || '')
      ? (initialSection as AccountSection)
      : 'personal')
  );

  // Personal & Contact fields
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [stateName, setStateName] = useState('Karnataka');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  // Freelancer fields
  const [hourlyRateINR, setHourlyRateINR] = useState<number>(1800);
  const [experienceLevel, setExperienceLevel] = useState('Expert');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');

  // Client corporate fields
  const [companyName, setCompanyName] = useState('');
  const [businessType, setBusinessType] = useState<'proprietorship' | 'partnership' | 'llp' | 'company'>('company');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('11-50 employees');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [financialYearTurnover, setFinancialYearTurnover] = useState('');

  // Bank & UPI fields
  const [accountHolderName, setAccountHolderName] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountType, setAccountType] = useState<'savings' | 'current'>('savings');
  const [upiId, setUpiId] = useState('');

  // KYC & Statutory fields
  const [panNumber, setPanNumber] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [cinNumber, setCinNumber] = useState('');

  // Security & Password fields
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync form state whenever currentUser changes
  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name || '');
    setTitle(currentUser.title || '');
    setEmail(currentUser.email || '');
    setPhone(currentUser.phone || '');
    setLocation(currentUser.location || currentUser.city || '');
    setStateName(currentUser.state || 'Karnataka');
    setBio(currentUser.bio || '');
    setAvatar(currentUser.avatar || AVATAR_PRESETS[0]);

    setHourlyRateINR(currentUser.hourlyRateINR || 1800);
    setExperienceLevel(currentUser.experienceLevel || 'Expert');
    setPortfolioUrl(currentUser.portfolioUrl || '');
    setSkills(currentUser.skills || []);

    setCompanyName(currentUser.companyName || '');
    setBusinessType(currentUser.businessType || 'company');
    setIndustry(currentUser.industry || 'Technology & SaaS');
    setCompanySize(currentUser.companySize || '11-50 employees');
    setCompanyWebsite(currentUser.companyWebsite || '');
    setBillingAddress(currentUser.billingAddress || '');
    setFinancialYearTurnover(currentUser.financialYearTurnover || '₹1 Cr - ₹5 Cr');

    setAccountHolderName(currentUser.accountHolderName || currentUser.name || '');
    setBankName(currentUser.bankName || '');
    setBankAccount(currentUser.bankAccount || '');
    setIfscCode(currentUser.ifscCode || '');
    setAccountType(currentUser.accountType || (currentUser.role === 'client' ? 'current' : 'savings'));
    setUpiId(currentUser.upiId || '');

    setPanNumber(currentUser.panNumber || '');
    setGstNumber(currentUser.gstNumber || '');
    setAadhaarNumber(currentUser.aadhaarNumber || '');
    setCinNumber(currentUser.cinNumber || '');
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20">
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 mx-auto">
            <UserIcon className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-slate-900">Sign In to Access Your Account Console</h1>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              Sign in to manage your SCALIA profile, KYC, bank mandates, and account settings.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('freelancer', 'login')}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
            >
              Sign In to SCALIA
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isFreelancer = currentUser.role === 'freelancer';
  const isClient = currentUser.role === 'client';
  const workspaceRoute =
    currentUser.role === 'admin'
      ? 'admin'
      : isClient
      ? 'dashboard-client'
      : 'dashboard-freelancer';

  const matchedFreelancer = isFreelancer
    ? freelancers.find(f => f.userId === currentUser.id)
    : undefined;
  const ratingSummary = matchedFreelancer
    ? getFreelancerRatingSummary(matchedFreelancer, reviews)
    : null;

  const handleCopyAccountId = () => {
    navigator.clipboard?.writeText(currentUser.id.toUpperCase());
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      showToast('File Too Large', 'Please choose an image smaller than 3 MB.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
        updateUserProfile({ avatar: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Required Fields Missing', 'Full name and email address are required.', 'warning');
      return;
    }
    updateUserProfile({
      name: name.trim(),
      title: title.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      city: location.split(',')[0]?.trim() || location.trim(),
      state: stateName,
      bio: bio.trim(),
      avatar
    });
  };

  const handleSaveEntity = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFreelancer) {
      updateUserProfile({
        hourlyRateINR: Number(hourlyRateINR) || 1500,
        experienceLevel,
        portfolioUrl: portfolioUrl.trim(),
        skills
      });
    } else {
      updateUserProfile({
        companyName: companyName.trim(),
        businessType,
        industry: industry.trim(),
        companySize,
        companyWebsite: companyWebsite.trim(),
        billingAddress: billingAddress.trim(),
        financialYearTurnover: financialYearTurnover.trim()
      });
    }
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      accountHolderName: accountHolderName.trim(),
      bankName: bankName.trim(),
      bankAccount: bankAccount.trim(),
      ifscCode: ifscCode.trim().toUpperCase(),
      accountType,
      upiId: upiId.trim()
    });
  };

  const handleSaveKyc = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      panNumber: panNumber.trim().toUpperCase(),
      gstNumber: gstNumber.trim().toUpperCase(),
      aadhaarNumber: aadhaarNumber.trim(),
      cinNumber: cinNumber.trim().toUpperCase()
    });
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Password Too Short', 'Use at least 6 characters for your account password.', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords Do Not Match', 'Please enter the same password in both fields.', 'warning');
      return;
    }
    updateUserProfile({ password: newPassword });
    setNewPassword('');
    setConfirmPassword('');
    showToast('Password Updated', 'Your login password has been saved securely.', 'success');
  };

  const handleAddSkill = () => {
    const clean = newSkill.trim();
    if (!clean) return;
    if (!skills.includes(clean)) {
      setSkills(prev => [...prev, clean]);
    }
    setNewSkill('');
  };

  const navItems: { id: AccountSection; label: string; sub: string; icon: React.ReactNode }[] = [
    {
      id: 'personal',
      label: 'Personal & Contact',
      sub: 'Name, email, mobile & address',
      icon: <UserIcon className="w-4 h-4" />
    },
    {
      id: 'entity',
      label: isFreelancer ? 'Professional Profile' : 'Corporate Entity',
      sub: isFreelancer ? 'Skills, hourly rate & portfolio' : 'Company, GST billing & size',
      icon: isFreelancer ? <Briefcase className="w-4 h-4" /> : <Building2 className="w-4 h-4" />
    },
    {
      id: 'bank',
      label: 'Bank & UPI Mandates',
      sub: 'Primary settlement & ₹1 status',
      icon: <Landmark className="w-4 h-4" />
    },
    {
      id: 'kyc',
      label: 'KYC, PAN & Tax',
      sub: 'PAN, Aadhaar, GSTIN & 194-O TDS',
      icon: <ShieldCheck className="w-4 h-4" />
    },
    {
      id: 'security',
      label: 'Security & Password',
      sub: 'Password & account access',
      icon: <Lock className="w-4 h-4" />
    }
  ];

  const kycBadgeText =
    currentUser.kycStatus === 'verified'
      ? 'KYC Verified'
      : currentUser.kycStatus === 'failed' || currentUser.kycStatus === 'rejected'
      ? 'KYC Action Needed'
      : 'KYC Pending';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Breadcrumb + Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(workspaceRoute)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {isClient ? 'Client Workspace' : isFreelancer ? 'Freelancer Workspace' : 'Admin Panel'}</span>
        </button>

        <div className="text-[11px] font-mono text-slate-500">
          SCALIA Account Console · Demat-Grade Profile Registry
        </div>
      </div>

      {/* Institutional Demat Account Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Holder Identity */}
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative shrink-0">
              <img
                src={avatar || currentUser.avatar}
                alt={currentUser.name}
                className="w-16 h-16 rounded-lg object-cover border border-slate-200"
              />
              <button
                type="button"
                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-xs transition-colors"
                title="Change profile photo"
              >
                <Camera className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                  {currentUser.name}
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded border border-slate-200 bg-slate-50 text-slate-700">
                  {isClient ? 'Corporate Client' : isFreelancer ? 'Freelancer Individual' : 'Platform Admin'}
                </span>
              </div>
              <p className="text-xs text-slate-600 truncate">
                {isClient && currentUser.companyName ? `${currentUser.companyName} · ` : ''}
                {currentUser.title} · {currentUser.email}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                <span className="inline-flex items-center gap-1 font-mono">
                  Account ID: <strong className="text-slate-800">{currentUser.id.toUpperCase()}</strong>
                  <button
                    type="button"
                    onClick={handleCopyAccountId}
                    className="p-0.5 text-slate-400 hover:text-slate-700"
                    title="Copy Account ID"
                  >
                    {copiedId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </span>
                <span className="text-slate-300">|</span>
                <span>Member Since: <strong className="text-slate-700">{currentUser.memberSince}</strong></span>
                {ratingSummary && (
                  <>
                    <span className="text-slate-300">|</span>
                    <span className="inline-flex items-center gap-1 text-slate-800 font-semibold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {ratingSummary.rating.toFixed(1)} ({ratingSummary.reviewCount} reviews)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Demat Account Status Matrix */}
          <div className="grid grid-cols-2 gap-3 shrink-0 text-xs">
            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-md">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block">
                KYC Compliance
              </span>
              <span className={`font-bold mt-0.5 flex items-center gap-1 ${
                currentUser.kycStatus === 'verified' ? 'text-emerald-700' : 'text-amber-700'
              }`}>
                {currentUser.kycStatus === 'verified' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
                {kycBadgeText}
              </span>
            </div>

            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-md">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block">
                Bank / UPI (₹1)
              </span>
              <span className={`font-bold mt-0.5 flex items-center gap-1 ${
                currentUser.bankVerified ? 'text-emerald-700' : 'text-slate-800'
              }`}>
                {currentUser.bankVerified ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pending ₹1</span>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Optional Avatar Upload & Preset Strip */}
        {showAvatarPicker && (
          <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-700 mr-1">Choose Photo:</span>
              {AVATAR_PRESETS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setAvatar(url);
                    updateUserProfile({ avatar: url });
                  }}
                  className={`w-9 h-9 rounded-md overflow-hidden border-2 transition-all ${
                    avatar === url ? 'border-indigo-600' : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md"
              >
                Upload Custom Photo
              </button>
              <button
                type="button"
                onClick={() => setShowAvatarPicker(false)}
                className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Console Grid: Left Demat Rail + Right Section Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Rail */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Account Management
            </span>
          </div>
          <nav className="divide-y divide-slate-100">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full px-4 py-3 text-left flex items-start gap-3 transition-colors border-l-2 ${
                    isActive
                      ? 'border-indigo-600 bg-slate-50 text-slate-900'
                      : 'border-transparent hover:bg-slate-50/70 text-slate-600'
                  }`}
                >
                  <span className={`mt-0.5 shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <span className={`text-xs font-bold block ${isActive ? 'text-slate-900' : 'text-slate-700'}`}>
                      {item.label}
                    </span>
                    <span className="text-[11px] text-slate-500 block truncate">{item.sub}</span>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Quick Account Actions */}
          <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
            {currentUser.kycStatus === 'verified' && !currentUser.bankVerified && (
              <button
                type="button"
                onClick={openBankVerificationModal}
                className="w-full py-2 px-3 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Verify Bank / UPI (₹1)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('home');
              }}
              className="w-full py-2 px-3 rounded-md bg-white border border-slate-300 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Right Content Area */}
        <section className="lg:col-span-9 space-y-6">
          {/* SECTION 1: PERSONAL & CONTACT */}
          {activeSection === 'personal' && (
            <form onSubmit={handleSavePersonal} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Personal &amp; Contact Particulars</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Your legal holder details, registered contact email, verified mobile number, and jurisdiction.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-500 border border-slate-200 px-2 py-0.5 rounded bg-slate-50">
                  Holder Record
                </span>
              </div>

              <div className="p-6 space-y-5 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Full Legal / Display Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      {isClient ? 'Designation / Role Title' : 'Professional Headline'}
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={isClient ? 'e.g. Co-Founder & Operations Head' : 'e.g. Senior Full-Stack Engineer'}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Registered Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Mobile Number (OTP 2FA)</span>
                      {currentUser.phoneVerified && (
                        <span className="text-[10px] font-semibold text-emerald-700 inline-flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> OTP Verified
                        </span>
                      )}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      City / Primary Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Bengaluru, Karnataka"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      State (GST / Tax Jurisdiction)
                    </label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    {isClient ? 'Company / Account Bio' : 'Public Professional Summary'}
                  </label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Describe your experience, domain expertise, or organization background..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Updates sync immediately across your live SCALIA account &amp; directory profile.
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Personal Details</span>
                </button>
              </div>
            </form>
          )}

          {/* SECTION 2: PROFESSIONAL (FREELANCER) OR CORPORATE ENTITY (CLIENT) */}
          {activeSection === 'entity' && (
            <form onSubmit={handleSaveEntity} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {isFreelancer ? 'Professional Profile, Rates & Skills' : 'Corporate Entity & Billing Details'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isFreelancer
                      ? 'Configure your hourly billing rate, experience tier, portfolio link, and verified technical skills.'
                      : 'Manage your organization details, legal structure, GST billing address, and business size.'}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-500 border border-slate-200 px-2 py-0.5 rounded bg-slate-50">
                  {isFreelancer ? 'Talent Segment' : 'Enterprise Segment'}
                </span>
              </div>

              <div className="p-6 space-y-5 text-xs">
                {isFreelancer ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Standard Hourly Rate (INR)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-slate-500 font-mono">₹</span>
                          <input
                            type="number"
                            min={200}
                            step={50}
                            value={hourlyRateINR}
                            onChange={(e) => setHourlyRateINR(Number(e.target.value))}
                            className="w-full pl-7 pr-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-mono bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Experience Tier
                        </label>
                        <select
                          value={experienceLevel}
                          onChange={(e) => setExperienceLevel(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        >
                          <option value="Entry">Entry (0–2 Years)</option>
                          <option value="Intermediate">Intermediate (2–5 Years)</option>
                          <option value="Expert">Expert (5+ Years)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Portfolio / GitHub URL
                        </label>
                        <input
                          type="url"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                          placeholder="https://github.com/username"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                      </div>
                    </div>

                    {/* Skills Tag Manager */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-100">
                      <label className="block font-semibold text-slate-700">
                        Verified Technical &amp; Domain Skills ({skills.length})
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSkill();
                            }
                          }}
                          placeholder="Add a skill (e.g. React, GST Filing, Figma, Node.js)"
                          className="flex-1 px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddSkill}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Skill</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-800 rounded-md text-xs font-medium"
                          >
                            <span>{skill}</span>
                            <button
                              type="button"
                              onClick={() => setSkills(prev => prev.filter(s => s !== skill))}
                              className="text-slate-400 hover:text-rose-600"
                              title="Remove skill"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                        {skills.length === 0 && (
                          <span className="text-slate-400">No skills added yet. Add skills so clients can discover your profile.</span>
                        )}
                      </div>
                    </div>

                    {/* Rating Summary Banner */}
                    {ratingSummary && (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-md flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-4 h-4 ${
                                  s <= Math.round(ratingSummary.rating)
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {ratingSummary.rating.toFixed(1)} / 5.0 Client Rating
                            </span>
                            <span className="text-[11px] text-slate-500">
                              Based on {ratingSummary.reviewCount} verified SCALIA contract reviews
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('freelancer-profile', { username: currentUser.id })}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md inline-flex items-center gap-1"
                        >
                          <span>View Public Profile</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Legal Company / Organization Name
                        </label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Enter your legal company name"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Business Entity Structure
                        </label>
                        <select
                          value={businessType}
                          onChange={(e) => setBusinessType(e.target.value as any)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        >
                          <option value="proprietorship">Sole Proprietorship</option>
                          <option value="partnership">Partnership Firm</option>
                          <option value="llp">Limited Liability Partnership (LLP)</option>
                          <option value="company">Private / Public Limited Company</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Industry Sector
                        </label>
                        <input
                          type="text"
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          placeholder="e.g. FinTech, E-Commerce, SaaS, Logistics"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Company Size
                        </label>
                        <select
                          value={companySize}
                          onChange={(e) => setCompanySize(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        >
                          <option value="1-10 employees">1–10 employees</option>
                          <option value="11-50 employees">11–50 employees</option>
                          <option value="51-200 employees">51–200 employees</option>
                          <option value="200+ employees">200+ employees</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Corporate Website
                        </label>
                        <input
                          type="url"
                          value={companyWebsite}
                          onChange={(e) => setCompanyWebsite(e.target.value)}
                          placeholder="https://yourcompany.in"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Annual FY Turnover Band
                        </label>
                        <input
                          type="text"
                          value={financialYearTurnover}
                          onChange={(e) => setFinancialYearTurnover(e.target.value)}
                          placeholder="e.g. ₹1 Cr - ₹5 Cr"
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">
                        Registered GST Billing Address
                      </label>
                      <textarea
                        rows={3}
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                        placeholder="Full registered office address as per GST certificate"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isFreelancer ? 'Save Professional Profile' : 'Save Corporate Entity'}</span>
                </button>
              </div>
            </form>
          )}

          {/* SECTION 3: BANK ACCOUNTS & UPI MANDATES */}
          {activeSection === 'bank' && (
            <div className="space-y-5">
              {/* Linked Primary Bank Summary Card (Demat style) */}
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Primary Linked Bank &amp; UPI Mandate</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Used for {isClient ? 'Project Vault deposits, refunds & corporate reconciliation' : 'instant IMPS/NEFT & UPI milestone payouts'}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openBankVerificationModal}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors inline-flex items-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{currentUser.bankVerified ? 'Re-Verify via ₹1 UPI / Bank' : 'Verify via ₹1 UPI / Bank'}</span>
                  </button>
                </div>

                <div className="p-6">
                  <div className="overflow-x-auto border border-slate-200 rounded-md">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase">
                        <tr>
                          <th className="py-2.5 px-4">Bank / Channel</th>
                          <th className="py-2.5 px-4">Account / VPA</th>
                          <th className="py-2.5 px-4">IFSC / Type</th>
                          <th className="py-2.5 px-4">₹1 Verification</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        <tr>
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 block">
                              {currentUser.bankName || 'Not Linked Yet'}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              Holder: {currentUser.accountHolderName || currentUser.name}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono">
                            <span className="font-semibold text-slate-900 block">
                              {maskAccountNumber(currentUser.bankAccount)}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              UPI: {currentUser.upiId || 'Not configured'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono">
                            <span className="text-slate-900 block">{currentUser.ifscCode || '—'}</span>
                            <span className="text-[11px] text-slate-500 capitalize font-sans">
                              {currentUser.accountType || (isClient ? 'current' : 'savings')} Account
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {currentUser.bankVerified ? (
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Verified (₹1)</span>
                                </span>
                                {currentUser.bankVerificationUtr && (
                                  <span className="block font-mono text-[10px] text-slate-500">
                                    UTR: {currentUser.bankVerificationUtr}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pending ₹1 Check</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Direct Bank & UPI Details Form */}
              <form onSubmit={handleSaveBank} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900">Update Bank Account &amp; UPI Coordinates</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Save your account particulars below or complete instant ₹1 UPI / IMPS verification above.
                  </p>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Account Holder Name</label>
                    <input
                      type="text"
                      value={accountHolderName}
                      onChange={(e) => setAccountHolderName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Bank Name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. HDFC Bank, ICICI Bank, SBI"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Bank Account Number</label>
                    <input
                      type="text"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      placeholder="Enter bank account number"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">IFSC Code</label>
                    <input
                      type="text"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                      placeholder="e.g. HDFC0000240"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Account Type</label>
                    <select
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value as 'savings' | 'current')}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    >
                      <option value="savings">Savings Account</option>
                      <option value="current">Current Account</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">UPI VPA ID</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. name@okhdfcbank"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Bank &amp; UPI Details</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 4: KYC, PAN & TAX COMPLIANCE */}
          {activeSection === 'kyc' && (
            <div className="space-y-5">
              <form onSubmit={handleSaveKyc} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Statutory Tax Identifiers (PAN / GSTIN / Aadhaar)</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Required for Income Tax Section 194-O TDS (1%) filing, Form 16A certificates, and GST invoicing.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(workspaceRoute, { tab: 'kyc_documents' })}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md inline-flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Upload / Manage KYC Docs</span>
                  </button>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">PAN Card Number</label>
                    <input
                      type="text"
                      value={panNumber}
                      onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. ABCDE1234F"
                      maxLength={10}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      GSTIN {isFreelancer ? '(Optional if under threshold)' : '(For ITC Tax Invoices)'}
                    </label>
                    <input
                      type="text"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. 27AABCS1234F1Z5"
                      maxLength={15}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Aadhaar Reference (Masked)</label>
                    <input
                      type="text"
                      value={aadhaarNumber}
                      onChange={(e) => setAadhaarNumber(e.target.value)}
                      placeholder="XXXX XXXX 4321"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono"
                    />
                  </div>
                  {isClient && (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">Corporate Identification Number (CIN)</label>
                      <input
                        type="text"
                        value={cinNumber}
                        onChange={(e) => setCinNumber(e.target.value.toUpperCase())}
                        placeholder="e.g. U72900MH2022PTC123456"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white font-mono uppercase"
                      />
                    </div>
                  )}
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Section 194-O TDS (1%) is automatically credited against your registered PAN.
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Statutory Details</span>
                  </button>
                </div>
              </form>

              {/* Document Checklist Table */}
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    KYC Document Vault ({currentUser.kycDocuments?.length || 0} Records)
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 capitalize">
                    Overall Status: {currentUser.kycStatus}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  {(currentUser.kycDocuments || []).length === 0 ? (
                    <div className="p-6 text-center text-slate-500">
                      No KYC documents uploaded yet. Open the KYC Document Manager to submit PAN and Aadhaar.
                    </div>
                  ) : (
                    (currentUser.kycDocuments || []).map((doc) => (
                      <div key={doc.id} className="px-6 py-3 flex items-center justify-between gap-4">
                        <div>
                          <span className="font-semibold text-slate-900 block">{doc.name}</span>
                          <span className="text-[11px] text-slate-500 font-mono">
                            {doc.fileName || 'Awaiting document upload'}
                            {doc.uploadedAt ? ` · Uploaded ${doc.uploadedAt}` : ''}
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border capitalize ${
                          doc.status === 'verified'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : doc.status === 'pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}>
                          {doc.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: ACCOUNT SECURITY & PASSWORD */}
          {activeSection === 'security' && (
            <div className="space-y-5">
              {/* Password Update Card */}
              <form onSubmit={handleUpdatePassword} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-slate-700" />
                    <span>Change Account Password</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update your SCALIA account password below.
                  </p>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">New Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate('home');
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-md inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out Everywhere</span>
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors inline-flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Update Password</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
