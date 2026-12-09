import React, { useState, useEffect, useRef } from 'react';
import { useApp, getDefaultKycDocuments } from '../context/AppContext';
import { MobileOtpPopup } from './MobileOtpPopup';
import { OnboardingIntro } from './OnboardingIntro';
import { OTP_MODE, DEMO_OTP, sendSmsOtp, verifySmsOtp } from '../lib/otp';
import { SessionLoginMethod } from '../lib/sessionCookie';
import { User } from '../types';
import { 
  X, 
  ShieldCheck, 
  Briefcase, 
  Building, 
  ArrowRight, 
  ArrowLeft,
  Mail, 
  KeyRound,
  User as UserIcon,
  CheckCircle2,
  FileText,
  CreditCard,
  Building2,
  Upload,
  Globe,
  MapPin,
  Sparkles,
  Phone,
  Eye,
  EyeOff,
  AlertCircle,
  Smartphone,
  Landmark,
  FileSpreadsheet,
  FileCheck2,
  QrCode,
  Receipt
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: 'freelancer' | 'client';
  initialMode?: 'login' | 'signup';
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  initialRole,
  initialMode = 'login',
  navigate 
}) => {
  const { 
    currentUser,
    registeredUsers, 
    validateCredentials,
    findUserByMobile,
    lookupGoogleUser,
    finalizeUserLogin,
    registerNewAccount, 
    completeAccountOnboarding,
    platformSettings,
    showToast 
  } = useApp();

  // Mode: 'login' (unified for client & freelancer) or 'signup' (staged onboarding)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [loginChannel, setLoginChannel] = useState<'email' | 'mobile'>('email');

  // Post-Login OTP Verification State
  const [pendingLoginUser, setPendingLoginUser] = useState<User | null>(null);
  const [pendingLoginMethod, setPendingLoginMethod] = useState<SessionLoginMethod>('email');
  const [otpTargetMobile, setOtpTargetMobile] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpResendTimer, setOtpResendTimer] = useState(0);
  const otpVerificationIdRef = useRef<string>('');
  const [showGoogleEmailStep, setShowGoogleEmailStep] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googleNameInput, setGoogleNameInput] = useState('');

  // Signup Step 1 OTP State
  const [signupMobile, setSignupMobile] = useState('');
  const [signupOtpStage, setSignupOtpStage] = useState(false);
  const [signupOtpCode, setSignupOtpCode] = useState('');
  const [signupOtpError, setSignupOtpError] = useState('');
  const [signupOtpBusy, setSignupOtpBusy] = useState(false);
  const signupOtpRef = useRef<string>('');

  // Staged Onboarding Step: 1 = Credentials, 2 = Role Track Selection, 3 = Personal & Document Submission
  const [signupStep, setSignupStep] = useState<1 | 2 | 3>(1);

  // Quick tour (How it works, Pricing and fees) shown before the final step, and the consent checkbox
  const [introStage, setIntroStage] = useState<'how' | 'pricing' | 'done'>('how');
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Mobile OTP: auto popup after a new Google sign-in
  const [showMobileOtp, setShowMobileOtp] = useState(false);
  const [needsMobileOtp, setNeedsMobileOtp] = useState(false);
  const [verifiedMobile, setVerifiedMobile] = useState<string | null>(null);

  // Common Login & Signup Credentials
  const [identifier, setIdentifier] = useState(''); // Email or ID for login
  const [loginMobileInput, setLoginMobileInput] = useState(''); // 10-digit Indian mobile for login
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Staging Target Role: 'freelancer' | 'client'
  const [selectedRole, setSelectedRole] = useState<'freelancer' | 'client'>(
    initialRole === 'client' ? 'client' : 'freelancer'
  );

  // Freelancer Profile & Verification Information
  const [flTitle, setFlTitle] = useState('');
  const [flExperience, setFlExperience] = useState('Mid-Level (3-5 yrs)');
  const [flCity, setFlCity] = useState('');
  const [flState, setFlState] = useState('');
  const [flPhone, setFlPhone] = useState('');
  const [flHourlyRate, setFlHourlyRate] = useState('');
  const [flPortfolioUrl, setFlPortfolioUrl] = useState('');
  const [flSkills, setFlSkills] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState('');
  // Freelancer Statutory Details (PAN, Aadhaar, and Aadhaar-linked mobile only; bank is verified post-KYC)
  const [flPanNumber, setFlPanNumber] = useState('');
  const [flAadhaarNumber, setFlAadhaarNumber] = useState('');
  const [isAadhaarDigiVerified, setIsAadhaarDigiVerified] = useState(false);
  const [flAadhaarLinkedPhone, setFlAadhaarLinkedPhone] = useState('');
  const [isFlMobileLinked, setIsFlMobileLinked] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [flTdsAccepted, setFlTdsAccepted] = useState(true);

  // Client Profile, Financial & Business Registration Information (bank details added & verified post-KYC)
  const [clCompanyName, setClCompanyName] = useState('');
  const [clDesignation, setClDesignation] = useState('');
  const [clIndustry, setClIndustry] = useState('');
  const [clCompanySize, setClCompanySize] = useState('1-10 employees (Startup)');
  const [clCity, setClCity] = useState('');
  const [clState, setClState] = useState('');
  const [clPhone, setClPhone] = useState('');
  const [clWebsite, setClWebsite] = useState('');
  const [clCin, setClCin] = useState('');
  const [clGstin, setClGstin] = useState('');
  const [clSignatoryPan, setClSignatoryPan] = useState('');
  const [clTurnover, setClTurnover] = useState('');
  const [clBillingAddress, setClBillingAddress] = useState('');

  // Simulated uploaded file status
  const [uploadedDocName, setUploadedDocName] = useState<string | null>(null);

  // Client business type and one file per required business proof document
  const [clBusinessType, setClBusinessType] = useState<'proprietorship' | 'partnership' | 'llp' | 'company'>('company');
  const [clDocFiles, setClDocFiles] = useState<Record<string, { name: string; size: string }>>({});

  const buildClientDocs = () => getDefaultKycDocuments('client', {
    name: fullName,
    businessType: clBusinessType,
    panNumber: clSignatoryPan.toUpperCase().trim(),
    gstNumber: clGstin.toUpperCase().trim(),
    cinNumber: clCin.toUpperCase().trim(),
    billingAddress: clBillingAddress.trim(),
    financialYearTurnover: clTurnover.trim()
  }).filter(d => d.category !== 'bank_proof');

  // Reset or configure cleanly whenever modal opens/closes or user signs out
  useEffect(() => {
    if (!isOpen) {
      setAuthMode('login');
      setLoginChannel('email');
      setPendingLoginUser(null);
      setShowGoogleEmailStep(false);
      setGoogleEmailInput('');
      setGoogleNameInput('');
      setOtpInput('');
      setOtpError('');
      setOtpResendTimer(0);
      setSignupStep(1);
      setSignupOtpStage(false);
      setSignupOtpCode('');
      setSignupOtpError('');
      setIntroStage('how');
      setConsentAccepted(false);
      setShowMobileOtp(false);
      setNeedsMobileOtp(false);
      setVerifiedMobile(null);
      return;
    }

    if (initialRole) {
      setSelectedRole(initialRole);
    }

    // Resume unfinished onboarding ONLY if a user is actively signed in mid-onboarding
    if (currentUser && currentUser.onboardingStage === 'role_select') {
      setAuthMode('signup');
      setSignupStep(2);
    } else if (currentUser && currentUser.onboardingStage === 'documents') {
      setAuthMode('signup');
      setSignupStep(3);
    } else {
      setAuthMode(initialMode || 'login');
      setSignupStep(1);
      setSignupOtpStage(false);
      setIntroStage('how');
      setConsentAccepted(false);
    }
  }, [isOpen, initialRole, initialMode, currentUser]);

  useEffect(() => {
    if (otpResendTimer <= 0) return;
    const t = setTimeout(() => setOtpResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [otpResendTimer]);

  if (!isOpen) return null;

  const isSmsMode = OTP_MODE === 'sms';

  // Toggle skill selection for freelancer
  const toggleSkill = (skill: string) => {
    setFlSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const handleAddCustomSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    if (customSkillInput.trim() && !flSkills.includes(customSkillInput.trim())) {
      setFlSkills(prev => [...prev, customSkillInput.trim()]);
      setCustomSkillInput('');
    }
  };

  // Trigger OTP challenge automatically to the user's registered mobile (non-editable) or email
  const triggerLoginOtpChallenge = async (user: User, method: SessionLoginMethod, overrideDigits?: string) => {
    const rawDigits = (overrideDigits || user.phone || '').replace(/\D/g, '').slice(-10);
    setPendingLoginUser(user);
    setPendingLoginMethod(method);
    setOtpTargetMobile(rawDigits);
    setOtpInput('');
    setOtpError('');
    setShowGoogleEmailStep(false);

    if (/^[6-9]\d{9}$/.test(rawDigits) && isSmsMode) {
      setOtpBusy(true);
      const res = await sendSmsOtp(rawDigits);
      setOtpBusy(false);
      if (!res.ok || !res.verificationId) {
        setOtpError(res.error || 'Could not send OTP. Please try again.');
        return;
      }
      otpVerificationIdRef.current = res.verificationId;
    }
    setOtpResendTimer(30);
  };

  const handleSendOrResendLoginOtp = async () => {
    if (!pendingLoginUser) return;
    const clean = otpTargetMobile.replace(/\D/g, '').slice(-10);
    setOtpError('');
    setOtpInput('');
    if (/^[6-9]\d{9}$/.test(clean) && isSmsMode) {
      setOtpBusy(true);
      const res = await sendSmsOtp(clean);
      setOtpBusy(false);
      if (!res.ok || !res.verificationId) {
        setOtpError(res.error || 'Could not resend OTP. Please try again.');
        return;
      }
      otpVerificationIdRef.current = res.verificationId;
    }
    setOtpResendTimer(30);
    showToast('OTP Sent', 'A new verification OTP has been sent to your registered contact.', 'info');
  };

  const verifyLoginOtpCode = async (codeToVerify: string) => {
    if (!pendingLoginUser || otpBusy) return;
    const trimmed = codeToVerify.trim();
    if (trimmed.length < 4) {
      setOtpError('Please enter the 4-digit OTP.');
      return;
    }

    const cleanMobile = otpTargetMobile.replace(/\D/g, '').slice(-10);
    const hasRegisteredMobile = /^[6-9]\d{9}$/.test(cleanMobile);

    if (hasRegisteredMobile && isSmsMode) {
      setOtpBusy(true);
      const res = await verifySmsOtp(cleanMobile, otpVerificationIdRef.current, trimmed);
      setOtpBusy(false);
      if (!res.ok) {
        setOtpError(res.error || 'Incorrect OTP. Please try again.');
        return;
      }
    } else if (trimmed !== DEMO_OTP) {
      setOtpError('Incorrect OTP. Please check and try again.');
      return;
    }

    const formattedPhone = hasRegisteredMobile
      ? `+91 ${cleanMobile.slice(0, 5)} ${cleanMobile.slice(5)}`
      : pendingLoginUser.phone;
    const userToFinish = pendingLoginUser;
    finalizeUserLogin(userToFinish, pendingLoginMethod, 24, formattedPhone);
    setPendingLoginUser(null);
    setOtpInput('');
    setOtpError('');
    onClose();

    if (userToFinish.role === 'client') {
      navigate('dashboard-client');
    } else if (userToFinish.role === 'freelancer') {
      navigate('dashboard-freelancer');
    } else if (userToFinish.role === 'admin') {
      navigate('admin');
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await verifyLoginOtpCode(otpInput);
  };

  // 1. Unified Login Handler (Email/ID or Mobile Number -> automatically triggers OTP window)
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginChannel === 'mobile') {
      const res = findUserByMobile(loginMobileInput);
      if (res.success && res.user) {
        await triggerLoginOtpChallenge(res.user, 'mobile', loginMobileInput);
      }
      return;
    }

    if (!identifier.trim()) {
      showToast('Email Required', 'Please enter your registered email address or SCALIA ID.', 'warning');
      return;
    }

    const res = validateCredentials(identifier, password);
    if (res.success && res.user) {
      await triggerLoginOtpChallenge(res.user, 'email');
    }
  };

  // 2. Google Sign-In Handler (prompts for user's own Google email without hardcoded dummy identity)
  const handleGoogleAuthClick = () => {
    const prefill = identifier.includes('@') ? identifier.trim() : signupEmail.trim();
    setGoogleEmailInput(prefill);
    setGoogleNameInput(fullName.trim());
    setShowGoogleEmailStep(true);
  };

  const handleGoogleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = googleEmailInput.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Valid Email Required', 'Please enter your Google email address.', 'warning');
      return;
    }
    const derivedName = googleNameInput.trim() || cleanEmail.split('@')[0].replace(/[._-]+/g, ' ');
    const res = lookupGoogleUser({
      email: cleanEmail,
      name: derivedName,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(derivedName)}&background=4f46e5&color=ffffff`
    });

    if (res.success && res.user) {
      setShowGoogleEmailStep(false);
      if (res.isNewUser || res.user.onboardingStage !== 'completed') {
        setAuthMode('signup');
        setFullName(res.user.name);
        setSignupEmail(res.user.email);
        setSignupStep(2);
        setNeedsMobileOtp(true);
        setVerifiedMobile(null);
        setShowMobileOtp(true);
      } else {
        setAuthMode('login');
        await triggerLoginOtpChallenge(res.user, 'google');
      }
    }
  };

  // 3. Step 1 Submit: Account Credentials -> Send OTP
  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNeedsMobileOtp(false);
    setSignupOtpError('');

    const cleanDigits = signupMobile.replace(/\D/g, '').slice(-10);
    if (!fullName.trim() || !signupEmail.trim() || !password.trim()) {
      showToast('Required Fields', 'Please complete your full name, email, and password.', 'warning');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanDigits)) {
      showToast('Valid Mobile Required', 'Enter a valid 10-digit Indian mobile number.', 'warning');
      return;
    }

    const cleanEmail = signupEmail.trim().toLowerCase();
    if (registeredUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
      showToast('Email Already Registered', 'An account already exists with this email. Please sign in.', 'warning');
      return;
    }
    if (registeredUsers.some(u => (u.phone || '').replace(/\D/g, '').slice(-10) === cleanDigits)) {
      showToast('Mobile Already Registered', 'This mobile number is already registered. Please sign in.', 'warning');
      return;
    }

    if (isSmsMode) {
      setSignupOtpBusy(true);
      const smsRes = await sendSmsOtp(cleanDigits);
      setSignupOtpBusy(false);
      if (!smsRes.ok || !smsRes.verificationId) {
        setSignupOtpError(smsRes.error || 'Could not send OTP.');
        return;
      }
      signupOtpRef.current = smsRes.verificationId;
    }
    setSignupOtpCode('');
    setSignupOtpStage(true);
  };

  const verifySignupOtpCode = async (codeToVerify: string) => {
    if (signupOtpBusy) return;
    const trimmed = codeToVerify.trim();
    if (trimmed.length < 4) {
      setSignupOtpError('Please enter the 4-digit OTP.');
      return;
    }
    const cleanDigits = signupMobile.replace(/\D/g, '').slice(-10);
    if (isSmsMode) {
      setSignupOtpBusy(true);
      const res = await verifySmsOtp(cleanDigits, signupOtpRef.current, trimmed);
      setSignupOtpBusy(false);
      if (!res.ok) {
        setSignupOtpError(res.error || 'Invalid OTP.');
        return;
      }
    } else if (trimmed !== DEMO_OTP) {
      setSignupOtpError('Incorrect OTP. Please try again.');
      return;
    }

    const formattedPhone = `+91 ${cleanDigits.slice(0, 5)} ${cleanDigits.slice(5)}`;
    const res = registerNewAccount(signupEmail, password, fullName, formattedPhone, true);
    if (res.success && res.user) {
      setVerifiedMobile(formattedPhone);
      setFlPhone(formattedPhone);
      setFlAadhaarLinkedPhone(formattedPhone);
      setClPhone(formattedPhone);
      setSignupOtpStage(false);
      setSignupStep(2);
    }
  };

  const handleVerifySignupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await verifySignupOtpCode(signupOtpCode);
  };

  // 4. Step 2 Submit: Role Selection Confirmation
  const handleStep2Submit = () => {
    setIntroStage('how');
    setSignupStep(3);
  };

  // 5. Step 3 Submit: Complete Document & Info Onboarding
  const handleStep3FinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentAccepted) {
      showToast('Consent Required', 'Please accept the Terms, Privacy Policy and Pricing & Fees to create your account.', 'warning');
      return;
    }
    if (needsMobileOtp && !verifiedMobile) {
      setShowMobileOtp(true);
      showToast('Verify Mobile Number', 'Please verify your mobile number with an OTP to continue.', 'warning');
      return;
    }
    const activeUserId = currentUser?.id || `u-${Date.now().toString(36)}`;

    if (selectedRole === 'freelancer') {
      if (!flPanNumber.trim()) {
        showToast('PAN Required', 'Permanent Account Number is required for Indian statutory compliance.', 'warning');
        return;
      }

      completeAccountOnboarding(activeUserId, {
        name: fullName || currentUser?.name || 'Freelancer Partner',
        role: 'freelancer',
        title: flTitle,
        bio: `Verified specialist with expertise in ${flSkills.slice(0, 3).join(', ')}. Committed to high-quality milestone execution.`,
        location: `${flCity}, ${flState}`,
        state: flState,
        phone: verifiedMobile || flPhone,
        phoneVerified: !!verifiedMobile,
        termsAcceptedAt: new Date().toISOString(),
        termsVersion: 'v1',
        panNumber: flPanNumber.toUpperCase().trim(),
        aadhaarNumber: flAadhaarNumber.trim(),
        aadhaarMobileLinked: isFlMobileLinked,
        aadhaarLinkedPhone: flAadhaarLinkedPhone.trim(),
        bankVerified: false,
        kycCompletedAlertSeen: false,
        kycStatus: 'pending',
        skills: flSkills,
        experienceLevel: flExperience,
        hourlyRateINR: parseInt(flHourlyRate) || 2000,
        portfolioUrl: flPortfolioUrl,
        tdsAccepted: flTdsAccepted,
        documentsSubmitted: true,
        documentFiles: uploadedDocName ? [{
          name: uploadedDocName,
          type: 'PAN & Aadhaar Identity Document',
          size: '1.4 MB'
        }] : undefined
      });

      showToast(
        'Account Created & KYC Submitted',
        'Freelancer KYC submitted. Once KYC is completed, you can add and verify your bank via ₹1 transaction.',
        'info'
      );
      onClose();
      navigate('dashboard-freelancer');
    } else {
      // Client submission
      if (!clCompanyName.trim() || (clBusinessType !== 'proprietorship' && !clGstin.trim())) {
        showToast('Business Name & GSTIN Required', 'Please enter your business name and GSTIN.', 'warning');
        return;
      }

      const clientDocs = buildClientDocs();
      const missingDocs = clientDocs.filter(d => d.required && !clDocFiles[d.id]);
      if (missingDocs.length > 0) {
        showToast(
          `${missingDocs.length} Business Document${missingDocs.length > 1 ? 's' : ''} Missing`,
          `Please attach: ${missingDocs.slice(0, 2).map(d => d.name).join(', ')}${missingDocs.length > 2 ? ' and more' : ''}.`,
          'warning'
        );
        return;
      }
      const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

      completeAccountOnboarding(activeUserId, {
        name: fullName || currentUser?.name || 'Business Hirer',
        role: 'client',
        title: clDesignation,
        bio: `${clCompanyName} - Verified enterprise hirer on SCALIA Freelancing Platform. Authorized for corporate payment vault operations.`,
        location: `${clCity}, ${clState}`,
        state: clState,
        phone: verifiedMobile || clPhone,
        phoneVerified: !!verifiedMobile,
        termsAcceptedAt: new Date().toISOString(),
        termsVersion: 'v1',
        companyName: clCompanyName.trim(),
        companySize: clCompanySize,
        industry: clIndustry,
        companyWebsite: clWebsite,
        businessType: clBusinessType,
        cinNumber: (clBusinessType === 'company' || clBusinessType === 'llp') ? clCin.toUpperCase().trim() : undefined,
        gstNumber: clGstin.toUpperCase().trim() || undefined,
        panNumber: clSignatoryPan.toUpperCase().trim(),
        financialYearTurnover: clTurnover.trim(),
        auditReportStatus: 'Audited',
        billingAddress: clBillingAddress.trim(),
        bankVerified: false,
        kycCompletedAlertSeen: false,
        kycStatus: 'pending',
        documentsSubmitted: true,
        kycDocuments: clientDocs.map(d => {
          const f = clDocFiles[d.id];
          return f
            ? { ...d, fileName: f.name, fileSize: f.size, uploadedAt: today, status: 'pending' as const, rejectionReason: undefined }
            : { ...d, status: 'pending' as const };
        }),
        documentFiles: Object.values(clDocFiles).map(f => ({ name: f.name, type: 'Business proof document', size: f.size }))
      });

      showToast(
        'Company Profile Created & KYC Submitted',
        'Business registration submitted for KYC. Once KYC is completed, verify your corporate bank via ₹1 transaction.',
        'info'
      );
      onClose();
      navigate('dashboard-client');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-lg max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Single-Color Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-slate-900 flex items-center justify-center text-white font-black text-xs tracking-tight shrink-0">
              SC
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  SCALIA
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Freelancing Platform
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {pendingLoginUser
                  ? 'OTP Verification'
                  : authMode === 'login'
                  ? 'Sign in to your account'
                  : `Account Creation (Step ${signupStep} of 3)`}
              </p>
            </div>
          </div>

          <button 
            type="button" 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* MODE 1: UNIFIED LOGIN -> MINIMAL OTP WINDOW -> AUTO DASHBOARD REDIRECT   */}
        {/* ========================================================================= */}
        {authMode === 'login' && (
          <div className="p-6 space-y-5 bg-white">
            {pendingLoginUser ? (
              /* MINIMAL OTP WINDOW — ONLY MOBILE OTP OR EMAIL OTP INPUT, NO EXTRA DETAILS */
              <form onSubmit={handleVerifyLoginOtp} className="space-y-4 text-xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Enter OTP</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter the 4-digit Mobile OTP or Email OTP sent to your registered contact.
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Mobile OTP or Email OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={otpInput}
                    onChange={(e) => {
                      const next = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setOtpInput(next);
                      setOtpError('');
                      if (next.length === 4) {
                        void verifyLoginOtpCode(next);
                      }
                    }}
                    placeholder="Enter 4-digit OTP"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-center text-base font-mono tracking-[0.45em] bg-white focus:border-indigo-500 focus:outline-hidden"
                    autoFocus
                  />
                </div>

                {otpError && (
                  <div className="p-2.5 border border-rose-300 rounded-md text-rose-700 font-medium text-[11px] bg-white flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{otpError}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingLoginUser(null);
                      setOtpInput('');
                      setOtpError('');
                    }}
                    className="font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    disabled={otpBusy || otpResendTimer > 0}
                    onClick={handleSendOrResendLoginOtp}
                    className="font-semibold text-indigo-600 hover:text-indigo-800 disabled:text-slate-400"
                  >
                    {otpResendTimer > 0 ? `Resend OTP (${otpResendTimer}s)` : 'Resend OTP'}
                  </button>
                </div>

                  <button
                  type="submit"
                  disabled={otpBusy || otpInput.length < 4}
                  className="w-full py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors disabled:opacity-50"
                >
                  {otpBusy ? 'Verifying...' : 'Verify'}
                </button>
              </form>
            ) : showGoogleEmailStep ? (
              <form onSubmit={handleGoogleEmailSubmit} className="space-y-4 text-xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Continue with Google</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enter your Google email address to sign in or create an account.
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Google Email Address</label>
                  <input
                    type="email"
                    required
                    value={googleEmailInput}
                    onChange={(e) => setGoogleEmailInput(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Full Name (if new account)</label>
                  <input
                    type="text"
                    value={googleNameInput}
                    onChange={(e) => setGoogleNameInput(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowGoogleEmailStep(false)}
                    className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
                  >
                    Continue
                  </button>
                </div>
              </form>
            ) : (
              /* INITIAL LOGIN SCREEN (EMAIL / MOBILE / GOOGLE) */
              <>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Sign in to SCALIA</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enter your account details to continue.
                  </p>
                </div>

                {/* Channel Switcher: Email / ID vs Mobile Number */}
                <div className="grid grid-cols-2 gap-1.5 p-1 border border-slate-200 rounded-md bg-white">
                  <button
                    type="button"
                    onClick={() => setLoginChannel('email')}
                    className={`py-2 px-3 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors ${
                      loginChannel === 'email'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email / SCALIA ID</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginChannel('mobile')}
                    className={`py-2 px-3 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors ${
                      loginChannel === 'mobile'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile Number</span>
                  </button>
                </div>

                {/* Credentials Form */}
                <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                  {loginChannel === 'email' ? (
                    <>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">
                          Email Address or SCALIA ID
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="Enter your registered email"
                            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1.5">Password</label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your account password"
                            className="w-full pl-9 pr-10 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1.5">
                        Registered Mobile Number (+91)
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-2.5 border border-slate-300 rounded-md text-xs font-mono text-slate-600 bg-white">
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          required
                          maxLength={10}
                          value={loginMobileInput}
                          onChange={(e) => setLoginMobileInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="Enter 10-digit mobile number"
                          className="flex-1 px-3 py-2.5 border border-slate-300 rounded-md text-xs font-mono bg-white focus:border-indigo-500 focus:outline-hidden"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>

                <div className="relative flex items-center justify-center">
                  <div className="border-t border-slate-200 w-full"></div>
                  <span className="bg-white px-3 text-[10px] text-slate-400 shrink-0 font-semibold uppercase tracking-wider">
                    Or continue with
                  </span>
                </div>

                {/* Google Sign In */}
                <button
                  type="button"
                  onClick={handleGoogleAuthClick}
                  className="w-full py-2.5 px-4 rounded-md border border-slate-300 hover:bg-slate-50 bg-white text-slate-800 text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {/* Bottom Switch to Sign Up Flow */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                  <span>Don&apos;t have a SCALIA account yet?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setSignupStep(1);
                      setSignupOtpStage(false);
                      setIntroStage('how');
                    }}
                    className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Create an Account</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODE 2: STAGED ONBOARDING (SIGN UP + MOBILE OTP -> ROLE -> KYC)           */}
        {/* ========================================================================= */}
        {authMode === 'signup' && (
          <div className="p-6 space-y-5 bg-white">
            {/* Step Progress Tracker (Crisp Rectangular Steps) */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs">
              {[
                { num: 1, label: 'Account & Mobile' },
                { num: 2, label: 'Select Role' },
                { num: 3, label: 'KYC & Documents' }
              ].map((stepItem, idx) => (
                <React.Fragment key={stepItem.num}>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold border ${
                      signupStep > stepItem.num
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : signupStep === stepItem.num
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-400 border-slate-300'
                    }`}>
                      {signupStep > stepItem.num ? '✓' : stepItem.num}
                    </div>
                    <span className={`text-xs font-semibold ${signupStep === stepItem.num ? 'text-slate-900' : 'text-slate-500'}`}>
                      {stepItem.label}
                    </span>
                  </div>
                  {idx < 2 && <div className="flex-1 h-px bg-slate-200 mx-2.5" />}
                </React.Fragment>
              ))}
            </div>

            {/* ------------------------------------------------------------- */}
            {/* STAGE 1: ACCOUNT CREDENTIALS                                  */}
            {/* ------------------------------------------------------------- */}
            {signupStep === 1 && !signupOtpStage && (
              <form onSubmit={handleStep1Submit} className="space-y-3.5 text-xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Create your SCALIA account</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enter your name, email, mobile number, and password to continue.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    handleGoogleAuthClick();
                  }}
                  className="w-full py-2.5 px-4 rounded-md border border-slate-300 hover:bg-slate-50 bg-white text-slate-800 text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="relative flex items-center justify-center">
                  <div className="border-t border-slate-200 w-full"></div>
                  <span className="bg-white px-3 text-[10px] text-slate-400 shrink-0 uppercase font-semibold">
                    Or register with Email &amp; Mobile
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Legal Name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Mobile Number (+91)</label>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-2 border border-slate-300 rounded-md text-xs font-mono text-slate-600 bg-white">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={10}
                        value={signupMobile}
                        onChange={(e) => setSignupMobile(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit mobile number"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs font-mono bg-white focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Choose Password</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-9 pr-9 py-2 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {signupOtpError && (
                  <div className="p-2.5 border border-rose-300 rounded-md text-rose-700 text-[11px] font-medium">
                    {signupOtpError}
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={signupOtpBusy}
                    className="w-full py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <span>{signupOtpBusy ? 'Please wait...' : 'Continue'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                  <span>Already have an account?</span>
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    Log In instead
                  </button>
                </div>
              </form>
            )}

            {/* STAGE 1B: MINIMAL SIGNUP OTP VERIFICATION */}
            {signupStep === 1 && signupOtpStage && (
              <form onSubmit={handleVerifySignupOtp} className="space-y-4 text-xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Enter OTP</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enter the 4-digit Mobile OTP or Email OTP sent to your registered contact.
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">
                    Mobile OTP or Email OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={signupOtpCode}
                    onChange={(e) => {
                      const next = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setSignupOtpCode(next);
                      setSignupOtpError('');
                      if (next.length === 4) {
                        void verifySignupOtpCode(next);
                      }
                    }}
                    placeholder="Enter 4-digit OTP"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-center text-base font-mono tracking-[0.45em] bg-white focus:border-indigo-500 focus:outline-hidden"
                    autoFocus
                  />
                </div>

                {signupOtpError && (
                  <div className="p-2.5 border border-rose-300 rounded-md text-rose-700 text-[11px] font-medium">
                    {signupOtpError}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSignupOtpStage(false)}
                    className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={signupOtpBusy || signupOtpCode.length < 4}
                    className="flex-1 py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors disabled:opacity-50"
                  >
                    {signupOtpBusy ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
              </form>
            )}

            {/* ------------------------------------------------------------- */}
            {/* STAGE 2: ROLE SELECTION (FREELANCER vs CLIENT TRACK)          */}
            {/* ------------------------------------------------------------- */}
            {signupStep === 2 && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Choose your account type</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select how you want to participate in SCALIA Freelancing Platform. Required compliance and documents will be customized in the next step.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Freelancer Selection Card */}
                  <div
                    onClick={() => setSelectedRole('freelancer')}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      selectedRole === 'freelancer'
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900">Freelancer Account</h4>
                          {selectedRole === 'freelancer' && (
                            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          Work on vetted projects, submit milestone code/deliverables, and receive instant UPI payouts.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-200/80 space-y-1 text-[10px] text-slate-500">
                      <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                        <span>5-Star Verified Client Ratings &amp; Reviews</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span>• Instant UPI & Bank Milestone Payouts</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span>• Zero bid fee & direct task claiming</span>
                      </div>
                    </div>
                  </div>

                  {/* Client Selection Card */}
                  <div
                    onClick={() => setSelectedRole('client')}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      selectedRole === 'client'
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        <Building className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-slate-900">Client / Hirer Account</h4>
                          {selectedRole === 'client' && (
                            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          Hire top Indian engineers & designers, create contracts, and hold funds safely in Project Vault.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-200/80 space-y-1 text-[10px] text-slate-500">
                      <div className="flex items-center gap-1.5 text-emerald-900 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Project Vault™ RBI Nodal Protection</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span>• 0% Platform Fee for Hirers</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <span>• Section 194-O TDS & GST Invoicing</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSignupStep(1)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStep2Submit}
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <span>Continue to {selectedRole === 'freelancer' ? 'Freelancer' : 'Client'} Verification Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------- */}
            {/* STAGE 3: DOCUMENT SUBMISSION & PERSONAL DETAILS                */}
            {/* ------------------------------------------------------------- */}
            {signupStep === 3 && introStage !== 'done' && (
              <OnboardingIntro
                stage={introStage}
                role={selectedRole === 'client' ? 'client' : 'freelancer'}
                freelancerFeePercent={platformSettings.freelancerFeePercent}
                clientFeePercent={platformSettings.clientFeePercent}
                tdsPercent={platformSettings.tdsPercent}
                gstPercent={platformSettings.gstPercent}
                onBack={() => (introStage === 'pricing' ? setIntroStage('how') : setSignupStep(2))}
                onNext={() => setIntroStage(introStage === 'how' ? 'pricing' : 'done')}
              />
            )}

            {signupStep === 3 && introStage === 'done' && (
              <form onSubmit={handleStep3FinalSubmit} className="space-y-4 text-xs max-h-[65vh] overflow-y-auto pr-1">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700">
                      {selectedRole === 'freelancer' ? 'Freelancer Verification' : 'Client Verification'}
                    </span>
                    <span className="text-[11px] text-slate-400">KYC & Compliance Step</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    {selectedRole === 'freelancer' 
                      ? 'Submit Personal Details & Identity Documents' 
                      : 'Submit Organization Details & Tax Information'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Required for RBI-regulated nodal protected accounts, milestone payouts, and Form 16A TDS compliance.
                  </p>
                </div>

                {/* ---------------------------------- */}
                {/* BRANCH A: FREELANCER ONBOARDING   */}
                {/* ---------------------------------- */}
                {selectedRole === 'freelancer' && (
                  <div className="space-y-3.5">
                    {/* Professional Title & Experience */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Professional Title</label>
                        <input
                          type="text"
                          required
                          value={flTitle}
                          onChange={(e) => setFlTitle(e.target.value)}
                          placeholder="e.g. Senior Full-Stack Engineer"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Experience Level</label>
                        <select
                          value={flExperience}
                          onChange={(e) => setFlExperience(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                        >
                          <option>Junior (1-2 yrs)</option>
                          <option>Mid-Level (3-5 yrs)</option>
                          <option>Senior (6-8 yrs)</option>
                          <option>Lead / Principal Architect (8+ yrs)</option>
                        </select>
                      </div>
                    </div>

                    {/* Location & Hourly Rate */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">City</label>
                        <input
                          type="text"
                          required
                          value={flCity}
                          onChange={(e) => setFlCity(e.target.value)}
                          placeholder="e.g. Bengaluru"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">State</label>
                        <input
                          type="text"
                          required
                          value={flState}
                          onChange={(e) => setFlState(e.target.value)}
                          placeholder="e.g. Karnataka"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Hourly Rate (₹)</label>
                        <input
                          type="number"
                          required
                          value={flHourlyRate}
                          onChange={(e) => setFlHourlyRate(e.target.value)}
                          placeholder="2200"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    {/* Skills Tag Selector */}
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Core Tech Skills</label>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {['React', 'TypeScript', 'Node.js', 'Python', 'Tailwind CSS', 'PostgreSQL', 'Flutter', 'UI/UX Design', 'GenAI / LLM', 'Next.js'].map(skill => (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => toggleSkill(skill)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-mono transition-colors ${
                              flSkills.includes(skill)
                                ? 'bg-indigo-600 text-white font-semibold'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {flSkills.includes(skill) ? `✓ ${skill}` : `+ ${skill}`}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customSkillInput}
                          onChange={(e) => setCustomSkillInput(e.target.value)}
                          onKeyDown={handleAddCustomSkill}
                          placeholder="Add custom skill and press Enter"
                          className="flex-1 p-2 border border-slate-300 rounded-lg text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomSkill}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Freelancer Statutory Verification (PAN, Aadhaar, Mobile Linking only — Bank added post-KYC) */}
                    <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-3.5">
                      <div className="flex items-center justify-between pb-1.5 border-b border-indigo-200/60">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                          <ShieldCheck className="w-4 h-4 text-indigo-600" />
                          <span>Freelancer Statutory Verification (3 Required Documents Only)</span>
                        </div>
                        <span className="text-[10px] font-semibold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
                          No Bank Needed Yet
                        </span>
                      </div>

                      <div className="text-[11px] text-indigo-800 bg-indigo-100/60 p-2 rounded-lg flex items-start gap-1.5 leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Strict statutory mandate:</strong> Submit your <strong>PAN Card, Aadhaar Card, and Aadhaar-linked mobile verification</strong> now. Once your KYC is approved, you will be prompted on your dashboard to add and verify your bank account via a ₹1 transaction.
                        </span>
                      </div>

                      {/* PAN Card & Aadhaar */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            1. PAN Card Number (Income Tax Dept) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={10}
                            value={flPanNumber}
                            onChange={(e) => setFlPanNumber(e.target.value.toUpperCase())}
                            placeholder="ABCPS1234F"
                            className="w-full p-2 border border-slate-300 rounded-lg text-xs font-mono uppercase bg-white focus:ring-1 focus:ring-indigo-500"
                          />
                          <p className="text-[10px] text-slate-500 mt-0.5">Required for Section 194-O (1% TDS) compliance.</p>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            2. Aadhaar Card (UIDAI 12 Digits) *
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              required
                              value={flAadhaarNumber}
                              onChange={(e) => setFlAadhaarNumber(e.target.value)}
                              placeholder="5432-8765-9012"
                              className="w-full p-2 border border-slate-300 rounded-lg text-xs font-mono bg-white focus:ring-1 focus:ring-indigo-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setIsAadhaarDigiVerified(true);
                                showToast('DigiLocker Verified', 'Aadhaar verified securely via Sandbox UIDAI API', 'success');
                              }}
                              className={`px-2.5 py-1 text-[10px] font-semibold rounded-lg shrink-0 flex items-center gap-1 ${
                                isAadhaarDigiVerified 
                                  ? 'bg-emerald-600 text-white' 
                                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                              }`}
                            >
                              {isAadhaarDigiVerified ? '✓ Verified' : 'Verify'}
                            </button>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5">Instant DigiLocker sandbox authorization.</p>
                        </div>
                      </div>

                      {/* Aadhaar-Linked Mobile Verification */}
                      <div className="bg-white p-3 rounded-xl border border-indigo-200">
                        <label className="block text-xs font-semibold text-slate-800 mb-1">
                          3. Aadhaar-Linked Mobile Verification *
                        </label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <div className="relative flex-1">
                            <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              required
                              value={flAadhaarLinkedPhone}
                              onChange={(e) => {
                                setFlAadhaarLinkedPhone(e.target.value);
                                setIsFlMobileLinked(false);
                              }}
                              placeholder="+91 98765 43210"
                              className="w-full pl-8 pr-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono bg-white focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={isVerifyingOtp}
                            onClick={() => {
                              setIsVerifyingOtp(true);
                              setTimeout(() => {
                                setIsVerifyingOtp(false);
                                setIsFlMobileLinked(true);
                                showToast('Aadhaar Mobile Linked', 'UIDAI OTP verified. Phone number officially linked to Aadhaar.', 'success');
                              }, 750);
                            }}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 flex items-center justify-center gap-1.5 transition-colors ${
                              isFlMobileLinked
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                            }`}
                          >
                            {isFlMobileLinked ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>OTP Linked ✓</span>
                              </>
                            ) : isVerifyingOtp ? (
                              <span>Sending OTP...</span>
                            ) : (
                              <span>Verify via UIDAI OTP</span>
                            )}
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">Must match the registered phone number in UIDAI database.</p>
                      </div>

                      {/* Post-KYC Bank Verification Note */}
                      <div className="bg-white p-3 rounded-xl border border-indigo-200/80 flex items-start gap-2 text-[11px] text-slate-600">
                        <Landmark className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-slate-800">Bank Account Verification unlocks after KYC:</strong> Once your KYC status is verified, a <em>Verify Your Bank</em> icon will appear on your Freelancer Dashboard to add your bank details and verify via a ₹1 transaction.
                        </span>
                      </div>

                      {/* File Upload Simulator */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Scanned Identity Document Attachment (PAN & Aadhaar Scan)
                        </label>
                        <div className="border border-dashed border-indigo-300 rounded-lg p-2.5 bg-white text-center flex items-center justify-between">
                          <span className="text-[11px] text-slate-600 truncate">
                            {uploadedDocName || 'PAN_Aadhaar_Identity_Pack.pdf'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setUploadedDocName('Freelancer_Identity_Pack.pdf');
                              showToast('Document Attached', 'PAN and Aadhaar identity scan attached for KYC audit.', 'success');
                            }}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded text-[10px] shrink-0"
                          >
                            {uploadedDocName ? 'Attached ✓' : 'Upload File'}
                          </button>
                        </div>
                      </div>

                      {/* TDS Checkbox */}
                      <div className="pt-1">
                        <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-700">
                          <input
                            type="checkbox"
                            checked={flTdsAccepted}
                            onChange={(e) => setFlTdsAccepted(e.target.checked)}
                            className="mt-0.5 rounded text-indigo-600"
                          />
                          <span>
                            I confirm compliance with Section 194-O (1% TDS on e-commerce payouts). SCALIA will generate quarterly Form 16A certificates automatically.
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------------------------------- */}
                {/* BRANCH B: CLIENT ONBOARDING        */}
                {/* ---------------------------------- */}
                {selectedRole === 'client' && (
                  <div className="space-y-3.5">
                    {/* Header banner explaining client documentation */}
                    <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                      <div className="flex items-center justify-between pb-1 mb-1.5 border-b border-emerald-200/60">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                          <Building2 className="w-4 h-4 text-emerald-700" />
                          <span>Client Corporate Verification (All Business & Financial Documents Required)</span>
                        </div>
                        <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          Commercial Entity
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-800 leading-relaxed">
                        Clients provide business registration & tax documents: <strong>MCA CIN, Corporate PAN, GSTIN, and Audited Financials</strong>. Bank account details are not needed right now — you will add and verify your corporate bank via a ₹1 transaction after KYC is completed.
                      </p>
                    </div>

                    {/* Business Type: decides which business proof documents are required */}
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Business Type *</label>
                      <select
                        value={clBusinessType}
                        onChange={(e) => { setClBusinessType(e.target.value as 'proprietorship' | 'partnership' | 'llp' | 'company'); setClDocFiles({}); }}
                        className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                      >
                        <option value="proprietorship">Proprietorship (Udyam / Shop Act, GST optional)</option>
                        <option value="partnership">Partnership Firm (Partnership Deed + Firm Registration)</option>
                        <option value="llp">LLP (LLPIN + LLP Agreement)</option>
                        <option value="company">Private / Public Limited Company (CIN, MOA / AOA)</option>
                      </select>
                      <p className="text-[10px] text-slate-500 mt-0.5">The documents you must upload below depend on this choice.</p>
                    </div>

                    {/* Company Name & Designation */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Company / Organization Legal Name *</label>
                        <input
                          type="text"
                          required
                          value={clCompanyName}
                          onChange={(e) => setClCompanyName(e.target.value)}
                          placeholder="e.g. Nexus Retail Technologies Pvt Ltd"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Authorized Signatory Designation *</label>
                        <input
                          type="text"
                          required
                          value={clDesignation}
                          onChange={(e) => setClDesignation(e.target.value)}
                          placeholder="e.g. Founder & CTO / Managing Director"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    {/* Industry & Team Size */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Industry Sector</label>
                        <input
                          type="text"
                          required
                          value={clIndustry}
                          onChange={(e) => setClIndustry(e.target.value)}
                          placeholder="e.g. E-Commerce / SaaS / FinTech"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Company Size</label>
                        <select
                          value={clCompanySize}
                          onChange={(e) => setClCompanySize(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                        >
                          <option>1-10 employees (Startup)</option>
                          <option>11-50 employees (Growth)</option>
                          <option>51-200 employees (Scale-up)</option>
                          <option>200+ employees (Enterprise)</option>
                        </select>
                      </div>
                    </div>

                    {/* City & Official Website */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Registered Business City</label>
                        <input
                          type="text"
                          required
                          value={clCity}
                          onChange={(e) => setClCity(e.target.value)}
                          placeholder="e.g. Mumbai, Maharashtra"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-700 mb-1">Company Website</label>
                        <input
                          type="url"
                          required
                          value={clWebsite}
                          onChange={(e) => setClWebsite(e.target.value)}
                          placeholder="https://nexusretail.in"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    {/* Statutory Business Registration Forms (CIN, PAN, GSTIN, Financials) */}
                    <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                        <FileCheck2 className="w-4 h-4 text-emerald-700" />
                        <span>Business Registration & Statutory Tax Forms</span>
                      </div>

                      {/* CIN & Entity PAN */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(clBusinessType === 'company' || clBusinessType === 'llp') && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            1. {clBusinessType === 'llp' ? 'LLPIN (MCA)' : 'MCA Corporate Identity Number (CIN)'} *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={21}
                            value={clCin}
                            onChange={(e) => setClCin(e.target.value.toUpperCase())}
                            placeholder="U72900MH2021PTC368912"
                            className="w-full p-2 border border-slate-300 rounded-lg text-xs font-mono uppercase bg-white"
                          />
                          <p className="text-[10px] text-slate-500 mt-0.5">Ministry of Corporate Affairs (MCA 21) registered entity.</p>
                        </div>
                        )}

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            2. Corporate Entity PAN (10 Characters) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={10}
                            value={clSignatoryPan}
                            onChange={(e) => setClSignatoryPan(e.target.value.toUpperCase())}
                            placeholder="AABCS9912C"
                            className="w-full p-2 border border-slate-300 rounded-lg text-xs font-mono uppercase bg-white"
                          />
                          <p className="text-[10px] text-slate-500 mt-0.5">Entity PAN for B2B tax compliance and payment ledger.</p>
                        </div>
                      </div>

                      {/* GSTIN & Financial Turnover */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            3. GSTIN (15 Characters) {clBusinessType === 'proprietorship' ? '(optional)' : '*'}
                          </label>
                          <input
                            type="text"
                            required={clBusinessType !== 'proprietorship'}
                            maxLength={15}
                            value={clGstin}
                            onChange={(e) => setClGstin(e.target.value.toUpperCase())}
                            placeholder="27AABCS9912C1Z8"
                            className="w-full p-2 border border-slate-300 rounded-lg text-xs font-mono uppercase bg-white"
                          />
                          <p className="text-[10px] text-slate-500 mt-0.5">For B2B input tax credit (ITC) and GST tax invoices.</p>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            4. Annual Turnover & Financial Statements {clBusinessType === 'company' ? '*' : '(optional)'}
                          </label>
                          <input
                            type="text"
                            required={clBusinessType === 'company'}
                            value={clTurnover}
                            onChange={(e) => setClTurnover(e.target.value)}
                            placeholder="e.g. ₹14.2 Crore (FY23-24 Audited)"
                            className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                          />
                          <p className="text-[10px] text-slate-500 mt-0.5">Audited Balance Sheet & P&L / ITR-V filed with CBDT.</p>
                        </div>
                      </div>

                      {/* Billing Address */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          5. Registered Office & Billing Address (For Tax Invoices) *
                        </label>
                        <input
                          type="text"
                          required
                          value={clBillingAddress}
                          onChange={(e) => setClBillingAddress(e.target.value)}
                          placeholder="Plot 42, Bandra Kurla Complex, Mumbai, MH - 400051"
                          className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                        />
                      </div>
                    </div>

                    {/* Post-KYC Corporate Bank Verification Info */}
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2 text-[11px] text-slate-600">
                      <Landmark className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-800">Corporate Bank Verification unlocks after KYC:</strong> Once your KYC is approved, a <em>Verify Your Bank</em> icon will appear on your Client Dashboard to link and verify your bank account via a ₹1 transaction.
                      </span>
                    </div>

                    {/* Business Proof Documents: one file per required document */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        6. Business Proof Documents (attach every document marked *)
                      </label>
                      {buildClientDocs().map(d => {
                        const f = clDocFiles[d.id];
                        return (
                          <div key={d.id} className="flex items-center justify-between gap-2 p-2 bg-white border border-slate-200 rounded-lg">
                            <div className="min-w-0">
                              <div className="text-[11px] font-semibold text-slate-800">
                                {d.name} {d.required ? <span className="text-rose-600">*</span> : <span className="text-slate-400">(optional)</span>}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {f ? `Attached: ${f.name} (${f.size})` : 'No file attached'}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <label className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded text-[10px] cursor-pointer">
                                {f ? 'Replace' : 'Choose file'}
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setClDocFiles(prev => ({ ...prev, [d.id]: { name: file.name, size: `${Math.max(0.1, file.size / 1024 / 1024).toFixed(1)} MB` } }));
                                    }
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => setClDocFiles(prev => ({ ...prev, [d.id]: { name: `${d.category}_demo_scan.pdf`, size: '1.2 MB' } }))}
                                className="px-1.5 py-1 text-[10px] text-slate-500 hover:text-slate-800 underline"
                              >
                                Use demo file
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      <p className="text-[10px] text-slate-500">Demo app: only the file name is saved, the file itself is not stored.</p>
                    </div>
                  </div>
                )}

                {/* Final consent */}
                <label className="flex items-start gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[11px] text-slate-700 leading-relaxed">
                    I have read how SCALIA works and the Pricing &amp; Fees ({selectedRole === 'client'
                      ? `${platformSettings.clientFeePercent}% client fee`
                      : `${platformSettings.freelancerFeePercent}% platform fee and ${platformSettings.tdsPercent}% TDS`}). I agree to the Terms of Service and the Privacy Policy, and I allow SCALIA to verify my details and documents to create my account.
                  </span>
                </label>

                {/* Step 3 Action Buttons */}
                <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSignupStep(2)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change Role</span>
                  </button>

                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs group"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Submit Documents & Complete Registration</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Global Security Disclaimer Footer */}
        <div className="px-6 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-Bit Encrypted Statutory Storage</span>
          </div>
          <span>RBI Nodal Compliance · Section 194-O</span>
        </div>
      </div>

      <MobileOtpPopup
        isOpen={showMobileOtp}
        onClose={() => setShowMobileOtp(false)}
        isMobileTaken={(digits) => registeredUsers.some(u =>
          u.id !== currentUser?.id && u.phoneVerified && (u.phone || '').replace(/\D/g, '').slice(-10) === digits
        )}
        onVerified={(mobile) => {
          setVerifiedMobile(mobile);
          setFlPhone(mobile);
          setFlAadhaarLinkedPhone(mobile);
          setClPhone(mobile);
          setShowMobileOtp(false);
          showToast('Mobile Number Verified', `${mobile} is verified.`, 'success');
        }}
      />
    </div>
  );
};