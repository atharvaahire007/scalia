import React, { useEffect, useRef, useState } from 'react';
import { OTP_MODE, DEMO_OTP, sendSmsOtp, verifySmsOtp } from '../lib/otp';
import { Smartphone, X } from 'lucide-react';

interface MobileOtpPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (formattedMobile: string) => void;
  isMobileTaken?: (digits: string) => boolean;
}

type Step = 'enter' | 'otp';

const RESEND_SECONDS = 30;
const MAX_ATTEMPTS = 3;
const isSms = OTP_MODE === 'sms';

export const MobileOtpPopup: React.FC<MobileOtpPopupProps> = ({ isOpen, onClose, onVerified, isMobileTaken }) => {
  const [step, setStep] = useState<Step>('enter');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const verificationIdRef = useRef<string>('');

  useEffect(() => {
    if (!isOpen) {
      setStep('enter');
      setOtp('');
      setError('');
      setAttempts(0);
      setSecondsLeft(0);
      setBusy(false);
      verificationIdRef.current = '';
    }
  }, [isOpen]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  if (!isOpen) return null;

  const sendOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (isMobileTaken && isMobileTaken(mobile)) {
      setError('This mobile number is already registered with another account.');
      return;
    }
    setError('');
    setOtp('');
    setAttempts(0);

    if (isSms) {
      setBusy(true);
      const res = await sendSmsOtp(mobile);
      setBusy(false);
      if (!res.ok || !res.verificationId) {
        setError(res.error || 'Could not send OTP. Please try again.');
        return;
      }
      verificationIdRef.current = res.verificationId;
    }
    setSecondsLeft(RESEND_SECONDS);
    setStep('otp');
  };

  const finishVerified = () => onVerified(`+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`);

  const registerWrongAttempt = (message: string) => {
    const next = attempts + 1;
    setAttempts(next);
    if (next >= MAX_ATTEMPTS) {
      setStep('enter');
      setOtp('');
      setError('Too many wrong attempts. Please try again.');
    } else {
      setError(`${message} ${MAX_ATTEMPTS - next} attempt${MAX_ATTEMPTS - next > 1 ? 's' : ''} left.`);
    }
  };

  const verifyOtpCode = async (code: string) => {
    if (busy) return;
    if (isSms) {
      setBusy(true);
      const res = await verifySmsOtp(mobile, verificationIdRef.current, code);
      setBusy(false);
      if (res.ok) {
        finishVerified();
      } else {
        registerWrongAttempt(res.error || 'Incorrect OTP.');
      }
      return;
    }
    if (code !== DEMO_OTP) {
      registerWrongAttempt('Incorrect OTP.');
      return;
    }
    finishVerified();
  };

  const inputCls =
    'w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm bg-white focus:border-indigo-500 focus:outline-hidden tracking-wide';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">
                {step === 'enter' ? 'Mobile Number' : 'Enter OTP'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 bg-white">
          {step === 'enter' && (
            <>
              <label className="space-y-1.5 text-xs font-semibold text-slate-700 block">
                <span>Mobile Number (+91)</span>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-2.5 border border-slate-300 rounded-md text-xs font-mono bg-white text-slate-600">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={e => setMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile number"
                    className={inputCls}
                    autoFocus
                  />
                </div>
              </label>
              {error && (
                <div className="text-xs font-medium text-rose-700 border border-rose-300 rounded-md px-3 py-2 bg-white">
                  {error}
                </div>
              )}
              <button
                type="button"
                onClick={sendOtp}
                disabled={busy}
                className="w-full py-2.5 font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors disabled:opacity-50"
              >
                {busy ? 'Please wait...' : 'Continue'}
              </button>
            </>
          )}

          {step === 'otp' && (
            <>
              <p className="text-xs text-slate-600">
                Enter the 4-digit Mobile OTP or Email OTP.
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={otp}
                onChange={e => {
                  const next = e.target.value.replace(/\D/g, '').slice(0, 4);
                  setOtp(next);
                  setError('');
                  if (next.length === 4) {
                    void verifyOtpCode(next);
                  }
                }}
                placeholder="Enter 4-digit OTP"
                className={`${inputCls} text-center text-base font-mono tracking-[0.45em]`}
                autoFocus
              />
              {error && (
                <div className="text-xs font-medium text-rose-700 border border-rose-300 rounded-md px-3 py-2 bg-white">
                  {error}
                </div>
              )}
              <button
                type="button"
                onClick={() => void verifyOtpCode(otp)}
                disabled={otp.length < 4 || busy}
                className="w-full py-2.5 font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors disabled:opacity-50"
              >
                {busy ? 'Verifying...' : 'Verify'}
              </button>
              <div className="flex items-center justify-end text-xs text-slate-500 pt-1">
                {secondsLeft > 0 ? (
                  <span>Resend OTP in {secondsLeft}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={sendOtp}
                    disabled={busy}
                    className="font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};