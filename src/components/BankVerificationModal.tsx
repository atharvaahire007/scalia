import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  QrCode,
  Building2,
  IndianRupee,
  Loader2,
  Lock,
  Copy,
  Check
} from 'lucide-react';

interface BankVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Yes Bank'
];

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', handle: '@okaxis' },
  { id: 'phonepe', label: 'PhonePe', handle: '@ybl' },
  { id: 'paytm', label: 'Paytm UPI', handle: '@paytm' },
  { id: 'bhim', label: 'BHIM UPI', handle: '@upi' }
];

const UPI_HANDLE_BANK_MAP: Record<string, string> = {
  okaxis: 'Axis Bank (UPI)',
  okhdfcbank: 'HDFC Bank (UPI)',
  okicici: 'ICICI Bank (UPI)',
  oksbi: 'State Bank of India (UPI)',
  ybl: 'Yes Bank / PhonePe (UPI)',
  ibl: 'ICICI Bank / PhonePe (UPI)',
  axl: 'Axis Bank / PhonePe (UPI)',
  paytm: 'Paytm Payments Bank (UPI)',
  icici: 'ICICI Bank (UPI)',
  hdfcbank: 'HDFC Bank (UPI)',
  axisbank: 'Axis Bank (UPI)',
  kotak: 'Kotak Mahindra Bank (UPI)',
  upi: 'NPCI BHIM Linked Bank (UPI)'
};

const IFSC_BANK_MAP: Record<string, string> = {
  HDFC: 'HDFC Bank · Main Commercial Branch',
  ICIC: 'ICICI Bank · Corporate Clearing Branch',
  SBIN: 'State Bank of India · Core Banking Branch',
  UTIB: 'Axis Bank · Digital Banking Branch',
  KKBK: 'Kotak Mahindra Bank · Nodal Branch',
  YESB: 'Yes Bank · Settlement Branch',
  PUNB: 'Punjab National Bank · RTGS Branch',
  BARB: 'Bank of Baroda · Core Branch',
  CNRB: 'Canara Bank · Commercial Branch',
  IDFB: 'IDFC FIRST Bank · Digital Branch'
};

type VerifyStep = 'choose' | 'upi_form' | 'bank_form' | 'payment' | 'processing' | 'success';

