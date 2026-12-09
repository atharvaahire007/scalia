import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SolutionsDropdown } from './SolutionsDropdown';
import { MyDealsPanel } from './MyDealsPanel';
import { 
  Bell, 
  MessageSquare,
  ChevronDown, 
  Plus, 
  Menu, 
  X, 
  Briefcase, 
  UserCheck, 
  ShieldAlert, 
  Layers,
  ArrowRight,
  Lock,
  LogOut,
  LogIn,
  UserPlus,
  ShieldCheck,
  Zap,
  Search,
  CreditCard,
  Truck,
  Activity,
  User,
  Settings,
  Edit3,
  ChevronRight
} from 'lucide-react';

interface NavbarProps {
  currentRoute: string;
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, navigate }) => {
  const { 
    currentUser, 
    logout, 
    openAuthModal,
    openAdminLoginModal,
    notifications, 
    conversations, 
    markNotificationRead, 
    showToast
  } = useApp();

  const [isSolutionsOpen, setIsSolutionsOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isMyDealsOpen, setIsMyDealsOpen] = useState(false);
  // Track Work is shown only inside the user's own workspace, not on the home page or public pages
  const isWorkspaceRoute = ['dashboard-freelancer', 'dashboard-client', 'payment-gateway', 'admin'].includes(currentRoute);
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSolutionsOpen, setIsMobileSolutionsOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);
  const unreadMessagesCount = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  return (
    <>
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Slim Upper Utility Bar with Compact Admin Link on Upper Right */}
      {currentUser?.role !== 'admin' && (
        <div className="bg-slate-50 border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-6 flex items-center justify-end text-[10px] text-slate-500">
            <button
              type="button"
              onClick={openAdminLoginModal}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-sm transition-colors leading-none"
              title="SCALIA Admin Portal"
            >
              <ShieldCheck className="w-2.5 h-2.5 text-slate-500" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button 
            type="button" 
            onClick={() => {
              setIsSolutionsOpen(false);
              navigate('home');
            }}
            className="flex items-center gap-2.5 text-left shrink-0 group focus:outline-hidden"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 flex items-center justify-center text-white font-black text-sm tracking-tight shadow-sm group-hover:shadow-indigo-500/20 transition-all">
              SC
            </div>
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-1">
                <span className="text-lg font-extrabold tracking-tight text-slate-900 font-sans">
                  SCALIA
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
              </div>
              <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase mt-0.5">
                Freelancing Platform
              </span>
            </div>
          </button>

          {/* Zone 2: Navigation Links (Conditional on Login State & Role) */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600 shrink-0">
            {/* When NOT logged in: Show only public marketing pages. Hide Solutions and Workspaces */}
            {!currentUser && (
              <>
                <button
                  type="button"
                  onClick={() => navigate('how-it-works')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    currentRoute === 'how-it-works' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => navigate('payment-gateway')}
                  className={`whitespace-nowrap transition-colors py-1 flex items-center gap-1 ${
                    currentRoute === 'payment-gateway' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                  <span>Payments</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('safety')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    currentRoute === 'safety' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  Trust & Safety
                </button>
              </>
            )}

            {/* When logged in as FREELANCER: Show Solutions & Find Work */}
            {currentUser?.role === 'freelancer' && (
              <>
                {/* Solutions Mega Menu Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsSolutionsOpen(!isSolutionsOpen)}
                    className={`whitespace-nowrap transition-all py-1.5 px-3 rounded-lg flex items-center gap-1.5 text-sm font-semibold border ${
                      isSolutionsOpen
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-2xs'
                        : 'text-slate-800 hover:text-indigo-600 hover:bg-slate-100/70 border-transparent'
                    }`}
                    title="Browse 28+ IT, Software, Design & Business Categories"
                  >
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <span>Solutions</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isSolutionsOpen ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    navigate('projects');
                  }}
                  className={`whitespace-nowrap transition-colors py-1 flex items-center gap-1 ${
                    currentRoute === 'projects' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <span>Find Work</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    setIsMyDealsOpen(true);
                  }}
                  className={`whitespace-nowrap transition-colors py-1 flex items-center gap-1 ${
                    isMyDealsOpen ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                  title="View your agreed active deals, contracts & milestone values"
                >
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>My Deals</span>
                </button>

                {isWorkspaceRoute && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    navigate('dashboard-freelancer', { tab: 'delivery_tracker' });
                  }}
                  className={`whitespace-nowrap transition-all py-1 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold ${
                    currentRoute === 'dashboard-freelancer'
                      ? 'bg-indigo-50 text-indigo-900 border border-indigo-300 shadow-2xs'
                      : 'text-indigo-950 bg-indigo-50/80 hover:bg-indigo-100/90 border border-indigo-200'
                  }`}
                  title="Track actions, problems, and ongoing progress on assigned work"
                >
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Track Work</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </button>
                )}

                {!isWorkspaceRoute && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    navigate('how-it-works');
                  }}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    currentRoute === 'how-it-works' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  How It Works
                </button>
                )}

              </>
            )}

            {/* When logged in as CLIENT: Show Solutions & Find Talent */}
            {currentUser?.role === 'client' && (
              <>
                {/* Solutions Mega Menu Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsSolutionsOpen(!isSolutionsOpen)}
                    className={`whitespace-nowrap transition-all py-1.5 px-3 rounded-lg flex items-center gap-1.5 text-sm font-semibold border ${
                      isSolutionsOpen
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-2xs'
                        : 'text-slate-800 hover:text-indigo-600 hover:bg-slate-100/70 border-transparent'
                    }`}
                  >
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <span>Solutions</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isSolutionsOpen ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    navigate('talent');
                  }}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    currentRoute === 'talent' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  Find Talent
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    setIsMyDealsOpen(true);
                  }}
                  className={`whitespace-nowrap transition-colors py-1 flex items-center gap-1 ${
                    isMyDealsOpen ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                  title="View your own deals only"
                >
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>My Deals</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    navigate('payment-gateway');
                  }}
                  className={`whitespace-nowrap transition-colors py-1 flex items-center gap-1 ${
                    currentRoute === 'payment-gateway' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                  <span>Payments</span>
                </button>

                {isWorkspaceRoute && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    navigate('payment-gateway', { tab: 'delivery_tracker' });
                  }}
                  className={`whitespace-nowrap transition-all py-1 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-semibold ${
                    currentRoute === 'payment-gateway'
                      ? 'bg-indigo-50 text-indigo-900 border border-indigo-300 shadow-2xs'
                      : 'text-indigo-950 bg-indigo-50/80 hover:bg-indigo-100/90 border border-indigo-200'
                  }`}
                  title="Track actions, problems, and ongoing progress on assigned work"
                >
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Track Work</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsSolutionsOpen(false);
                    navigate('projects');
                  }}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    currentRoute === 'projects' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  Browse Work
                </button>

              </>
            )}

            {/* When logged in as ADMIN */}
            {currentUser?.role === 'admin' && (
              <>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className={`whitespace-nowrap transition-colors py-1 font-semibold ${
                    currentRoute === 'admin' ? 'text-amber-700 font-bold' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Admin Console
                </button>
                <button
                  type="button"
                  onClick={() => navigate('payment-gateway')}
                  className={`whitespace-nowrap transition-colors py-1 flex items-center gap-1 font-semibold ${
                    currentRoute === 'payment-gateway' ? 'text-indigo-700 font-bold' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-amber-600" />
                  <span>Payments Vault</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('projects')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    currentRoute === 'projects' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  Marketplace Work
                </button>
                <button
                  type="button"
                  onClick={() => navigate('safety')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    currentRoute === 'safety' ? 'text-indigo-600 font-semibold' : 'hover:text-slate-900'
                  }`}
                >
                  Trust & Safety
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: Actions & Active Profile Zone */}
          <div className="flex items-center gap-3 shrink-0">
            {/* CASE A: USER IS NOT LOGGED IN */}
            {!currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openAuthModal(undefined, 'login')}
                  className="px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-500" />
                  <span>Log In</span>
                </button>

                <button
                  type="button"
                  onClick={() => openAuthModal(undefined, 'signup')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Get Started</span>
                </button>
              </div>
            ) : (
              /* CASE B: USER IS LOGGED IN */
              <>
                {/* Messenger Workstation Button */}
                <button
                  type="button"
                  onClick={() => navigate('messages')}
                  className={`p-2 rounded-lg relative transition-colors ${
                    currentRoute === 'messages' 
                      ? 'text-indigo-600 bg-indigo-50 border border-indigo-200' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  title="Project Messenger"
                >
                  <MessageSquare className="w-4 h-4" />
                  {unreadMessagesCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 text-[9px] font-bold text-white bg-indigo-600 rounded-full flex items-center justify-center ring-2 ring-white">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>

                {/* Notification Bell */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsNotifDropdownOpen(!isNotifDropdownOpen)}
                    className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg relative transition-colors"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifs.length > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                    )}
                  </button>

                  {/* Notification Popover */}
                  {isNotifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-xs">
                      <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-semibold text-slate-900">Notifications</span>
                        <span className="text-[10px] text-slate-500">{unreadNotifs.length} unread</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.map(n => (
                          <div 
                            key={n.id} 
                            onClick={() => markNotificationRead(n.id)}
                            className={`p-3 cursor-pointer hover:bg-slate-50 transition-colors ${!n.read ? 'bg-indigo-50/30' : ''}`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-900">{n.title}</span>
                              <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                            </div>
                            <p className="text-[11px] text-slate-600 mt-1">{n.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Role-Specific Primary Action Button */}
                {currentUser.role === 'client' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('dashboard-client')}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Post Work</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('dashboard-client')}
                      className="hidden sm:inline-flex px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <span>Client Workspace</span>
                    </button>
                  </div>
                )}

                {currentUser.role === 'freelancer' && (
                  <button
                    type="button"
                    onClick={() => navigate('dashboard-freelancer')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>My Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Admin Console</span>
                  </button>
                )}

                {/* User Profile Avatar Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                    className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors border border-slate-200"
                  >
                    <img 
                      src={currentUser.avatar} 
                      alt={currentUser.name} 
                      className="w-5 h-5 rounded-full object-cover" 
                    />
                    <span className="hidden sm:inline font-semibold">{currentUser.name.split(' ')[0]}</span>
                    <span className="text-[10px] text-slate-500 capitalize">({currentUser.role})</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Profile Dropdown */}
                  {isRoleDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
                      {/* Clickable Profile Card -> Opens Full-Page Demat Account Profile */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsRoleDropdownOpen(false);
                          navigate('profile-account');
                        }}
                        className="w-full text-left p-3 border-b border-slate-100 bg-white hover:bg-slate-50 transition-colors cursor-pointer group"
                        title="Open Account & Demat-Style Profile Console"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="relative shrink-0">
                            <img 
                              src={currentUser.avatar} 
                              alt={currentUser.name} 
                              className="w-10 h-10 rounded-md object-cover border border-slate-200" 
                            />
                            <span className="absolute -bottom-1 -right-1 bg-indigo-600 text-white p-0.5 rounded-sm">
                              <Edit3 className="w-2.5 h-2.5" />
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                                {currentUser.name}
                              </span>
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm border border-slate-200 bg-slate-50 text-slate-700 uppercase shrink-0">
                                {currentUser.kycStatus || 'pending'}
                              </span>
                            </div>
                            <span className="text-slate-500 text-[11px] block truncate">{currentUser.email}</span>
                            <div className="flex items-center gap-1 text-[10px] text-indigo-600 font-semibold mt-0.5 group-hover:underline">
                              <span>Manage &amp; Edit Account Profile</span>
                              <ChevronRight className="w-3 h-3" />
                            </div>
                          </div>
                        </div>
                      </button>

                      {/* Direct Manage Profile Action Button */}
                      <div className="p-1.5 border-b border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setIsRoleDropdownOpen(false);
                            navigate('profile-account');
                          }}
                          className="w-full text-left px-2.5 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center justify-between transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-indigo-100" />
                            <div className="leading-tight">
                              <div className="font-bold text-xs">Account &amp; Profile Console</div>
                              <div className="text-[10px] text-indigo-100 font-normal">Personal, KYC, Bank/UPI &amp; Security</div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-indigo-100" />
                        </button>
                      </div>

                      {currentUser.role === 'admin' && (
                        <div className="p-1.5">
                          <div className="w-full text-left px-2.5 py-2 rounded-md flex items-center justify-between bg-amber-50 text-amber-900 font-semibold border border-amber-200">
                            <div className="flex items-center gap-2">
                              <ShieldAlert className="w-4 h-4 text-amber-600" />
                              <div>
                                <div>Compliance Officer (Admin)</div>
                                <div className="text-[10px] text-amber-700 font-normal">Active Console</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="pt-1.5 border-t border-slate-100 p-1.5 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsRoleDropdownOpen(false);
                            if (currentUser.role === 'client') {
                              navigate('dashboard-client');
                            } else {
                              navigate('dashboard-freelancer');
                            }
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-50 font-medium flex items-center justify-between transition-colors text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                            <span>KYC & Document Status</span>
                          </div>
                          <span className={`w-2 h-2 rounded-full ${
                            currentUser.kycStatus === 'verified'
                              ? 'bg-emerald-500'
                              : currentUser.kycStatus === 'failed'
                              ? 'bg-rose-500 animate-pulse'
                              : 'bg-amber-500'
                          }`} />
                        </button>
                        {currentUser?.role === 'freelancer' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setIsRoleDropdownOpen(false);
                              navigate('dashboard-freelancer', { tab: 'earnings' });
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-50 font-medium flex items-center justify-between transition-colors text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                              <span>My Deals & Withdrawals</span>
                            </div>
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold px-1.5 py-0.5 rounded">
                              Instant UPI
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setIsRoleDropdownOpen(false);
                              navigate('payment-gateway');
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-50 font-medium flex items-center justify-between transition-colors text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Payments & Vault</span>
                            </div>
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold px-1.5 py-0.5 rounded">
                              RBI Nodal
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setIsRoleDropdownOpen(false);
                            navigate('home');
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2 transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Solutions Mega Dropdown (Only available when logged in) */}
      {currentUser && (
        <SolutionsDropdown 
          isOpen={isSolutionsOpen} 
          onClose={() => setIsSolutionsOpen(false)} 
          navigate={navigate} 
          showToast={showToast} 
        />
      )}

      {/* Mobile Nav Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2 max-h-[80vh] overflow-y-auto">
          {!currentUser ? (
            <div className="p-3 bg-slate-50 rounded-xl space-y-2">
              <span className="text-xs font-bold text-slate-800 block">Sign in to unlock SCALIA Workspaces &amp; Solutions</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal(undefined, 'login');
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg text-center"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal(undefined, 'signup');
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg text-center"
                >
                  Sign Up
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  openAdminLoginModal();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-2 px-3 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Admin Portal Login</span>
              </button>
            </div>
          ) : (
            <div className="p-3 bg-gradient-to-r from-indigo-50/70 to-slate-50 border border-indigo-100 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                <div className="flex items-center gap-2">
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-6 h-6 rounded-full object-cover border border-slate-200" />
                  <span className="truncate max-w-[140px]">{currentUser.name}</span>
                  <span className="text-[10px] text-indigo-700 bg-indigo-100 px-1.5 py-0.2 rounded capitalize">{currentUser.role}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                    navigate('home');
                  }}
                  className="text-rose-600 text-[11px] font-semibold hover:underline"
                >
                  Sign Out
                </button>
              </div>

              {/* Mobile Manage Profile Action */}
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate('profile-account');
                }}
                className="w-full py-2 px-3 text-left text-xs font-semibold text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-md flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>Manage &amp; Edit Profile</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate(currentUser.role === 'client' ? 'dashboard-client' : currentUser.role === 'admin' ? 'admin' : 'dashboard-freelancer');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-2 text-center text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs transition-colors"
              >
                Go to Workspace
              </button>
            </div>
          )}

          {/* Links */}
          <div className="space-y-1 pt-1">
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  navigate(currentUser.role === 'client' ? 'talent' : 'projects');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 text-sm font-semibold text-indigo-700 bg-indigo-50/50 rounded-md"
              >
                {currentUser.role === 'client' ? 'Find Talent' : 'Find Work'}
              </button>
            )}

            {!isWorkspaceRoute && (
            <button
              type="button"
              onClick={() => {
                navigate('how-it-works');
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left py-2 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-md"
            >
              How It Works
            </button>
            )}


            {currentUser?.role === 'freelancer' ? (
              <button
                type="button"
                onClick={() => {
                  setIsMyDealsOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 rounded-md flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                  <span>My Deals & Withdrawals</span>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded border border-emerald-200">
                  Instant UPI
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  navigate('payment-gateway');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 rounded-md flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-indigo-600" />
                  <span>Payments & Vault</span>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded border border-emerald-200">
                  RBI Nodal
                </span>
              </button>
            )}

            {isWorkspaceRoute && (
            <button
              type="button"
              onClick={() => {
                navigate(currentUser?.role === 'freelancer' ? 'dashboard-freelancer' : 'payment-gateway', { tab: 'delivery_tracker' });
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left py-2 px-3 text-sm font-semibold text-indigo-950 bg-indigo-50/80 hover:bg-indigo-100 rounded-md flex items-center justify-between border border-indigo-200"
            >
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600" />
                <span>Track Assigned Work</span>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded border border-emerald-300 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </button>
            )}

            <button
              type="button"
              onClick={() => {
                navigate('safety');
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left py-2 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-md"
            >
              Trust & Safety
            </button>
          </div>
        </div>
      )}
    </header>
    <MyDealsPanel isOpen={isMyDealsOpen} onClose={() => setIsMyDealsOpen(false)} navigate={navigate} />
    </>
  );
};