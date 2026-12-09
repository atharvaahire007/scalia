import React from 'react';

interface OnboardingIntroProps {
  stage: 'how' | 'pricing';
  role: 'freelancer' | 'client';
  freelancerFeePercent: number;
  clientFeePercent: number;
  tdsPercent: number;
  gstPercent: number;
  onBack: () => void;
  onNext: () => void;
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

const ANIMATION_CSS = `
@keyframes ks-fade-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes ks-pop { 0% { opacity: 0; transform: scale(.85); } 60% { opacity: 1; transform: scale(1.04); } 100% { opacity: 1; transform: scale(1); } }
@keyframes ks-line { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.ks-fade-up { opacity: 0; animation: ks-fade-up .55s ease forwards; }
.ks-pop { opacity: 0; animation: ks-pop .55s ease forwards; }
.ks-line { transform-origin: top; transform: scaleY(0); animation: ks-line .5s ease forwards; }
@media (prefers-reduced-motion: reduce) {
  .ks-fade-up, .ks-pop { animation: none; opacity: 1; transform: none; }
  .ks-line { animation: none; transform: none; }
}
`;

const HOW_FREELANCER = [
  { title: 'Build your profile and complete KYC', text: 'Add your skills and verify PAN, Aadhaar and bank details. The admin team reviews them within 24 hours.' },
  { title: 'Find work', text: 'Claim fixed pay Direct Work tasks, or send proposals and SmartBids on bigger projects.' },
  { title: 'Client funds the Project Vault', text: 'The client puts the milestone amount in the Project Vault before you start, so your payment is secured.' },
  { title: 'Deliver, get approved, get paid', text: 'The client approves your work, the admin accepts the payout, and the money reaches your balance. You then request a withdrawal to your bank.' }
];

const HOW_CLIENT = [
  { title: 'Post your work', text: 'Choose Direct Work for a fixed price task, or Proposals and SmartBid auctions for bigger projects.' },
  { title: 'Pick a verified freelancer', text: 'Compare 5-star client reviews, portfolio and proposals, then hire the best fit.' },
  { title: 'Fund the Project Vault', text: 'Your money stays locked in the Project Vault. The freelancer cannot touch it until you approve the work.' },
  { title: 'Review, approve and release', text: 'Approve the delivered work. The admin accepts the payout and the freelancer is paid.' }
];

export const OnboardingIntro: React.FC<OnboardingIntroProps> = ({
  stage, role, freelancerFeePercent, clientFeePercent, tdsPercent, gstPercent, onBack, onNext
}) => {
  const steps = role === 'freelancer' ? HOW_FREELANCER : HOW_CLIENT;

  // Worked example for a 10,000 rupee milestone
  const example = 10000;
  const fee = (example * freelancerFeePercent) / 100;
  const tds = (example * tdsPercent) / 100;
  const net = example - fee - tds;
  const clientFee = (example * clientFeePercent) / 100;

  return (
    <div className="space-y-4 text-xs">
      <style>{ANIMATION_CSS}</style>

      <div className="flex items-center gap-2 ks-fade-up">
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700">
          Quick tour · {stage === 'how' ? '1 of 2' : '2 of 2'}
        </span>
      </div>

      {stage === 'how' && (
        <>
          <div className="ks-fade-up" style={{ animationDelay: '.05s' }}>
            <h3 className="text-base font-bold text-slate-900">How SCALIA works</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {role === 'freelancer' ? 'Four simple steps from sign-up to getting paid.' : 'Four simple steps from posting work to paying safely.'}
            </p>
          </div>

          <div className="relative pl-1">
            {steps.map((s, i) => (
              <div key={s.title} className="relative flex gap-3 pb-4 last:pb-0">
                {i < steps.length - 1 && (
                  <span
                    className="ks-line absolute left-[13px] top-7 bottom-0 w-0.5 bg-indigo-200"
                    style={{ animationDelay: `${0.25 + i * 0.25}s` }}
                  />
                )}
                <span
                  className="ks-pop relative z-10 w-7 h-7 shrink-0 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center"
                  style={{ animationDelay: `${0.15 + i * 0.25}s` }}
                >
                  {i + 1}
                </span>
                <div className="ks-fade-up" style={{ animationDelay: `${0.2 + i * 0.25}s` }}>
                  <div className="text-xs font-bold text-slate-900">{s.title}</div>
                  <div className="text-[11px] text-slate-600 leading-relaxed">{s.text}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {stage === 'pricing' && (
        <>
          <div className="ks-fade-up" style={{ animationDelay: '.05s' }}>
            <h3 className="text-base font-bold text-slate-900">Pricing and fees</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">No hidden charges. Here is exactly what is deducted.</p>
          </div>

          {role === 'freelancer' ? (
            <>
              <div className="grid grid-cols-3 gap-2">
                <div className="ks-pop p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-center" style={{ animationDelay: '.15s' }}>
                  <div className="text-lg font-extrabold text-indigo-700">{freelancerFeePercent}%</div>
                  <div className="text-[10px] text-slate-600">Platform fee</div>
                </div>
                <div className="ks-pop p-3 rounded-xl bg-amber-50 border border-amber-100 text-center" style={{ animationDelay: '.3s' }}>
                  <div className="text-lg font-extrabold text-amber-700">{tdsPercent}%</div>
                  <div className="text-[10px] text-slate-600">TDS (Sec 194-O)</div>
                </div>
                <div className="ks-pop p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-center" style={{ animationDelay: '.45s' }}>
                  <div className="text-lg font-extrabold text-emerald-700">₹0</div>
                  <div className="text-[10px] text-slate-600">Bid / connect cost</div>
                </div>
              </div>

              <div className="ks-fade-up p-3 rounded-xl border border-slate-200 bg-white space-y-1.5" style={{ animationDelay: '.6s' }}>
                <div className="text-[11px] font-bold text-slate-700">Example: a {inr(example)} milestone</div>
                <div className="flex justify-between"><span className="text-slate-600">Milestone amount</span><span className="font-mono font-semibold">{inr(example)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Platform fee ({freelancerFeePercent}%, includes {gstPercent}% GST on the fee)</span><span className="font-mono text-rose-700">- {inr(fee)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">TDS ({tdsPercent}%)</span><span className="font-mono text-rose-700">- {inr(tds)}</span></div>
                <div className="flex justify-between pt-1.5 border-t border-slate-100"><span className="font-bold text-slate-900">You receive</span><span className="font-mono font-extrabold text-emerald-700">{inr(net)}</span></div>
              </div>
              <p className="ks-fade-up text-[10px] text-slate-500" style={{ animationDelay: '.8s' }}>
                Withdrawals to your bank go through admin approval. Your TDS is credited against your PAN.
              </p>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="ks-pop p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-center" style={{ animationDelay: '.15s' }}>
                  <div className="text-lg font-extrabold text-emerald-700">{clientFeePercent}%</div>
                  <div className="text-[10px] text-slate-600">Client platform fee</div>
                </div>
                <div className="ks-pop p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-center" style={{ animationDelay: '.3s' }}>
                  <div className="text-lg font-extrabold text-indigo-700">Free</div>
                  <div className="text-[10px] text-slate-600">Posting work</div>
                </div>
              </div>

              <div className="ks-fade-up p-3 rounded-xl border border-slate-200 bg-white space-y-1.5" style={{ animationDelay: '.5s' }}>
                <div className="text-[11px] font-bold text-slate-700">Example: a {inr(example)} milestone</div>
                <div className="flex justify-between"><span className="text-slate-600">Milestone amount</span><span className="font-mono font-semibold">{inr(example)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Platform fee for you ({clientFeePercent}%)</span><span className="font-mono">{inr(clientFee)}</span></div>
                <div className="flex justify-between pt-1.5 border-t border-slate-100"><span className="font-bold text-slate-900">You pay into the Project Vault</span><span className="font-mono font-extrabold text-slate-900">{inr(example + clientFee)}</span></div>
              </div>
              <p className="ks-fade-up text-[10px] text-slate-500" style={{ animationDelay: '.7s' }}>
                The freelancer pays a {freelancerFeePercent}% fee and {tdsPercent}% TDS from their payout. Your money stays locked in the Project Vault until you approve the work and the admin accepts the payout.
              </p>
            </>
          )}
        </>
      )}

      <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
        <button type="button" onClick={onBack} className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900">
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
        >
          {stage === 'how' ? 'Next: Pricing and fees' : 'Next: Verification and consent'}
        </button>
      </div>
    </div>
  );
};