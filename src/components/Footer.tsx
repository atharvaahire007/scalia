import React from 'react';
import { ShieldCheck, IndianRupee, FileText, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Col 1: Brand & Mission */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-black text-xs shadow-sm">
                SC
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-lg font-extrabold text-white tracking-tight">
                  SCALIA
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300 mt-0.5">
                  Freelancing Platform
                </span>
              </div>
            </div>
            <p className="text-slate-400 text-xs max-w-sm leading-relaxed mb-4">
              SCALIA Freelancing Platform connects startups, enterprises, and agencies with vetted Indian talent. Powered by 5-star verified reviews, SmartBid transparent auctions, and Project Vault milestone protection.
            </p>
            <div className="flex items-center gap-2 text-slate-400 text-xs">
              <span>GSTIN Registered Enterprise Platform</span>
            </div>
          </div>

          {/* Col 2: For Clients */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">For Clients</h4>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={() => navigate('dashboard-client')} className="hover:text-white transition-colors">
                  Post a Project
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('talent')} className="hover:text-white transition-colors">
                  Search Indian Talent
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('how-it-works')} className="hover:text-white transition-colors">
                  Project Vault Protection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('pricing')} className="hover:text-white transition-colors">
                  Zero Client Fee Plan
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: For Freelancers */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">For Freelancers</h4>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={() => navigate('projects')} className="hover:text-white transition-colors">
                  Browse Projects
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('how-it-works')} className="hover:text-white transition-colors">
                  5-Star Ratings &amp; Reviews
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('dashboard-freelancer')} className="hover:text-white transition-colors">
                  Instant UPI Payouts
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('pricing')} className="hover:text-white transition-colors">
                  Fair 5% Service Fee
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Regulatory */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Compliance & Trust</h4>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={() => navigate('safety')} className="hover:text-white transition-colors">
                  Payment Protection Terms & Rules
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('safety')} className="hover:text-white transition-colors">
                  Section 194-O TDS Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('safety')} className="hover:text-white transition-colors">
                  Dispute Arbitration
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Regulatory Disclosure Box */}
        <div className="p-4 bg-slate-800/70 border border-slate-700/80 rounded-xl mb-8 text-[11px] leading-relaxed text-slate-400">
          <p>
            <span className="font-semibold text-slate-200">Regulatory &amp; Payment Settlement Disclosure:</span> SCALIA Freelancing Platform (SCALIA Technologies Private Limited) operates as an electronic commerce marketplace platform under applicable laws of India. Project Vault payment disbursements are processed through authorized payment aggregator (PA) nodal partner accounts adhering to Reserve Bank of India (RBI) directions. Form 16A TDS certificates under Section 194-O of the Income Tax Act (1961) are issued quarterly.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-slate-500">
            © {new Date().getFullYear()} SCALIA Freelancing Platform · SCALIA Technologies Pvt Ltd · Crafted for India’s Knowledge Economy
          </p>
          <div className="flex items-center gap-4 text-slate-500">
            <span>Terms of Service</span>
            <span>·</span>
            <span>Privacy Policy</span>
            <span>·</span>
            <span>GST Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
