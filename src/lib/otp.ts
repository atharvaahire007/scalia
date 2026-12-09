// OTP settings.
// 'demo' = no SMS, 4-digit OTP fallback.
// 'sms'  = real 4-digit SMS OTP through the Supabase Edge Function "otp" (Message Central).
export const OTP_MODE: 'demo' | 'sms' = 'sms';
export const DEMO_OTP = '1234';

// Public values (same as in supabase.ts), safe to keep in the app.
const SUPABASE_URL = 'https://aqrovmchteluqfhurerm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_pyjT45br9H_lx2OMp5wFXw_lpYVL1Yp';

async function callOtpFunction(payload: Record<string, string>): Promise<{ ok: boolean; verificationId?: string; error?: string }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`
      },
      body: JSON.stringify(payload)
    });
    if (res.status === 404) return { ok: false, error: 'OTP service is not deployed yet.' };
    if (res.status === 401) return { ok: false, error: 'OTP service rejected the request (turn off JWT verification for the function).' };
    const data = await res.json();
    return data;
  } catch {
    return { ok: false, error: 'Could not reach the OTP service. Check your internet and try again.' };
  }
}

export const sendSmsOtp = (mobile: string) => callOtpFunction({ action: 'send', mobile });

export const verifySmsOtp = (mobile: string, verificationId: string, code: string) =>
  callOtpFunction({ action: 'verify', mobile, verificationId, code });