export const BankVerificationModal: React.FC<BankVerificationModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, verifyUserBankAccount, showToast } = useApp();

  const isClient = currentUser?.role === 'client';

  const [step, setStep] = useState<VerifyStep>('choose');
  const [selectedMethod, setSelectedMethod] = useState<'UPI' | 'IMPS'>('UPI');
  const [selectedUpiApp, setSelectedUpiApp] = useState<string>('gpay');

  const [accountHolderName, setAccountHolderName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountType, setAccountType] = useState<'savings' | 'current'>(isClient ? 'current' : 'savings');
  const [upiId, setUpiId] = useState('');

  const [processingStage, setProcessingStage] = useState(0);
  const [verificationResult, setVerificationResult] = useState<{ utr: string; referenceId: string } | null>(null);
  const [copiedUtr, setCopiedUtr] = useState(false);

  useEffect(() => {
    if (isOpen && currentUser) {
      setAccountHolderName(
        currentUser.accountHolderName ||
          (currentUser.role === 'client' && currentUser.companyName
            ? currentUser.companyName
            : currentUser.name) ||
          ''
      );
      setBankName(currentUser.bankName || '');
      setAccountNumber(currentUser.bankAccount || '');
      setConfirmAccountNumber(currentUser.bankAccount || '');
      setIfscCode(currentUser.ifscCode || '');
      setAccountType(currentUser.accountType || (currentUser.role === 'client' ? 'current' : 'savings'));
      setUpiId(currentUser.upiId || '');
      setProcessingStage(0);
      setCopiedUtr(false);

      if (currentUser.bankVerified && (currentUser.bankAccount || currentUser.upiId)) {
        setSelectedMethod(currentUser.bankAccount ? 'IMPS' : 'UPI');
        setVerificationResult({
          utr: currentUser.bankVerificationUtr || 'UTR261209001948',
          referenceId: 'PENNY_DROP_VERIFIED'
        });
        setStep('success');
      } else {
        setVerificationResult(null);
        setStep('choose');
      }
    }
  }, [isOpen, currentUser]);

  if (!isOpen || !currentUser) return null;

  const cleanIfsc = ifscCode.trim().toUpperCase();
  const isValidIfsc = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc);
  const detectedBranch = cleanIfsc.length >= 4 ? IFSC_BANK_MAP[cleanIfsc.slice(0, 4)] : undefined;

  const cleanUpi = upiId.trim().toLowerCase();
  const upiParts = cleanUpi.split('@');
  const isValidUpi =
    upiParts.length === 2 &&
    upiParts[0].length >= 2 &&
    upiParts[1].length >= 2 &&
    !/\s/.test(cleanUpi);
  const detectedUpiBank = upiParts.length === 2 ? UPI_HANDLE_BANK_MAP[upiParts[1]] : undefined;

  const handleSelectOption = (method: 'UPI' | 'IMPS') => {
    setSelectedMethod(method);
    setStep(method === 'UPI' ? 'upi_form' : 'bank_form');
  };

  const applyUpiHandle = (handle: string) => {
    const base = (
      upiId.split('@')[0] ||
      currentUser.name.toLowerCase().replace(/[^a-z0-9]/g, '.')
    ).replace(/\.+/g, '.');
    setUpiId(`${base}${handle}`);
  };

  const handleUpiFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountHolderName.trim()) {
      showToast('Account Holder Name Required', 'Enter the account holder name matching your KYC.', 'warning');
      return;
    }
    if (!isValidUpi) {
      showToast('Valid UPI ID Required', 'Enter a valid UPI ID such as name@okaxis or company@icici.', 'warning');
      return;
    }
    setSelectedMethod('UPI');
    setStep('payment');
  };

  const handleBankFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAcc = accountNumber.replace(/\s+/g, '');
    const cleanConfirmAcc = confirmAccountNumber.replace(/\s+/g, '');

    if (!accountHolderName.trim()) {
      showToast('Account Holder Name Required', 'Enter the exact name registered with your bank.', 'warning');
      return;
    }
    if (!bankName.trim()) {
      showToast('Bank Name Required', 'Select or enter your bank name.', 'warning');
      return;
    }
    if (!/^\d{9,18}$/.test(cleanAcc)) {
      showToast('Invalid Account Number', 'Bank account number must be 9 to 18 digits.', 'warning');
      return;
    }
    if (cleanAcc !== cleanConfirmAcc) {
      showToast('Account Numbers Do Not Match', 'Ensure both account number fields match exactly.', 'warning');
      return;
    }
    if (!isValidIfsc) {
      showToast('Invalid IFSC Code', 'Enter a valid 11-character Indian IFSC code (e.g. HDFC0000240).', 'warning');
      return;
    }
    if (upiId.trim() && !upiId.includes('@')) {
      showToast('Invalid UPI ID', 'UPI ID must follow the format name@bank.', 'warning');
      return;
    }
    setSelectedMethod('IMPS');
    setStep('payment');
  };

  const handleRunOneRupeeTransaction = () => {
    setStep('processing');
    setProcessingStage(1);

    setTimeout(() => setProcessingStage(2), 550);
    setTimeout(() => setProcessingStage(3), 1150);
    setTimeout(() => {
      const resolvedBankName =
        selectedMethod === 'UPI'
          ? bankName.trim() || detectedUpiBank || 'UPI Linked Indian Bank'
          : bankName.trim();

      const res = verifyUserBankAccount({
        bankName: resolvedBankName,
        bankAccount: selectedMethod === 'IMPS' ? accountNumber.replace(/\s+/g, '') : undefined,
        ifscCode: selectedMethod === 'IMPS' ? cleanIfsc : undefined,
        accountHolderName: accountHolderName.trim(),
        accountType,
        upiId: cleanUpi || undefined,
        method: selectedMethod
      });
      setVerificationResult({ utr: res.utr, referenceId: res.referenceId });
      setStep('success');
    }, 1800);
  };

  const maskedAccount =
    accountNumber.length >= 4
      ? `${'•'.repeat(Math.max(4, accountNumber.length - 4))}${accountNumber.slice(-4)}`
      : accountNumber;

  const handleCopyUtr = () => {
    if (!verificationResult?.utr) return;
    navigator.clipboard?.writeText(verificationResult.utr).catch(() => {});
    setCopiedUtr(true);
    setTimeout(() => setCopiedUtr(false), 1800);
  };

  const activeStepNumber =
    step === 'choose' ? 1 : step === 'upi_form' || step === 'bank_form' ? 2 : 3;

  return (
    <div
      className="fixed inset-0 z-[110] overflow-y-auto bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-lg max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Single-Color Institutional Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 shrink-0">
              {selectedMethod === 'UPI' && step !== 'choose' ? (
                <QrCode className="w-4 h-4" />
              ) : (
                <Landmark className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  {step === 'success'
                    ? 'Bank & UPI Account Verified'
                    : 'Verify Bank or UPI Account'}
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-sm border border-slate-300 text-slate-700 bg-white">
                  ₹1.00 Check
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {step === 'choose'
                  ? 'Select UPI or Bank Account to complete your refundable ₹1.00 verification'
                  : isClient
                  ? 'Refundable ₹1.00 check for SCALIA Project Vault deposits & refunds'
                  : 'Refundable ₹1.00 check for instant SCALIA payout settlements'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Close bank verification modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Crisp Rectangular 3-Step Stepper */}
        {step !== 'success' && (
          <div className="px-6 py-3 bg-white border-b border-slate-200 flex items-center justify-between text-[11px]">
            {[
              { num: 1, label: 'Select Method' },
              { num: 2, label: selectedMethod === 'UPI' && step !== 'choose' ? 'UPI Details' : 'Account Details' },
              { num: 3, label: '₹1 Verification' }
            ].map((item, idx) => {
              const isCompleted = activeStepNumber > item.num;
              const isActive = activeStepNumber === item.num;
              return (
                <React.Fragment key={item.num}>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`w-5 h-5 rounded-sm flex items-center justify-center font-bold text-[10px] border ${
                        isCompleted
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : isActive
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-400 border-slate-300'
                      }`}
                    >
                      {isCompleted ? '✓' : item.num}
                    </span>
                    <span
                      className={
                        isActive
                          ? 'font-bold text-slate-900'
                          : isCompleted
                          ? 'font-semibold text-slate-700'
                          : 'font-medium text-slate-400'
                      }
                    >
                      {item.label}
                    </span>
                  </div>
                  {idx < 2 && <div className="flex-1 h-px bg-slate-200 mx-3" />}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* ============================================================= */}
        {/* STEP 1: CHOOSE VERIFICATION OPTION (UPI vs BANK ACCOUNT)      */}
        {/* ============================================================= */}
        {step === 'choose' && (
          <div className="p-6 space-y-5 text-xs bg-white">
            {/* Single-Color Status Notice */}
            <div className="p-3.5 border border-slate-200 rounded-md bg-white flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-[11px] leading-relaxed text-slate-600">
                <strong className="font-bold block text-slate-900">KYC Verification Completed</strong>
                Choose your preferred bank verification option below. The{' '}
                <strong className="text-slate-900">₹1.00 micro-transaction</strong> is 100% auto-refunded immediately.
              </div>
            </div>

            {/* Structured Method Selector Cards (Single Neutral Surface, Colored Buttons Only) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option 1: Verify via UPI (₹1) */}
              <div className="p-4 rounded-md border border-slate-200 hover:border-slate-400 bg-white flex flex-col justify-between gap-4 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center">
                      <QrCode className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 border border-slate-200 px-2 py-0.5 rounded-sm">
                      Instant · UPI
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Verify via UPI (₹1)</h4>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      Verify using your UPI ID (GPay, PhonePe, Paytm, BHIM). No account number or IFSC needed.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectOption('UPI')}
                  className="w-full py-2.5 px-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Continue with UPI</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Option 2: Verify via Bank Account (₹1 IMPS) */}
              <div className="p-4 rounded-md border border-slate-200 hover:border-slate-400 bg-white flex flex-col justify-between gap-4 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 text-slate-900 flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 border border-slate-200 px-2 py-0.5 rounded-sm">
                      IMPS / NEFT
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Verify Bank Account (₹1)</h4>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      Enter your Bank Account Number &amp; IFSC code to verify via ₹1.00 IMPS penny-drop.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectOption('IMPS')}
                  className="w-full py-2.5 px-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Enter Bank Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>₹1.00 is auto-refunded instantly after confirmation</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="font-semibold text-slate-700 hover:text-slate-900"
              >
                Do this later
              </button>
            </div>
          </div>
        )}

        {/* ============================================================= */}
        {/* STEP 2A: UPI VERIFICATION FORM (₹1 UPI)                       */}
        {/* ============================================================= */}
        {step === 'upi_form' && (
          <form onSubmit={handleUpiFormSubmit} className="p-6 space-y-4 text-xs bg-white max-h-[72vh] overflow-y-auto">
            <div>
              <label className="block font-semibold text-slate-700 mb-2">Choose UPI Provider</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {UPI_APPS.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      setSelectedUpiApp(app.id);
                      applyUpiHandle(app.handle);
                    }}
                    className={`px-3 py-2 rounded-md border text-center font-semibold text-[11px] transition-colors ${
                      selectedUpiApp === app.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {app.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                {isClient ? 'Registered Business / Signatory Name *' : 'Account Holder Name (As per Bank & KYC) *'}
              </label>
              <input
                type="text"
                required
                value={accountHolderName}
                onChange={(e) => setAccountHolderName(e.target.value)}
                placeholder="Full name registered with your UPI bank"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Enter UPI ID / VPA *</label>
              <div className="relative">
                <QrCode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value.trim())}
                  placeholder={isClient ? 'yourcompany@icici' : 'yourname@okaxis'}
                  className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-md text-xs font-mono bg-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[10px] text-slate-500 font-medium">Handles:</span>
                {['@okaxis', '@okhdfcbank', '@oksbi', '@ybl', '@paytm', '@icici'].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => applyUpiHandle(h)}
                    className="px-2 py-0.5 rounded-sm border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold transition-colors"
                  >
                    {h}
                  </button>
                ))}
              </div>

              {isValidUpi && (
                <div className="mt-2 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[11px] text-slate-800 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Valid UPI VPA · {detectedUpiBank || 'NPCI Verified Handle'}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep('choose')}
                className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Method</span>
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <span>Proceed to ₹1.00 UPI Verification</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

        {/* ============================================================= */}
        {/* STEP 2B: BANK ACCOUNT DETAILS FORM (₹1 IMPS PENNY-DROP)       */}
        {/* ============================================================= */}
        {step === 'bank_form' && (
          <form onSubmit={handleBankFormSubmit} className="p-6 space-y-4 text-xs bg-white max-h-[72vh] overflow-y-auto">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Bank Name *</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {POPULAR_BANKS.map((bank) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setBankName(bank)}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-medium border transition-colors ${
                      bankName === bank
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {bank}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. HDFC Bank, ICICI Bank, State Bank of India"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  {isClient ? 'Corporate Account Holder Name *' : 'Account Holder Name (As per PAN) *'}
                </label>
                <input
                  type="text"
                  required
                  value={accountHolderName}
                  onChange={(e) => setAccountHolderName(e.target.value)}
                  placeholder={isClient ? 'Registered Company Legal Name' : 'Full Name as per Bank & PAN'}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Account Type *</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value as 'savings' | 'current')}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-md text-xs bg-white focus:border-indigo-500 focus:outline-hidden"
                >
                  <option value="savings">Savings Account</option>
                  <option value="current">Current Account</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bank Account Number *</label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="9 to 18 digits"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-xs font-mono bg-white focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Re-enter Account Number *</label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={confirmAccountNumber}
                  onChange={(e) => setConfirmAccountNumber(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="Confirm account number"
                  className={`w-full px-3.5 py-2.5 border rounded-md text-xs font-mono bg-white focus:outline-hidden ${
                    confirmAccountNumber && confirmAccountNumber !== accountNumber
                      ? 'border-rose-400'
                      : 'border-slate-300 focus:border-indigo-500'
                  }`}
                />
                {confirmAccountNumber && confirmAccountNumber !== accountNumber && (
                  <span className="text-[10px] text-rose-600 font-medium mt-0.5 block">
                    Account numbers do not match
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">IFSC Code (11 Characters) *</label>
                <input
                  type="text"
                  required
                  maxLength={11}
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  placeholder="e.g. HDFC0000240"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-xs font-mono uppercase bg-white focus:border-indigo-500 focus:outline-hidden"
                />
                {detectedBranch ? (
                  <span className="text-[10px] text-emerald-700 font-medium mt-0.5 block">
                    ✓ {detectedBranch}
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    RBI NEFT / IMPS 11-character branch code
                  </span>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">UPI ID / VPA (Optional)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value.trim())}
                  placeholder={isClient ? 'company@icici' : 'yourname@okaxis'}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-xs font-mono bg-white focus:border-indigo-500 focus:outline-hidden"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Optional: link UPI alongside bank account
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep('choose')}
                className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Method</span>
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <span>Proceed to ₹1.00 Bank Verification</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

        {/* ============================================================= */}
        {/* STEP 3: ₹1.00 VERIFICATION SUMMARY & CONFIRMATION             */}
        {/* ============================================================= */}
        {step === 'payment' && (
          <div className="p-6 space-y-4 text-xs bg-white">
            {/* Structured Summary Table */}
            <div className="border border-slate-200 rounded-md divide-y divide-slate-200 bg-white">
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {selectedMethod === 'UPI' ? 'UPI Account Summary' : 'Bank Account Summary'}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(selectedMethod === 'UPI' ? 'upi_form' : 'bank_form')}
                  className="text-[11px] font-semibold text-indigo-600 hover:underline"
                >
                  Edit Details
                </button>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Account Holder</span>
                <span className="font-bold text-slate-900">{accountHolderName}</span>
              </div>
              {selectedMethod === 'UPI' ? (
                <>
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">UPI ID / VPA</span>
                    <span className="font-mono font-bold text-slate-900">{cleanUpi}</span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">Linked Bank</span>
                    <span className="font-semibold text-slate-900">
                      {detectedUpiBank || bankName || 'NPCI UPI Linked Bank'}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">Bank &amp; Account Type</span>
                    <span className="font-semibold text-slate-900 capitalize">
                      {bankName} ({accountType})
                    </span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">Account Number</span>
                    <span className="font-mono font-bold text-slate-900">{maskedAccount}</span>
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">IFSC Code</span>
                    <span className="font-mono font-bold text-slate-900">{cleanIfsc}</span>
                  </div>
                </>
              )}
            </div>

            {/* Clean Single-Color ₹1.00 Breakdown */}
            <div className="p-4 border border-slate-200 rounded-md bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-700 font-semibold">
                  {selectedMethod === 'UPI' ? 'UPI Ownership Check Amount' : 'IMPS Penny-Drop Amount'}
                </span>
                <span className="font-mono font-extrabold text-lg text-slate-900 tabular-nums">₹1.00</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Processing &amp; Gateway Charges</span>
                <span className="font-mono font-semibold text-slate-800">₹0.00 (Free)</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex items-center gap-2 text-[11px] text-slate-600">
                <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>
                  100% refundable ₹1.00 check via SCALIA RBI-compliant nodal sandbox. Auto-refunded immediately.
                </span>
              </div>
            </div>

            {/* Colored Primary CTA Button Only */}
            <div className="pt-1 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(selectedMethod === 'UPI' ? 'upi_form' : 'bank_form')}
                className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleRunOneRupeeTransaction}
                className="flex-1 py-2.5 px-5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <IndianRupee className="w-4 h-4" />
                <span>Pay &amp; Verify ₹1.00 via {selectedMethod === 'UPI' ? 'UPI' : 'IMPS'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ============================================================= */}
        {/* STEP 3.5: PROCESSING                                          */}
        {/* ============================================================= */}
        {step === 'processing' && (
          <div className="p-8 text-center space-y-5 bg-white">
            <div className="w-12 h-12 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-center mx-auto">
              <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Processing ₹1.00 {selectedMethod === 'UPI' ? 'UPI' : 'IMPS'} Verification
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Verifying ownership for{' '}
                <strong className="text-slate-800">{selectedMethod === 'UPI' ? cleanUpi : bankName}</strong>.
              </p>
            </div>

            <div className="max-w-sm mx-auto text-left space-y-2.5 text-xs p-4 rounded-md border border-slate-200 bg-white">
              {[
                'Connecting to NPCI / RBI Nodal Gateway...',
                `Executing ₹1.00 ${selectedMethod === 'UPI' ? 'UPI Instant' : 'IMPS Penny-Drop'} check...`,
                'Matching account holder name with SCALIA KYC...'
              ].map((label, idx) => {
                const stepNum = idx + 1;
                const done = processingStage > stepNum;
                const active = processingStage === stepNum;
                return (
                  <div key={label} className="flex items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : active ? (
                      <Loader2 className="w-4 h-4 text-indigo-600 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-sm border border-slate-300 shrink-0" />
                    )}
                    <span className={done || active ? 'text-slate-900 font-semibold' : 'text-slate-400'}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================= */}
        {/* STEP 4: VERIFIED RECEIPT                                      */}
        {/* ============================================================= */}
        {step === 'success' && (
          <div className="p-6 space-y-4 text-xs bg-white">
            <div className="flex items-start gap-3 pb-3 border-b border-slate-200">
              <div className="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {selectedMethod === 'UPI' && !accountNumber
                    ? 'UPI & Bank Account Verified (₹1.00 Refunded)'
                    : 'Bank Account Verified (₹1.00 Refunded)'}
                </h3>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  The ₹1.00 {selectedMethod === 'UPI' ? 'UPI' : 'IMPS penny-drop'} transaction succeeded. Your account is active for{' '}
                  {isClient ? 'SCALIA Project Vault deposits and refunds.' : 'instant UPI & bank withdrawals.'}
                </p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-md divide-y divide-slate-200 bg-white">
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Account Holder</span>
                <span className="font-bold text-slate-900">{accountHolderName}</span>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Verification Channel</span>
                <span className="font-semibold text-slate-900">
                  {selectedMethod === 'UPI' ? 'NPCI UPI (₹1 Instant)' : 'IMPS Penny-Drop (₹1)'}
                </span>
              </div>
              {(bankName || detectedUpiBank) && (
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Bank</span>
                  <span className="font-semibold text-slate-900">
                    {bankName || detectedUpiBank}
                    {accountNumber ? ` (${accountType === 'current' ? 'Current' : 'Savings'})` : ''}
                  </span>
                </div>
              )}
              {accountNumber && (
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Account Number</span>
                  <span className="font-mono font-bold text-slate-900">{maskedAccount}</span>
                </div>
              )}
              {cleanIfsc && (
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">IFSC Code</span>
                  <span className="font-mono font-bold text-slate-900">{cleanIfsc}</span>
                </div>
              )}
              {cleanUpi && (
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Verified UPI VPA</span>
                  <span className="font-mono font-bold text-slate-900">{cleanUpi}</span>
                </div>
              )}
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="text-slate-500">₹1.00 Verification UTR</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-bold text-slate-900">
                    {verificationResult?.utr || currentUser.bankVerificationUtr || 'UTR261209001948'}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUtr}
                    className="p-1 text-slate-500 hover:text-slate-900 border border-slate-200 rounded-sm"
                    title="Copy UTR"
                  >
                    {copiedUtr ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep('choose')}
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
              >
                Update / Switch Method
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
              >
                Done &amp; Return to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Clean Single-Color Footer */}
        <div className="px-6 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
            <span>NPCI UPI &amp; Penny-Drop · 256-Bit Encrypted</span>
          </span>
          <span className="font-mono">SCALIA RBI Nodal</span>
        </div>
      </div>
    </div>
  );
};
