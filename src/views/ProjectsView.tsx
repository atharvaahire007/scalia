import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import { SmartBidAuctionModal } from '../components/SmartBidAuctionModal';
import { 
  Search, 
  Filter, 
  TrendingDown, 
  ShieldCheck, 
  Clock, 
  SlidersHorizontal, 
  ArrowUpDown,
  CheckCircle2,
  Lock,
  IndianRupee,
  ChevronRight,
  X,
  Zap,
  Sparkles,
  RotateCcw,
  Info,
  HelpCircle,
  Check
} from 'lucide-react';

interface ProjectsViewProps {
  initialSearch?: string;
  initialCategory?: string;
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ 
  initialSearch = '', 
  initialCategory = 'All', 
  navigate 
}) => {
  const { projects } = useApp();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const resolveCategory = (v: string) => CATEGORIES.find(c => c.id === v || c.name === v)?.name || v;
  const [selectedCategory, setSelectedCategory] = useState(resolveCategory(initialCategory));
  const [selectedExperience, setSelectedExperience] = useState<string>('All');
  const [onlyAuction, setOnlyAuction] = useState<boolean>(false);
  const [onlyVerifiedClient, setOnlyVerifiedClient] = useState<boolean>(false);
  const [maxBudget, setMaxBudget] = useState<number>(100000);
  const [sortBy, setSortBy] = useState<'newest' | 'budget_high' | 'proposals_low'>('newest');

  const [activeAuctionProject, setActiveAuctionProject] = useState<any>(null);
  const [workTypeFilter, setWorkTypeFilter] = useState<'all' | 'direct_task' | 'bidding' | 'auction'>('all');

  const directTasksCount = projects.filter(p => p.workType === 'direct_task').length;
  const biddingCount = projects.filter(p => p.workType !== 'direct_task' && p.biddingMode !== 'auction').length;
  const auctionCount = projects.filter(p => p.biddingMode === 'auction').length;

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(resolveCategory(initialCategory));
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  // Filtered and sorted projects
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      // Work type tab filter
      if (workTypeFilter === 'direct_task' && p.workType !== 'direct_task') {
        return false;
      }
      if (workTypeFilter === 'bidding' && (p.workType === 'direct_task' || p.biddingMode === 'auction')) {
        return false;
      }
      if (workTypeFilter === 'auction' && p.biddingMode !== 'auction') {
        return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesTitle = p.title.toLowerCase().includes(query);
        const matchesDesc = p.description.toLowerCase().includes(query);
        const matchesSkill = p.skills.some(s => s.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesSkill) return false;
      }

      // Category
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }

      // Experience
      if (selectedExperience !== 'All' && p.experienceLevel !== selectedExperience) {
        return false;
      }

      // Auction only
      if (onlyAuction && p.biddingMode !== 'auction') {
        return false;
      }

      // Verified client only
      if (onlyVerifiedClient && !p.clientVerified) {
        return false;
      }

      // Budget limit
      if (maxBudget < 150000 && p.budgetMinINR > maxBudget) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'newest') return 0;
      if (sortBy === 'budget_high') return b.budgetMaxINR - a.budgetMaxINR;
      if (sortBy === 'proposals_low') return a.proposalsCount - b.proposalsCount;
      return 0;
    });
  }, [projects, searchTerm, selectedCategory, selectedExperience, onlyAuction, onlyVerifiedClient, maxBudget, sortBy, workTypeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Browse Verified Indian Work & Projects</h1>
          <p className="text-xs text-slate-600 mt-1">
            Discover direct tasks with zero bidding wars, client work packages, and reverse auctions with milestone-secured Project Vault protection.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('dashboard-client')}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
          >
            Post Work / Project
          </button>
        </div>
      </div>

      {/* Top Work Type Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        <button
          type="button"
          onClick={() => { setWorkTypeFilter('all'); setOnlyAuction(false); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            workTypeFilter === 'all'
              ? 'bg-indigo-600 text-white shadow-xs font-bold'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          All Work ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => { setWorkTypeFilter('direct_task'); setOnlyAuction(false); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            workTypeFilter === 'direct_task'
              ? 'bg-indigo-600 text-white shadow-xs font-bold'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>⚡ Direct Work [No Bidding] ({directTasksCount})</span>
        </button>
        <button
          type="button"
          onClick={() => { setWorkTypeFilter('bidding'); setOnlyAuction(false); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            workTypeFilter === 'bidding'
              ? 'bg-indigo-600 text-white shadow-xs font-bold'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          💼 Proposal Projects ({biddingCount})
        </button>
        <button
          type="button"
          onClick={() => { setWorkTypeFilter('auction'); setOnlyAuction(true); }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            workTypeFilter === 'auction'
              ? 'bg-indigo-600 text-white shadow-xs font-bold'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
          <span>SmartBid Auctions ({auctionCount})</span>
        </button>
      </div>

      {/* Main Grid: Sidebar Filters + Projects Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar Filters - Beginner Friendly & Accessible */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-6 sticky top-20">
            {/* Header & Reset */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700">
                  <Filter className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Filter Projects</h3>
                  <p className="text-[10px] text-slate-500">
                    {filteredProjects.length} of {projects.length} available
                  </p>
                </div>
              </div>

              {(searchTerm || selectedCategory !== 'All' || selectedExperience !== 'All' || onlyAuction || onlyVerifiedClient || maxBudget < 150000) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                    setSelectedExperience('All');
                    setOnlyAuction(false);
                    setOnlyVerifiedClient(false);
                    setMaxBudget(150000);
                  }}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Beginner Quick Tip */}
            <div className="p-2.5 bg-indigo-50/60 border border-indigo-100/80 rounded-xl text-[11px] text-indigo-900 leading-snug flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                <strong>New here?</strong> Click your skills below or choose <strong>Entry Level</strong> to find beginner-friendly projects.
              </span>
            </div>

            {/* 1. Search box with Quick Tags */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                1. Search by Skill or Role
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="e.g. React, Logo design, Python, GST..."
                  className="w-full pl-8 pr-8 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50/50 hover:bg-white transition-all"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Popular quick-tap tags */}
              <div className="pt-1">
                <span className="text-[10px] text-slate-400 block mb-1">Popular searches:</span>
                <div className="flex flex-wrap gap-1">
                  {['React', 'Figma', 'Python', 'Node.js', 'WordPress', 'GST / Tax'].map((tag) => {
                    const isSelected = searchTerm.toLowerCase() === tag.toLowerCase();
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSearchTerm(isSelected ? '' : tag)}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-medium transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Category Filter */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800">
                2. Field of Work (Category)
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white cursor-pointer"
              >
                <option value="All">All Categories ({projects.length} available)</option>
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.name}>{c.name} ({projects.filter(pr => pr.category === c.name).length})</option>
                ))}
              </select>
            </div>

            {/* 3. Budget Filter with Fast Presets */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-baseline">
                <label className="block text-xs font-bold text-slate-800">
                  3. Project Budget Limit
                </label>
                <span className="font-mono font-bold text-xs text-indigo-700">
                  {maxBudget >= 150000 ? 'Any Budget' : `Up to ₹${maxBudget.toLocaleString('en-IN')}`}
                </span>
              </div>

              {/* Fast 1-click presets */}
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'All Budgets', max: 150000 },
                  { label: 'Under ₹25k', max: 25000 },
                  { label: 'Under ₹50k', max: 50000 },
                  { label: 'Under ₹1 Lakh', max: 100000 }
                ].map((preset) => {
                  const isActive = maxBudget === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setMaxBudget(preset.max)}
                      className={`py-1 px-2 rounded-lg text-[11px] font-medium border text-center transition-all ${
                        isActive
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1">
                <input
                  type="range"
                  min={15000}
                  max={150000}
                  step={5000}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                  <span>₹15,000</span>
                  <span>₹75,000</span>
                  <span>₹1,50,000+</span>
                </div>
              </div>
            </div>

            {/* 4. Experience Level with Plain-English Explanations */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800">
                4. Your Experience Level
              </label>
              
              <div className="space-y-1.5">
                {[
                  { id: 'All', title: 'All Levels', desc: 'Browse every open contract', badge: null },
                  { id: 'Entry', title: 'Entry Level', desc: '0–2 yrs · Great for freshers & beginners', badge: 'Beginner Friendly' },
                  { id: 'Intermediate', title: 'Intermediate', desc: '2–5 yrs · Proven portfolio required', badge: null },
                  { id: 'Expert', title: 'Expert', desc: '5+ yrs · High complexity & architecture', badge: null },
                ].map((item) => {
                  const isChecked = selectedExperience === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedExperience(item.id)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-indigo-50/80 border-indigo-400 ring-1 ring-indigo-400'
                          : 'bg-white border-slate-200/90 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="expLevel"
                            checked={isChecked}
                            onChange={() => setSelectedExperience(item.id)}
                            className="text-indigo-600 focus:ring-indigo-500 shrink-0"
                          />
                          <span className="text-xs font-bold text-slate-900">{item.title}</span>
                        </div>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[9px] font-bold">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 pl-5 leading-tight">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Jargon-Free Project Types & Protections */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800">
                5. Project Security & Type
              </label>

              <div className="space-y-2">
                {/* Live SmartBid Auctions */}
                <label className={`block p-2.5 rounded-xl border cursor-pointer transition-all ${
                  onlyAuction 
                    ? 'bg-indigo-50/80 border-indigo-400 ring-1 ring-indigo-400' 
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}>
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={onlyAuction}
                      onChange={(e) => setOnlyAuction(e.target.checked)}
                      className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="text-xs font-bold text-slate-900">Live Bidding Projects (SmartBid)</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">
                        Freelancers compete with live bids. Clients award contracts fast within 24–48 hours.
                      </p>
                    </div>
                  </div>
                </label>

                {/* Verified Payment Clients */}
                <label className={`block p-2.5 rounded-xl border cursor-pointer transition-all ${
                  onlyVerifiedClient 
                    ? 'bg-emerald-50/80 border-emerald-400 ring-1 ring-emerald-400' 
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}>
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={onlyVerifiedClient}
                      onChange={(e) => setOnlyVerifiedClient(e.target.checked)}
                      className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-xs font-bold text-slate-900">Verified Payment Clients Only</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">
                        Clients with bank-verified Indian KYC & funds deposited upfront in milestone vault.
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Trust note for beginners */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[10px] text-slate-600 leading-relaxed flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Payment Guarantee:</strong> Contract funds are pre-locked in the RBI-compliant Project Vault before you start work.
              </span>
            </div>

            {/* Clear Filters Button */}
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedExperience('All');
                setOnlyAuction(false);
                setOnlyVerifiedClient(false);
                setMaxBudget(150000);
              }}
              className="w-full py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Clear All Filters</span>
            </button>
          </div>
        </div>

        {/* Right Project List */}
        <div className="lg:col-span-3 space-y-4">
          {/* Controls Bar */}
          <div className="p-3 bg-white rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-800">
              Showing <span className="font-mono text-indigo-700">{filteredProjects.length}</span> matching projects
            </span>

            <div className="flex items-center gap-2">
              <span className="text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="px-2.5 py-1 text-xs border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-indigo-500"
              >
                <option value="newest">Newest First</option>
                <option value="budget_high">Highest Budget</option>
                <option value="proposals_low">Fewest Proposals (High Opportunity)</option>
              </select>
            </div>
          </div>

          {/* Project Cards Feed */}
          <div className="space-y-4">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span>{project.category}</span>
                      <span>·</span>
                      <span>{project.createdAt}</span>
                      <span>·</span>
                      <span>{project.experienceLevel} level</span>
                      {project.workType === 'direct_task' && (
                        <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold rounded text-[10px] flex items-center gap-1">
                          <Zap className="w-3 h-3 text-indigo-600" />
                          <span>Direct Work · No Bidding</span>
                        </span>
                      )}
                    </div>

                    <h2 
                      onClick={() => navigate('project-detail', { id: project.id })}
                      className="text-base font-bold text-slate-900 hover:text-indigo-600 cursor-pointer transition-colors"
                    >
                      {project.title}
                    </h2>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs text-slate-500 block">
                      {project.workType === 'direct_task' ? 'Fixed Payout' : 'Estimated Budget'}
                    </span>
                    <span className="text-base font-mono font-bold text-slate-900 tabular-nums">
                      {project.workType === 'direct_task'
                        ? `₹${(project.fixedPriceINR || project.budgetMaxINR).toLocaleString('en-IN')}`
                        : `₹${project.budgetMinINR.toLocaleString('en-IN')} - ₹${project.budgetMaxINR.toLocaleString('en-IN')}`}
                    </span>
                    <span className="text-[11px] text-indigo-700 block font-medium capitalize">
                      {project.workType === 'direct_task' ? '100% Vault Funded' : `${project.budgetType} Price`}
                    </span>
                  </div>
                </div>

                {/* Description Preview */}
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {project.description}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5">
                  {project.skills.map((skill, idx) => (
                    <span key={idx} className="text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Milestone or Deliverable requirements preview */}
                {project.workType === 'direct_task' && project.deliverableRequirements && project.deliverableRequirements.length > 0 ? (
                  <div className="p-2.5 bg-indigo-50/70 rounded-lg border border-indigo-100 text-[11px] text-slate-700 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-indigo-900">Required Deliverable:</span>
                    <span className="truncate">{project.deliverableRequirements[0]}</span>
                    {project.deliverableRequirements.length > 1 && (
                      <span className="text-slate-500 font-mono text-[10px]">
                        (+{project.deliverableRequirements.length - 1} more)
                      </span>
                    )}
                  </div>
                ) : project.milestoneRequirements && project.milestoneRequirements.length > 0 ? (
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-600 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>Project Vault Milestones:</span>
                    <span className="font-mono text-slate-900">
                      {project.milestoneRequirements.length} structured milestones proposed by client
                    </span>
                  </div>
                ) : null}

                {/* Footer details & Action */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-4 text-slate-600">
                    <span className="flex items-center gap-1">
                      {project.clientVerified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      <span className="font-semibold text-slate-800">{project.clientCompany}</span>
                    </span>
                    <span>{project.clientLocation}</span>
                    <span className="font-mono text-slate-500">
                      {project.workType === 'direct_task' 
                        ? (project.directSubmission ? '🟢 Deliverable Submitted' : '⚡ Instant Claim & Submit')
                        : `${project.proposalsCount} proposals`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {project.workType === 'direct_task' ? (
                      <button
                        type="button"
                        onClick={() => navigate('project-detail', { id: project.id })}
                        className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs ${
                          project.directSubmission
                            ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{project.directSubmission ? 'View Submitted Deliverable' : 'Claim & Submit Work (No Bidding)'}</span>
                      </button>
                    ) : project.biddingMode === 'auction' ? (
                      <button
                        type="button"
                        onClick={() => setActiveAuctionProject(project)}
                        className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors flex items-center gap-1.5"
                      >
                        <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Live SmartBid Auction (₹{project.auctionSettings?.lowestCurrentBidINR.toLocaleString('en-IN')})</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate('project-detail', { id: project.id })}
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
                      >
                        Submit Proposal
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredProjects.length === 0 && (
              <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
                <Search className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="text-sm font-bold text-slate-900">No Projects Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {projects.length === 0 ? 'No projects have been posted yet. Clients can post work from the Post Work menu.' : selectedCategory !== 'All' && !projects.some(pr => pr.category === selectedCategory) ? `No projects in ${selectedCategory} yet. When a client posts work in this field, it will show here.` : 'No projects match your current filter criteria. Try adjusting your search keywords or resetting filters.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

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