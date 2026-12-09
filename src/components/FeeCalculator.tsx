import React, { useState } from 'react';
import { 
  IndianRupee, 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  CheckCircle2, 
  Sparkles, 
  Building2, 
  Zap, 
  HelpCircle,
  FileText,
  BadgePercent
} from 'lucide-react';

interface FeeCalculatorProps {
  navigate?: (route: string, params?: Record<string, string>) => void;
  className?: string;
}

export const FeeCalculator: React.FC<FeeCalculatorProps> = ({ navigate, className = '' }) => {
  const [contractValue, setContractValue] = useState<number>(50000);
  const [calculatorMode, setCalculatorMode] = useState<'freelancer' | 'client'>('freelancer');
  const [showTaxDetails, setShowTaxDetails] = useState<boolean>(false);

  const presets = [
    { label: '₹25,000', value: 25000, note: 'Sprint' },
    { label: '₹50,000', value: 50000, note: 'Standard' },
    { label: '₹1,00,000', value: 100000, note: 'Full App' },
    { label: '₹2,50,000', value: 250000, note: 'Enterprise' },
    { label: '₹5,00,000', value: 500000, note: 'Retainer' },
  ];

  // Freelancer Math
  // Legacy US/EU Platforms:
  // - 15% platform commission
  // - 3.5% forex & intermediary conversion spread on USD->INR withdrawal
  // - ~₹450 in proposal connect bids/withdrawal flat wire fee
  const legacyCommission = Math.round(contractValue * 0.15);
  const legacyForexLoss = Math.round(contractValue * 0.035);
  const legacyConnectsFee = 450;
  const legacyTotalDeductions = legacyCommission + legacyForexLoss + legacyConnectsFee;
  const legacyNetTakeHome = Math.max(0, contractValue - legacyTotalDeductions);

  // SCALIA:
  // - Flat 5% platform fee
  // - ₹0 forex spread (Domestic INR)
  // - ₹0 connect / bidding fees (Unlimited proposals)
  // - 1% Section 194-O TDS (Deposited to Govt against PAN, credited in Form 26AS)
  const kaamSetuFee = Math.round(contractValue * 0.05);
  const kaamSetuTds = Math.round(contractValue * 0.01);
  const kaamSetuNetBankPayout = contractValue - kaamSetuFee - kaamSetuTds;
  const netSavings = legacyNetTakeHome > 0 ? (kaamSetuNetBankPayout + kaamSetuTds) - legacyNetTakeHome : 0;
  const percentageIncrease = legacyNetTakeHome > 0 
    ? (((kaamSetuNetBankPayout - legacyNetTakeHome) / legacyNetTakeHome) * 100).toFixed(1) 
    : '0';

  // Client Math:
  // Legacy platforms charge clients 3% - 5% client processing fee on top of contract
  const legacyClientFee = Math.round(contractValue * 0.05);
  const legacyClientTotalCost = contractValue + legacyClientFee;
  const kaamSetuClientFee = 0; // 0% client commission
  const kaamSetuClientTotalCost = contractValue;
  const clientSavings = legacyClientFee;

  // Percentage slider progress for gradient bar
  const sliderMin = 10000;
  const sliderMax = 500000;
  const sliderPercent = Math.min(100, Math.max(0, ((contractValue - sliderMin) / (sliderMax - sliderMin)) * 100));

  return (
    <div className={`relative overflow-hidden rounded-3xl bg-white border border-slate-200 text-slate-900 shadow-xl ${className}`}>
      {/* Background ambient lighting matching site theme */}
      <div className="absolute top-0 right-1/4 -mt-20 w-96 h-96 bg-indigo-50/70 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 -mb-20 w-96 h-96 bg-slate-100/80 rounded-full blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="relative p-6 sm:p-10 border-b border-slate-200 bg-gradient-to-b from-slate-50/90 to-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-200 rounded-full text-xs font-semibold text-indigo-700">
              <BadgePercent className="w-3.5 h-3.5 text-indigo-600" />
              <span>Flat 5% Domestic Marketplace Rate</span>
              <span className="w-1 h-1 rounded-full bg-indigo-500"></span>
              <span className="text-slate-600 font-normal">Zero Currency Spread</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Institutional Fee Simulator
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Real-time settlement comparison between SCALIA&apos;s direct INR architecture and legacy global platforms with heavy forex and intermediary deductions.
            </p>
          </div>

          {/* Persona Mode Switcher */}
          <div className="flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={() => setCalculatorMode('freelancer')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                calculatorMode === 'freelancer'
                  ? 'bg-indigo-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Freelancer Take-Home
            </button>
            <button
              type="button"
              onClick={() => setCalculatorMode('client')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                calculatorMode === 'client'
                  ? 'bg-indigo-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Client Project Budget
            </button>
          </div>
        </div>

        {/* Interactive Controls & Presets */}
        <div className="mt-8 pt-8 border-t border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-slate-700">
                {calculatorMode === 'freelancer' ? 'Contract Milestone Gross Value' : 'Total Project Deal Amount'}
              </span>
              <div className="flex items-center gap-3 mt-1.5">
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-lg font-bold">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={5000}
                    max={1000000}
                    step={5000}
                    value={contractValue}
                    onChange={(e) => setContractValue(Math.max(5000, Number(e.target.value) || 0))}
                    className="w-48 pl-8 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xl font-bold font-mono text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 transition-all tabular-nums shadow-2xs"
                  />
                </div>
                <span className="text-xs font-mono font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100 hidden sm:inline-block">
                  INR Direct Settlement
                </span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-slate-500 block sm:text-right">
                Quick Project Presets:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {presets.map((preset) => {
                  const isActive = contractValue === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setContractValue(preset.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                        isActive
                          ? 'bg-indigo-600 text-white font-bold shadow-xs border border-indigo-600'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-medium'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Range Slider */}
          <div className="space-y-2">
            <div className="relative flex items-center">
              <input
                type="range"
                min={sliderMin}
                max={sliderMax}
                step={5000}
                value={contractValue}
                onChange={(e) => setContractValue(Number(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
                style={{
                  background: `linear-gradient(to right, #4f46e5 0%, #4f46e5 ${sliderPercent}%, #e2e8f0 ${sliderPercent}%, #e2e8f0 100%)`
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>₹10,000 (Starter)</span>
              <span>₹2,50,000 (Medium)</span>
              <span>₹5,00,000 (Enterprise)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Comparison Section */}
      <div className="p-6 sm:p-10 space-y-8 bg-white">
        {calculatorMode === 'freelancer' ? (
          /* FREELANCER VIEW */
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Legacy Platforms Card */}
              <div className="p-6 rounded-2xl bg-rose-50/40 border border-rose-200/80 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                        Legacy US/EU Platforms
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                        Other Platforms
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 text-[11px] font-mono font-bold text-rose-700 bg-rose-100 border border-rose-200 rounded-md">
                      ~19.5% Effective Loss
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 divide-y divide-rose-200/60 text-xs">
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-600">Gross Milestone Value</span>
                      <span className="font-mono text-slate-900 font-semibold">₹{contractValue.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-600">Platform Commission (15% avg)</span>
                      <span className="font-mono text-rose-600 font-semibold">-₹{legacyCommission.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-600">USD/INR Forex & Wire Markup</span>
                        <span className="text-[10px] text-slate-400">(3.5% hidden spread)</span>
                      </div>
                      <span className="font-mono text-rose-600 font-semibold">-₹{legacyForexLoss.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-600">Connects & Bid Purchases</span>
                      <span className="font-mono text-rose-600 font-semibold">-₹{legacyConnectsFee}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-rose-200/80">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-slate-500 block">Actual Bank Payout:</span>
                      <span className="text-2xl font-black font-mono text-slate-800">
                        ₹{legacyNetTakeHome.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-rose-600 font-semibold block">
                        -₹{legacyTotalDeductions.toLocaleString('en-IN')} lost
                      </span>
                      <span className="text-[10px] text-slate-400">Forex delay 3–5 banking days</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SCALIA Card */}
              <div className="p-6 rounded-2xl bg-indigo-50/40 border-2 border-indigo-500 shadow-md flex flex-col justify-between space-y-6 relative">
                <div className="absolute -top-3 right-6 px-3 py-0.5 bg-indigo-600 text-white rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                  Recommended Domestic Route
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                        SCALIA Architecture
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                        Direct INR · RBI Nodal Protection
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 text-[11px] font-mono font-bold text-indigo-700 bg-indigo-100 border border-indigo-200 rounded-md">
                      Flat 5% Platform Fee
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 divide-y divide-indigo-200/60 text-xs">
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-700">Gross Milestone Value</span>
                      <span className="font-mono text-slate-900 font-bold">₹{contractValue.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-700">SCALIA Flat Fee (5.0%)</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                      </div>
                      <span className="font-mono text-indigo-700 font-bold">-₹{kaamSetuFee.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-700">Forex Conversion Markup</span>
                        <span className="text-[10px] text-indigo-700 font-semibold bg-indigo-100/70 px-1.5 py-0.2 rounded">Domestic INR</span>
                      </div>
                      <span className="font-mono text-indigo-700 font-bold">₹0</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-700">Bid Tokens / Proposal Connects</span>
                      <span className="font-mono text-indigo-700 font-bold">₹0 (Free)</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-600">Statutory 1% TDS (Section 194-O)</span>
                        <button
                          type="button"
                          onClick={() => setShowTaxDetails(!showTaxDetails)}
                          className="text-indigo-600 hover:text-indigo-800 underline text-[10px] font-medium"
                        >
                          {showTaxDetails ? 'hide info' : 'how it works'}
                        </button>
                      </div>
                      <span className="font-mono text-slate-500 font-medium">-₹{kaamSetuTds.toLocaleString('en-IN')}*</span>
                    </div>
                  </div>

                  {showTaxDetails && (
                    <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-[11px] text-indigo-950 leading-relaxed space-y-1">
                      <p className="font-bold text-indigo-900 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-indigo-600" />
                        <span>*100% Offsetable / Refundable Tax Credit</span>
                      </p>
                      <p className="text-slate-700">
                        Section 194-O requires 1% TDS on digital marketplace transactions. SCALIA deposits this directly to the Income Tax Dept against your PAN. It shows in your <strong>Form 26AS / AIS</strong> and directly reduces your year-end income tax payable or is refunded!
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-indigo-200 bg-indigo-100/70 -mx-6 -mb-6 p-6 rounded-b-2xl">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-indigo-950 font-semibold block">
                        Net Direct to Bank (UPI/IMPS):
                      </span>
                      <span className="text-2xl font-black font-mono text-slate-900">
                        ₹{kaamSetuNetBankPayout.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-indigo-700 font-mono block">
                        +₹{netSavings.toLocaleString('en-IN')} More Take-Home
                      </span>
                      <span className="text-[10px] text-indigo-800 font-medium">
                        Instant UPI settlement
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Value-Add Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50 via-white to-indigo-50/80 border border-indigo-200 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-100 border border-indigo-200 flex items-center justify-center shrink-0 text-indigo-700">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>You pocket ₹{netSavings.toLocaleString('en-IN')} more on this contract</span>
                    <span className="px-2 py-0.5 bg-indigo-600 text-white text-[10px] font-extrabold rounded-full">
                      +{percentageIncrease}% Higher Yield
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Over an annual volume of 8 milestones, that amounts to{' '}
                    <strong className="text-slate-900 font-mono">
                      ₹{(netSavings * 8).toLocaleString('en-IN')}
                    </strong>{' '}
                    saved from platform and forex commissions.
                  </p>
                </div>
              </div>

              {navigate && (
                <button
                  type="button"
                  onClick={() => navigate('projects')}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center gap-1.5 shrink-0"
                >
                  <span>Start Finding Projects</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* CLIENT VIEW */
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Legacy Platforms for Clients */}
              <div className="p-6 rounded-2xl bg-rose-50/40 border border-rose-200/80 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                        Legacy Global Marketplaces
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                        Client Surcharges & Extra Fees
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 text-[11px] font-mono font-bold text-rose-700 bg-rose-100 border border-rose-200 rounded-md">
                      3%–5% Client Markups
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 divide-y divide-rose-200/60 text-xs">
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-600">Freelancer Milestone Scope</span>
                      <span className="font-mono text-slate-900 font-semibold">₹{contractValue.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-600">Client Contract Initiation / Platform Fee (5%)</span>
                      <span className="font-mono text-rose-600 font-semibold">+₹{legacyClientFee.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-600">International Payment Processing Fee</span>
                      <span className="font-mono text-rose-600 font-semibold">3.0% + USD $0.30</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-600">Indian GST Invoicing with ITC</span>
                      <span className="text-rose-600 font-medium">Foreign entity (No GST ITC)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-rose-200/80">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-slate-500 block">Total Out-of-Pocket Cost:</span>
                      <span className="text-2xl font-black font-mono text-slate-800">
                        ₹{legacyClientTotalCost.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-rose-600 font-mono font-semibold block">
                        +₹{clientSavings.toLocaleString('en-IN')} extra cost
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SCALIA for Clients */}
              <div className="p-6 rounded-2xl bg-indigo-50/40 border-2 border-indigo-500 shadow-md flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                        SCALIA for Businesses
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                        0% Commission · 100% GST Tax Credit
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 text-[11px] font-mono font-bold text-indigo-700 bg-indigo-100 border border-indigo-200 rounded-md">
                      0% Client Posting Fee
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 divide-y divide-indigo-200/60 text-xs">
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-700">Project Milestone Scope</span>
                      <span className="font-mono text-slate-900 font-bold">₹{contractValue.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-700">Client Commission & Posting Fee</span>
                      <span className="font-mono text-indigo-700 font-bold">₹0 (Zero Free)</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-700">Milestone Vault Protected Hold</span>
                      <span className="font-mono text-indigo-700 font-bold">Included (RBI Compliant)</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-700">GST Input Tax Credit (ITC)</span>
                      <span className="font-mono text-indigo-700 font-bold">100% Claimable B2B Invoice</span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-700">Payment Gateways</span>
                      <span className="text-slate-600 font-mono">UPI, NetBanking, Corporate Cards</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-indigo-200 bg-indigo-100/70 -mx-6 -mb-6 p-6 rounded-b-2xl">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-indigo-950 font-semibold block">
                        Total Project Deposit:
                      </span>
                      <span className="text-2xl font-black font-mono text-slate-900">
                        ₹{kaamSetuClientTotalCost.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-indigo-700 font-mono block">
                        Saved ₹{clientSavings.toLocaleString('en-IN')} upfront
                      </span>
                      <span className="text-[10px] text-indigo-800">Zero client markup</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Value-Add Banner for Clients */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50 via-white to-indigo-50/80 border border-indigo-200 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-100 border border-indigo-200 flex items-center justify-center shrink-0 text-indigo-700">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>Zero Surcharge for Clients & Enterprises</span>
                    <span className="px-2 py-0.5 bg-indigo-600 text-white text-[10px] font-extrabold rounded-full">
                      GST B2B Compliant
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Post projects, interview verified talent, and fund milestone vaults with zero markups. Full GST invoices provided for company books.
                  </p>
                </div>
              </div>

              {navigate && (
                <button
                  type="button"
                  onClick={() => navigate('dashboard-client')}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center gap-1.5 shrink-0"
                >
                  <span>Post a Project Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Institutional Trust Pillars */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-slate-200 text-xs">
          <div className="flex items-start gap-2.5 text-slate-600">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900 block text-[11px]">RBI Nodal Protection</span>
              <span className="text-[10px] text-slate-500">Milestone funds locked in trust until sign-off</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-slate-600">
            <Zap className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900 block text-[11px]">Instant UPI / IMPS</span>
              <span className="text-[10px] text-slate-500">Same-day bank credit with zero wire fees</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-slate-600">
            <FileText className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900 block text-[11px]">Form 16A TDS Credit</span>
              <span className="text-[10px] text-slate-500">1% Section 194-O credit mapped to your PAN</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900 block text-[11px]">Zero Connect Costs</span>
              <span className="text-[10px] text-slate-500">Submit unlimited bids without paying tokens</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};