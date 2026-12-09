import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  User, 
  Briefcase, 
  Building2, 
  ShieldCheck, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  CreditCard, 
  FileText, 
  Sparkles, 
  Check, 
  Camera, 
  Plus, 
  ExternalLink,
  Lock,
  Landmark,
  ArrowRight,
  ShieldAlert,
  AlertCircle
} from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  navigate?: (route: string, params?: Record<string, string>) => void;
}

// Curated avatar presets representing diverse professional talent
const AVATAR_PRESETS = [
  { id: 'av-1', label: 'Male Tech Lead', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80' },
  { id: 'av-2', label: 'Female Product Lead', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80' },
  { id: 'av-3', label: 'Female Mobile Specialist', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80' },
  { id: 'av-4', label: 'Male Cloud Architect', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80' },
  { id: 'av-5', label: 'Male Database Engineer', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80' },
  { id: 'av-6', label: 'Female Cyber Specialist', url: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=300&auto=format&fit=crop&q=80' }
];

const POPULAR_SKILLS = [
  'React', 'TypeScript', 'Node.js', 'Next.js', 'Flutter', 'Python', 
  'PostgreSQL', 'Tailwind CSS', 'AWS', 'Docker', 'GraphQL', 'Figma', 
  'System Architecture', 'Kubernetes', 'FastAPI', 'Redis'
];

const INDIAN_STATES = [
  'Karnataka', 'Maharashtra', 'Delhi NCR', 'Telangana', 'Tamil Nadu', 
  'Gujarat', 'West Bengal', 'Haryana', 'Uttar Pradesh', 'Kerala', 
  'Rajasthan', 'Punjab', 'Madhya Pradesh', 'Goa'
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose, navigate }) => {
  const { currentUser, updateUserProfile, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'general' | 'role_details' | 'financial' | 'avatar'>('general');
  const [isSaving, setIsSaving] = useState(false);

  // Form states initialized with currentUser data
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    state: '',
    bio: '',
    avatar: '',
    // Freelancer fields
    hourlyRateINR: 2500,
    experienceLevel: 'Intermediate',
    portfolioUrl: '',
    githubUrl: '',
    linkedinUrl: '',
    skills: [] as string[],
    newSkillInput: '',
    // Client fields
    companyName: '',
    companySize: '11-50 employees',
    industry: 'Logistics & Supply Chain',
    companyWebsite: '',
    cinNumber: '',
    billingAddress: '',
    // Statutory & Bank fields
    panNumber: '',
    gstNumber: '',
    bankName: '',
    bankAccount: '',
    ifscCode: '',
    accountHolderName: '',
    accountType: 'current' as 'savings' | 'current',
    upiId: ''
  });

  // Sync form state when currentUser changes or modal opens
  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        title: currentUser.title || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        location: currentUser.location || '',
        state: currentUser.state || 'Karnataka',
        bio: currentUser.bio || '',
        avatar: currentUser.avatar || '',
        hourlyRateINR: currentUser.hourlyRateINR || 2500,
        experienceLevel: currentUser.experienceLevel || 'Expert',
        portfolioUrl: currentUser.portfolioUrl || '',
        githubUrl: (currentUser as any).githubUrl || '',
        linkedinUrl: (currentUser as any).linkedinUrl || '',
        skills: currentUser.skills && currentUser.skills.length > 0 
          ? [...currentUser.skills] 
          : [],
        newSkillInput: '',
        companyName: currentUser.companyName || '',
        companySize: currentUser.companySize || '',
        industry: (currentUser as any).industry || '',
        companyWebsite: (currentUser as any).companyWebsite || '',
        cinNumber: currentUser.cinNumber || '',
        billingAddress: (currentUser as any).billingAddress || '',
        panNumber: currentUser.panNumber || '',
        gstNumber: currentUser.gstNumber || '',
        bankName: currentUser.bankName || '',
        bankAccount: currentUser.bankAccount || '',
        ifscCode: currentUser.ifscCode || '',
        accountHolderName: currentUser.accountHolderName || currentUser.name,
        accountType: currentUser.accountType || (currentUser.role === 'client' ? 'current' : 'savings'),
        upiId: currentUser.upiId || ''
      });
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = (skillToAdd: string) => {
    const trimmed = skillToAdd.trim();
    if (!trimmed) return;
    if (formData.skills.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
      showToast('Skill already added', `${trimmed} is already in your skills list.`, 'info');
      return;
    }
    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, trimmed],
      newSkillInput: ''
    }));
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Name Required', 'Please enter your full name.', 'warning');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      showToast('Valid Email Required', 'Please enter a valid email address.', 'warning');
      return;
    }

    setIsSaving(true);

    setTimeout(() => {
      updateUserProfile({
        name: formData.name.trim(),
        title: formData.title.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        state: formData.state,
        bio: formData.bio.trim(),
        avatar: formData.avatar.trim() || currentUser.avatar,
        // Freelancer updates
        hourlyRateINR: Number(formData.hourlyRateINR),
        experienceLevel: formData.experienceLevel,
        portfolioUrl: formData.portfolioUrl.trim(),
        skills: formData.skills,
        // Client updates
        companyName: formData.companyName.trim(),
        companySize: formData.companySize,
        cinNumber: formData.cinNumber.trim().toUpperCase(),
        // Bank and statutory
        panNumber: formData.panNumber.trim().toUpperCase(),
        gstNumber: formData.gstNumber.trim().toUpperCase(),
        bankName: formData.bankName.trim(),
        bankAccount: formData.bankAccount.trim(),
        ifscCode: formData.ifscCode.trim().toUpperCase(),
        accountHolderName: formData.accountHolderName.trim(),
        accountType: formData.accountType,
        upiId: formData.upiId.trim()
      });

      setIsSaving(false);
      onClose();
    }, 450);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl w-full max-w-3xl my-auto overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header with Live Profile Banner */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-6 relative shrink-0 overflow-hidden">
          <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/10 text-slate-300 hover:text-white hover:bg-white/20 transition-colors"
            title="Close modal (Esc)"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-8">
            <div className="flex items-center gap-3.5">
              <div className="relative group">
                <img
                  src={formData.avatar || currentUser.avatar}
                  alt={formData.name || currentUser.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-indigo-400/80 shadow-md bg-slate-800"
                  onError={(e) => {
                    // Fallback avatar if user enters broken link
                    (e.target as HTMLImageElement).src = currentUser.avatar;
                  }}
                />
                <button
                  type="button"
                  onClick={() => setActiveTab('avatar')}
                  className="absolute -bottom-1 -right-1 p-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white border-2 border-slate-900 shadow-xs transition-transform active:scale-90"
                  title="Change avatar photo"
                >
                  <Camera className="w-3 h-3" />
                </button>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    {formData.name || currentUser.name}
                  </h2>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    {currentUser.role}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 max-w-md truncate">
                  {formData.title || (currentUser.role === 'client' ? 'Client Organization Hirer' : 'Verified Freelance Specialist')}
                </p>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                  <span className="font-mono">ID: {currentUser.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    <span>KYC: {currentUser.kycStatus || 'verified'}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formData.location || 'India'}</span>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="text-[11px] text-slate-400">Account Access Mode</span>
              <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                RBI Vault Certified User
              </span>
            </div>
          </div>

          {/* Segmented Tab Navigation Controls */}
          <div className="flex items-center gap-1 mt-5 -mb-5 pt-2 border-t border-slate-800 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'general'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>General Info</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('role_details')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'role_details'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {currentUser.role === 'client' ? (
                <>
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Company & Hiring</span>
                </>
              ) : (
                <>
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Skills & Rates</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('financial')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'financial'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Bank & Statutory (PAN)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('avatar')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'avatar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Avatar & Photos</span>
            </button>
          </div>
        </div>

        {/* Form Body Scroll Area */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
          {/* TAB 1: GENERAL INFO */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Personal & Contact Details</h3>
                <p className="text-slate-500 mt-0.5">
                  Update your display name, official contact coordinates, and public bio.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Full Legal / Display Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter your full legal name"
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Professional Headline / Role Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="e.g. Lead Full-Stack Architect & React Native Specialist"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Email Address (Login & Notifications) *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="e.g. aarav.sharma@example.com"
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Phone Number (SMS / WhatsApp Alerts)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Location (City)</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="e.g. Bengaluru, Karnataka"
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">State (GST Jurisdiction)</label>
                  <select
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700 block">About / Professional Bio</label>
                  <span className="text-[11px] text-slate-400 font-mono">{formData.bio.length} characters</span>
                </div>
                <textarea
                  rows={4}
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="Share a concise summary of your technical specializations, enterprise experience, and past accomplishments..."
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB 2: ROLE DETAILS (FREELANCER OR CLIENT) */}
          {activeTab === 'role_details' && (
            <div className="space-y-4">
              {currentUser.role === 'freelancer' ? (
                <>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Freelancer Skills & Pricing</h3>
                    <p className="text-slate-500 mt-0.5">
                      Configure your hourly compensation rate, experience level, and showcase technical proficiencies.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Hourly Rate (₹ INR) *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 font-bold text-slate-500 font-mono">₹</span>
                        <input
                          type="number"
                          min={500}
                          max={25000}
                          step={100}
                          value={formData.hourlyRateINR}
                          onChange={(e) => handleInputChange('hourlyRateINR', Number(e.target.value))}
                          className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 block">Standard billing rate displayed on candidate profile.</span>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Experience Level</label>
                      <select
                        value={formData.experienceLevel}
                        onChange={(e) => handleInputChange('experienceLevel', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                      >
                        <option value="Entry">Entry Level (1-3 yrs)</option>
                        <option value="Intermediate">Intermediate Specialist (3-6 yrs)</option>
                        <option value="Expert">Principal / Expert (6+ yrs)</option>
                      </select>
                    </div>
                  </div>

                  {/* Skills Tags Manager */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="font-semibold text-slate-700 block">Technical Skills & Stacks ({formData.skills.length})</label>
                    
                    {/* Active tags */}
                    <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 border border-slate-200 rounded-lg min-h-[50px]">
                      {formData.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 rounded-md text-slate-800 text-[11px] font-medium shadow-2xs group"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="text-slate-400 hover:text-rose-600 transition-colors font-bold ml-0.5"
                            title={`Remove ${skill}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Add custom skill input */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={formData.newSkillInput}
                        onChange={(e) => handleInputChange('newSkillInput', e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill(formData.newSkillInput);
                          }
                        }}
                        placeholder="Type a skill and press Enter (e.g. Next.js, Redis)..."
                        className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSkill(formData.newSkillInput)}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>

                    {/* Quick popular suggestions */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[11px] text-slate-500 font-medium">Quick suggestions:</span>
                      <div className="flex flex-wrap gap-1 text-[11px]">
                        {POPULAR_SKILLS.filter(s => !formData.skills.includes(s)).slice(0, 8).map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => handleAddSkill(suggestion)}
                            className="px-2 py-0.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 border border-slate-200 rounded text-slate-600 transition-colors"
                          >
                            + {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Portfolio Links */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <span className="font-semibold text-slate-700 block">Portfolio & Profile Verification Links</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] text-slate-600 block">Personal Portfolio Website</label>
                        <div className="relative">
                          <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="url"
                            value={formData.portfolioUrl}
                            onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                            placeholder="https://aarav-dev.com"
                            className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] text-slate-600 block">GitHub / Source Repository Profile</label>
                        <input
                          type="url"
                          value={formData.githubUrl}
                          onChange={(e) => handleInputChange('githubUrl', e.target.value)}
                          placeholder="https://github.com/aarav-sharma"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* CLIENT ROLE DETAILS */
                <>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Enterprise & Hiring Profile</h3>
                    <p className="text-slate-500 mt-0.5">
                      Configure your registered company identity, domain sector, and verified corporate details.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Registered Entity / Company Name *</label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          required
                          value={formData.companyName}
                          onChange={(e) => handleInputChange('companyName', e.target.value)}
                          placeholder="Enter registered company or entity name"
                          className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Corporate Identification Number (CIN)</label>
                      <input
                        type="text"
                        value={formData.cinNumber}
                        onChange={(e) => handleInputChange('cinNumber', e.target.value)}
                        placeholder="e.g. U72900KA2021PTC148892"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Industry Sector</label>
                      <input
                        type="text"
                        value={formData.industry}
                        onChange={(e) => handleInputChange('industry', e.target.value)}
                        placeholder="e.g. E-Commerce, Logistics & Payments"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Company Size</label>
                      <select
                        value={formData.companySize}
                        onChange={(e) => handleInputChange('companySize', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-xs"
                      >
                        <option value="1-10 employees">1-10 employees (Startup)</option>
                        <option value="11-50 employees">11-50 employees (Growing)</option>
                        <option value="51-200 employees">51-200 employees (Mid-market)</option>
                        <option value="201-1000 employees">201-1000 employees (Enterprise)</option>
                        <option value="1000+ Enterprise">1000+ Enterprise</option>
                      </select>
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-semibold text-slate-700 block">Official Website URL</label>
                      <div className="relative">
                        <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="url"
                          value={formData.companyWebsite}
                          onChange={(e) => handleInputChange('companyWebsite', e.target.value)}
                          placeholder="https://swiftcart.in"
                          className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-semibold text-slate-700 block">Corporate Registered Address</label>
                      <textarea
                        rows={2}
                        value={formData.billingAddress}
                        onChange={(e) => handleInputChange('billingAddress', e.target.value)}
                        placeholder="Registered business address for GST billing invoices..."
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: FINANCIAL & STATUTORY (BANK & PAN) */}
          {activeTab === 'financial' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Banking & India Statutory Compliance</h3>
                <p className="text-slate-500 mt-0.5">
                  Maintain verified bank details for direct UPI/IMPS payouts and PAN/GST records for Section 194-O TDS compliance.
                </p>
              </div>

              {/* Statutory Tax IDs */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider block">
                  Government Tax Identifiers
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Permanent Account Number (PAN) *</label>
                    <input
                      type="text"
                      maxLength={10}
                      value={formData.panNumber}
                      onChange={(e) => handleInputChange('panNumber', e.target.value.toUpperCase())}
                      placeholder="e.g. ABCPS1234F"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase font-semibold text-slate-900"
                    />
                    <span className="text-[10px] text-slate-500 block">Required for 1% TDS Section 194-O and Form 16A generation.</span>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">GSTIN Number (Optional)</label>
                    <input
                      type="text"
                      maxLength={15}
                      value={formData.gstNumber}
                      onChange={(e) => handleInputChange('gstNumber', e.target.value.toUpperCase())}
                      placeholder="e.g. 29AABCS9821K1ZK"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase text-xs"
                    />
                    <span className="text-[10px] text-slate-500 block">For B2B input tax credit invoices.</span>
                  </div>
                </div>
              </div>

              {/* Settlement Bank Account Details */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider block">
                    {currentUser.role === 'freelancer' ? 'Withdrawal Settlement Account' : 'Corporate Funding Account'}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    <Landmark className="w-3 h-3 text-emerald-600" />
                    <span>RBI Nodal Compatible</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Bank Name</label>
                    <input
                      type="text"
                      value={formData.bankName}
                      onChange={(e) => handleInputChange('bankName', e.target.value)}
                      placeholder="e.g. HDFC Bank Ltd"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Account Holder Name</label>
                    <input
                      type="text"
                      value={formData.accountHolderName}
                      onChange={(e) => handleInputChange('accountHolderName', e.target.value)}
                      placeholder="As printed on bank passbook / cheque"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Bank Account Number</label>
                    <input
                      type="text"
                      value={formData.bankAccount}
                      onChange={(e) => handleInputChange('bankAccount', e.target.value)}
                      placeholder="e.g. 000405012345"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">IFSC Code</label>
                    <input
                      type="text"
                      maxLength={11}
                      value={formData.ifscCode}
                      onChange={(e) => handleInputChange('ifscCode', e.target.value.toUpperCase())}
                      placeholder="e.g. HDFC0000240"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Account Type</label>
                    <select
                      value={formData.accountType}
                      onChange={(e) => handleInputChange('accountType', e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-xs"
                    >
                      <option value="savings">Savings Bank Account</option>
                      <option value="current">Current / Business Account</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 block">Instant UPI VPA Handle</label>
                    <input
                      type="text"
                      value={formData.upiId}
                      onChange={(e) => handleInputChange('upiId', e.target.value.toLowerCase())}
                      placeholder="e.g. name@okhdfcbank"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AVATAR & PHOTO SELECTION */}
          {activeTab === 'avatar' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Profile Photo & Visual Identity</h3>
                <p className="text-slate-500 mt-0.5">
                  Choose from curated professional Indian avatars or specify a custom high-resolution URL.
                </p>
              </div>

              {/* Current Preview */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-4">
                <img
                  src={formData.avatar}
                  alt="Avatar Preview"
                  className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500 shadow-sm"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = currentUser.avatar;
                  }}
                />
                <div>
                  <span className="font-bold text-slate-900 block text-xs">Current Live Photo</span>
                  <span className="text-[11px] text-slate-500 block">Visible to clients and freelancers across the platform.</span>
                </div>
              </div>

              {/* Preset Gallery */}
              <div className="space-y-2">
                <span className="font-semibold text-slate-700 block">Select from Professional Presets</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {AVATAR_PRESETS.map((preset) => {
                    const isSelected = formData.avatar === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleInputChange('avatar', preset.url)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                          isSelected 
                            ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-500/20' 
                            : 'bg-white hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="font-semibold text-slate-900 block text-xs truncate">{preset.label}</span>
                          <span className="text-[10px] text-indigo-600 block mt-0.5">
                            {isSelected ? '✓ Selected' : 'Choose'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Image URL input */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="font-semibold text-slate-700 block">Or Paste Custom Image URL</label>
                <div className="relative">
                  <Camera className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="url"
                    value={formData.avatar}
                    onChange={(e) => handleInputChange('avatar', e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Modal Bottom Actions */}
          <div className="pt-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 sticky bottom-0 bg-white">
            <span className="text-[11px] text-slate-500">
              Changes update your live public profile and marketplace reputation records.
            </span>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg transition-colors text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm text-xs"
              >
                {isSaving ? (
                  <span>Saving Changes...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
