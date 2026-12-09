import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  ShieldCheck,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  navigate
}) => {
  const { registeredUsers, login } = useApp();

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAdminEmail('');
      setAdminPassword('');
      setShowPassword(false);
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanId = adminEmail.trim().toLowerCase();
    const cleanDigits = adminEmail.replace(/\D/g, '').slice(-10);
    if (!cleanId || !adminPassword.trim()) {
      setErrorMsg('Please enter both your Admin Email / ID and Password.');
      return;
    }

    const adminAccount = registeredUsers.find(
      (u) =>
        u.role === 'admin' &&
        (u.email.toLowerCase() === cleanId ||
          u.id.toLowerCase() === cleanId ||
          (cleanDigits.length === 10 &&
            (u.phone || '').replace(/\D/g, '').slice(-10) === cleanDigits))
    );

    if (!adminAccount) {
      setErrorMsg('No authorized SCALIA Admin account matched that email or ID.');
      return;
    }

    if (adminAccount.isBlocked || adminAccount.accountStatus === 'blocked') {
      setErrorMsg('This Admin ID has been suspended by the Super Admin.');
      return;
    }

    const expectedPassword = adminAccount.password || (adminAccount.id === 'admin-1' ? 'adminpassword' : '');
    if (!expectedPassword || adminPassword !== expectedPassword) {
      setErrorMsg('Incorrect admin password. Please verify your credentials.');
      return;
    }

    login(adminAccount, 'admin', 24);
    onClose();
    navigate('admin');
  };

  return (
    <div
      className="fixed inset-0 z-[120] overflow-y-auto bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Single-Color Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Authorized Admin Access
              </div>
              <h2 className="text-sm font-bold text-slate-900">SCALIA Admin Login</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Close admin login modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4 bg-white">
          {errorMsg && (
            <div className="p-3 rounded-md border border-rose-300 bg-white flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleAdminSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Admin Email or Admin ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="Enter Super Admin, Head of Admin, or Team Admin email"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Admin Security Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-9 pr-10 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Sign In to Admin Console</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
          <span>Super Admin · Head of Admin · Department Console</span>
          <span className="font-mono">SCALIA</span>
        </div>
      </div>
    </div>
  );
};
