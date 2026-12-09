import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import { KaamScoreModal } from '../components/KaamScoreModal';
import { SmartBidAuctionModal } from '../components/SmartBidAuctionModal';
import { FeeCalculator } from '../components/FeeCalculator';
import { getFreelancerRatingSummary } from '../lib/ratings';
import { 
  Search, 
  ArrowRight, 
  ShieldCheck, 
  TrendingDown, 
  Lock, 
  Star, 
  CheckCircle2, 
  Clock, 
  Zap, 
  Layers, 
  IndianRupee, 
  ChevronRight,
  Eye,
  Building,
  Award,
  Package,
  FileText
} from 'lucide-react';

interface HomeViewProps {
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ navigate }) => {
  const { freelancers, projects, reviews, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'projects' | 'talent'>('projects');
  const [selectedScoreFreelancer, setSelectedScoreFreelancer] = useState<any>(null);
  const [activeAuctionProject, setActiveAuctionProject] = useState<any>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchType === 'projects') {
      navigate('projects', { q: searchQuery });
    } else {
      navigate('talent', { q: searchQuery });
    }
  };

  const directTasks = projects.filter(p => p.workType === 'direct_task');
  const standardProjects = projects.filter(p => p.workType !== 'direct_task');
  const trendingProjects = [
    directTasks[0] || projects[0],
    standardProjects.find(p => p.biddingMode === 'auction') || projects[1],
    directTasks[1] || projects[2]
  ].filter(Boolean);
  const featuredFreelancers = freelancers.slice(0, 4);

  return (
    <div className="space-y-24">
      {/* 1. HERO SECTION */}
      <section className="pt-12 sm:pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.15] text-balance">
            India&apos;s Talent. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-900">
              Unlimited Possibilities.
            </span>
          </h1>

          <div className="max-w-3xl mx-auto space-y-6">
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed text-balance">
              <span className="text-slate-950 font-semibold">SCALIA</span> connects businesses directly with India&apos;s verified software engineers, product designers, chartered accountants, and domain specialists—combining transparent pricing with institutional-grade payment protection.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-slate-200 border-y border-slate-200/80 py-4 text-left sm:text-center">
              <div className="sm:px-5 space-y-0.5">
                <div className="text-xs font-semibold text-slate-900 tracking-tight">
                  5-Star Verified Client Reviews
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Published strictly after completed, vault-settled contracts.
                </p>
              </div>
              <div className="sm:px-5 space-y-0.5">
                <div className="text-xs font-semibold text-slate-900 tracking-tight">
                  SmartBid™ Transparent Auctions
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Structured milestone proposals with open, floor-protected bidding.
                </p>
              </div>
              <div className="sm:px-5 space-y-0.5">
                <div className="text-xs font-semibold text-slate-900 tracking-tight">
                  Project Vault™ Milestone Security
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Funds secured upfront and released only upon verified sign-off.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto pt-2">
            <div className="p-2 bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col sm:flex-row items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSearchType('projects')}
                  className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    searchType === 'projects' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Projects
                </button>
                <button
                  type="button"
                  onClick={() => setSearchType('talent')}
                  className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    searchType === 'talent' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Freelancers
                </button>
              </div>

              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchType === 'projects' ? 'Search by skills, tech stack, or brief (e.g. Flutter, GST OCR, Figma)...' : 'Search by name, expertise, or location (e.g. React Native, Bengaluru)...'}
                  className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden bg-transparent"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shrink-0 shadow-xs flex items-center justify-center gap-2"
              >
                <span>Find {searchType === 'projects' ? 'Projects' : 'Talent'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Proof Strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 pt-4 text-xs text-slate-600">
            <span className="flex items-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Aadhaar & PAN Identity Verification</span>
            </span>
            <span className="flex items-center gap-2 font-medium">
              <Lock className="w-4 h-4 text-indigo-600" />
              <span>Project Vault Milestone Protection</span>
            </span>
            <span className="flex items-center gap-2 font-medium">
              <IndianRupee className="w-4 h-4 text-slate-700" />
              <span>Instant UPI & IMPS Payouts</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. THE THREE SIGNATURE PILLARS (Section 2) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Marketplace Innovation</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Engineered to Solve the Core Pain Points of Indian Freelancing
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            No black-box algorithms, no predatory bid races, and no unsecured payments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1: 5-Star Ratings & Verified Reviews */}
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-amber-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mb-4">
                <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              </div>
              <h3 className="text-base font-bold text-slate-900">A. 5-Star Verified Client Reviews</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Authentic 5-star ratings and written client feedback tied strictly to completed, milestone-paid contracts—backed by Aadhaar/PAN KYC verification and on-time delivery metrics.
              </p>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 mt-4 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Average Top Talent Rating:</span>
                  <span className="font-bold text-amber-700 inline-flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.9 / 5.0
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>On-Time Milestone Rate:</span>
                  <span className="font-bold text-indigo-700">98% Verified</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Review Authenticity:</span>
                  <span className="text-emerald-700 font-sans text-[11px] font-semibold">Vault-paid contracts only</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => {
                  if (freelancers[0]) {
                    setSelectedScoreFreelancer(freelancers[0]);
                  } else {
                    navigate('talent');
                  }
                }}
                className="w-full py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Inspect 5-Star Ratings &amp; Reviews</span>
              </button>
            </div>
          </div>

          {/* Pillar 2: SmartBid */}
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 mb-4">
                <TrendingDown className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">B. SmartBid™ Intelligent Bidding</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Structured proposals with milestone breakdowns and technical approaches. Optional reverse auction mode with fixed closing countdowns, minimum decrement steps, and floor prices.
              </p>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 mt-4 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Auction Mode:</span>
                  <span className="text-emerald-700 font-bold font-sans">Transparent Countdown</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Floor Price Safeguard:</span>
                  <span className="font-bold text-slate-800">Stops predatory price dump</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Selection Policy:</span>
                  <span className="text-slate-600 font-sans text-[11px]">5-Star Reviews + Quality &gt; Lowest bid</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => {
                  const auctionProj = projects.find(p => p.biddingMode === 'auction') || projects[0];
                  if (auctionProj) {
                    setActiveAuctionProject(auctionProj);
                  } else {
                    navigate('projects');
                  }
                }}
                className="w-full py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Simulate Live SmartBid Auction</span>
              </button>
            </div>
          </div>

          {/* Pillar 3: Project Vault */}
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-400 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">C. Project Vault™ Milestone Protection</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Clients fund milestones via Razorpay/Cashfree into regulated nodal vault holding. Deliverables are reviewed, revisions requested, and funds released only upon sign-off.
              </p>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 mt-4 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Client funds milestone in protected vault</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Freelancer delivers code & docs</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-700" />
                  <span>Approval triggers instant UPI payout</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => navigate('dashboard-client')}
                className="w-full py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>View Payment Workflow</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2.5 FOUR ENGAGEMENT MODES (Direct Work, Proposals, Auctions, Packages) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Zero Bidding & Flexible Hiring</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Not Just Bidding — Four Ways to Get Work Done
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Choose the engagement model that best matches your timeline, budget certainty, and project complexity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Mode 1: Direct Work (Zero Bidding) */}
          <div 
            onClick={() => navigate('projects')}
            className="p-5 bg-white rounded-xl border border-indigo-200 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Zap className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5 mb-1">
                <h3 className="text-sm font-bold text-slate-900">⚡ Direct Work</h3>
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">No Bids</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                Client deposits fixed pay into protected vault. Freelancers claim and directly submit completed deliverables (code, files, notes). 1-click payment release.
              </p>
            </div>
            <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
              <span>Browse Direct Work</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Mode 2: Proposal Bidding */}
          <div 
            onClick={() => navigate('projects')}
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 mb-3 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                <FileText className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5 mb-1">
                <h3 className="text-sm font-bold text-slate-900">💼 Proposal Projects</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                For complex multi-week initiatives. Review proposals with custom architecture, delivery timelines, and phased milestone breakdowns.
              </p>
            </div>
            <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>View Projects</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Mode 3: SmartBid Reverse Auctions */}
          <div 
            onClick={() => navigate('projects')}
            className="p-5 bg-white rounded-xl border border-emerald-200 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <TrendingDown className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5 mb-1">
                <h3 className="text-sm font-bold text-slate-900">⏱️ SmartBid Auctions</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                Transparent countdown bidding with strict floor price safeguards that eliminate predatory price-dumping and reward top 5-star rated talent.
              </p>
            </div>
            <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>Simulate Auction</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Mode 4: Pre-Scoped Packages */}
          <div 
            onClick={() => navigate('talent')}
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700 mb-3 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Package className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5 mb-1">
                <h3 className="text-sm font-bold text-slate-900">📦 Service Packages</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                Instant order fixed-price service packages (e.g. Razorpay integration, GST filing, Figma design systems) directly from rated talent.
              </p>
            </div>
            <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
              <span>Browse Packages</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRENDING INDIAN WORK & PROJECTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Active Marketplace</span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">Trending Work & Project Opportunities</h2>
            <p className="text-xs text-slate-500 mt-0.5">Explore Direct Tasks ready for instant submission or place bids on proposal listings.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Explore All {projects.length}+ Listings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {trendingProjects.map((project) => {
            const isDirect = project.workType === 'direct_task';

            return (
              <div
                key={project.id}
                onClick={() => navigate('project-detail', { id: project.id })}
                className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <div className="flex items-center gap-1.5">
                      {isDirect ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                          <Zap className="w-3 h-3 text-indigo-600" />
                          Direct Work · No Bidding
                        </span>
                      ) : project.biddingMode === 'auction' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          <TrendingDown className="w-3 h-3 text-emerald-600" />
                          SmartBid Auction
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          Proposal Bidding
                        </span>
                      )}
                    </div>
                    <span>{project.createdAt}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                    {project.title}
                  </h3>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Skills or Deliverables Preview */}
                  {isDirect && project.deliverableRequirements && project.deliverableRequirements.length > 0 ? (
                    <div className="mt-3 p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 space-y-1">
                      <span className="font-semibold text-slate-800 block text-[10px] uppercase tracking-wider">
                        Required Deliverables ({project.deliverableRequirements.length}):
                      </span>
                      <p className="line-clamp-1 text-slate-700 font-mono">
                        ✓ {project.deliverableRequirements[0]}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {project.skills.slice(0, 4).map((skill, idx) => (
                        <span key={idx} className="text-[11px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      {isDirect ? 'Fixed Guaranteed Pay' : 'Budget (INR)'}
                    </span>
                    <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                      {isDirect 
                        ? `₹${(project.fixedPriceINR || project.budgetMaxINR).toLocaleString('en-IN')}`
                        : `₹${project.budgetMinINR.toLocaleString('en-IN')} - ₹${project.budgetMaxINR.toLocaleString('en-IN')}`
                      }
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('project-detail', { id: project.id });
                    }}
                    className={`text-xs font-semibold px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                      isDirect 
                        ? 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100'
                        : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
                    }`}
                  >
                    <span>{isDirect ? 'Claim & Submit →' : 'View & Bid →'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. POPULAR INDIAN FREELANCING CATEGORIES (Section 4) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Multi-Domain Coverage</span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">Browse 28 Freelancing Domains</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {CATEGORIES.slice(0, 12).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('projects', { category: cat.name })}
              className="p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-xs transition-all text-left group"
            >
              <div className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                {cat.name}
              </div>
              <span className="text-[11px] text-slate-500 font-mono mt-1 block">
                {cat.count} active projects
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 5. TOP VERIFIED INDIAN TALENT (Section 5.C) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Verified Indian Professionals</span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">Hire Top 5-Star Rated Indian Talent</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('talent')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Browse Full Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredFreelancers.map((fl) => {
            const summary = getFreelancerRatingSummary(fl, reviews);
            return (
            <div
              key={fl.id}
              className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <img
                    src={fl.avatar}
                    alt={fl.name}
                    className="w-12 h-12 rounded-full object-cover border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedScoreFreelancer(fl)}
                    className="text-xs font-mono font-bold text-slate-900 bg-slate-50 hover:bg-amber-50 px-2 py-1 rounded border border-slate-200 flex items-center gap-1 tabular-nums transition-colors"
                    title="View 5-Star Ratings & Client Reviews"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{summary.rating.toFixed(1)}</span>
                    <span className="text-[10px] font-sans font-normal text-slate-500">({summary.reviewCount})</span>
                  </button>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{fl.name}</h3>
                <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{fl.title}</p>
                <p className="text-[11px] text-slate-500 mt-1">{fl.city}, {fl.state}</p>

                <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                  {fl.bio}
                </p>

                <div className="flex flex-wrap gap-1 mt-3">
                  {fl.skills.slice(0, 3).map((s, idx) => (
                    <span key={idx} className="text-[10px] text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-500 block">Hourly Rate</span>
                  <span className="text-xs font-mono font-bold text-slate-900 tabular-nums">
                    ₹{fl.hourlyRateINR.toLocaleString('en-IN')}/hr
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('freelancer-profile', { username: fl.userId })}
                  className="px-3 py-1.5 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                >
                  View Profile
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* 6. TRANSPARENT FEE CALCULATOR (Section 11) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <FeeCalculator navigate={navigate} />
      </section>

      {/* 7. VERIFIED REVIEWS & SOCIAL PROOF (Section 12) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Verified Engagements</span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-1">Real Feedback from Completed Contracts</h2>
          <p className="text-xs text-slate-600 mt-1">
            Reviews can only be posted after milestone funds are released under an authentic Project Vault contract.
          </p>
        </div>

        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.slice(0, 4).map((rev) => (
              <div key={rev.id} className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(rev.overallRating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400 font-mono">{rev.createdAt}</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed italic">
                  "{rev.comment}"
                </p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{rev.reviewerName}</span>
                    <span className="text-slate-500 block text-[11px]">{rev.projectTitle}</span>
                  </div>
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-medium">
                    Verified Project
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-xl border border-slate-200 text-center space-y-2">
            <div className="flex items-center justify-center gap-1 text-slate-300">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-4 h-4" />
              ))}
            </div>
            <p className="text-sm font-bold text-slate-900">No verified contract reviews yet</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Verified 5-star reviews appear here automatically once a client and freelancer complete a real milestone contract on SCALIA.
            </p>
          </div>
        )}
      </section>

      {/* 5-Star Ratings & Reviews Modal */}
      {selectedScoreFreelancer && (
        <KaamScoreModal
          score={selectedScoreFreelancer.kaamScore}
          freelancerName={selectedScoreFreelancer.name}
          freelancerId={selectedScoreFreelancer.id}
          isOpen={!!selectedScoreFreelancer}
          onClose={() => setSelectedScoreFreelancer(null)}
        />
      )}

      {/* SmartBid Auction Simulator Modal */}
      {activeAuctionProject && (
        <SmartBidAuctionModal
          project={activeAuctionProject}
          isOpen={!!activeAuctionProject}
          onClose={() => setActiveAuctionProject(null)}
        />
      )}
    </div>
  );
};
