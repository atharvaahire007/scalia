import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/mockData';
import { KaamScoreModal } from '../components/KaamScoreModal';
import { getFreelancerRatingSummary } from '../lib/ratings';
import { 
  Search, 
  MapPin, 
  ShieldCheck, 
  Star, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  Eye,
  MessageSquare,
  Award,
  Filter,
  RotateCcw,
  X,
  Sparkles
} from 'lucide-react';

interface TalentViewProps {
  initialSearch?: string;
  initialCategory?: string;
  navigate: (route: string, params?: Record<string, string>) => void;
}

export const TalentView: React.FC<TalentViewProps> = ({ 
  initialSearch = '', 
  initialCategory = 'All', 
  navigate 
}) => {
  const { freelancers, reviews } = useApp();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [maxHourlyRate, setMaxHourlyRate] = useState<number>(3000);
  const [minStarRating, setMinStarRating] = useState<number>(0);
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedScoreFreelancer, setSelectedScoreFreelancer] = useState<any>(null);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  const filteredFreelancers = useMemo(() => {
    return freelancers.filter(fl => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = fl.name.toLowerCase().includes(query);
        const matchesTitle = fl.title.toLowerCase().includes(query);
        const matchesSkill = fl.skills.some(s => s.toLowerCase().includes(query));
        const matchesBio = fl.bio.toLowerCase().includes(query);
        if (!matchesName && !matchesTitle && !matchesSkill && !matchesBio) return false;
      }

      // Category
      if (selectedCategory !== 'All' && fl.category !== selectedCategory) {
        return false;
      }

      // Max Rate
      if (fl.hourlyRateINR > maxHourlyRate) {
        return false;
      }

      // Minimum 5-Star Rating
      const { rating } = getFreelancerRatingSummary(fl, reviews);
      if (rating < minStarRating) {
        return false;
      }

      // City
      if (selectedCity !== 'All' && fl.city !== selectedCity) {
        return false;
      }

      return true;
    });
  }, [freelancers, reviews, searchTerm, selectedCategory, maxHourlyRate, minStarRating, selectedCity]);

  const cities = ['All', 'Bengaluru', 'Mumbai', 'Pune', 'Chennai', 'Gurgaon', 'Nagpur', 'Hyderabad'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Hire Verified Indian Freelancers</h1>
          <p className="text-xs text-slate-600 mt-1">
            Top Indian developers, designers, chartered accountants, and domain experts vetted through 5-star client reviews and KYC verification.
          </p>
        </div>
      </div>

      {/* Main Grid: Left Filters + Right Talent Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Filters - Beginner Friendly */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-6 sticky top-20">
            {/* Header & Reset */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700">
                  <Filter className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Filter Talent</h3>
                  <p className="text-[10px] text-slate-500">
                    {filteredFreelancers.length} of {freelancers.length} available
                  </p>
                </div>
              </div>

              {(searchTerm || selectedCategory !== 'All' || maxHourlyRate < 3000 || minStarRating > 0 || selectedCity !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                    setMaxHourlyRate(3000);
                    setMinStarRating(0);
                    setSelectedCity('All');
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
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-700 leading-snug flex items-start gap-2">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Quick Hire:</strong> All talent profiles feature verified KYC and authentic 5-star reviews from completed contracts.
              </span>
            </div>

            {/* 1. Search Talent with Quick Tags */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                1. Search by Name or Skill
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="e.g. React, UI/UX, Python, CA..."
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
                <span className="text-[10px] text-slate-400 block mb-1">Popular skills:</span>
                <div className="flex flex-wrap gap-1">
                  {['React', 'Figma', 'FastAPI', 'Node.js', 'Tax / GST', 'Mobile'].map((tag) => {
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

            {/* 2. Domain Category */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800">
                2. Professional Domain
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white cursor-pointer"
              >
                <option value="All">All Domains ({freelancers.length} available)</option>
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* 3. Max Hourly Rate */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-baseline">
                <label className="block text-xs font-bold text-slate-800">
                  3. Max Hourly Rate
                </label>
                <span className="font-mono font-bold text-xs text-indigo-700">
                  {maxHourlyRate >= 3000 ? 'Any Rate' : `Up to ₹${maxHourlyRate.toLocaleString('en-IN')}/hr`}
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={3000}
                step={100}
                value={maxHourlyRate}
                onChange={(e) => setMaxHourlyRate(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>₹500/hr</span>
                <span>₹1,800/hr</span>
                <span>₹3,000/hr+</span>
              </div>
            </div>

            {/* 4. Minimum 5-Star Rating */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-baseline">
                <div>
                  <label className="block text-xs font-bold text-slate-800">
                    4. Min Star Rating
                  </label>
                  <span className="text-[10px] text-slate-400">Verified client review rating</span>
                </div>
                <span className="font-mono font-bold text-xs text-amber-700 inline-flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {minStarRating.toFixed(1)}+ / 5.0
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={5.0}
                step={0.5}
                value={minStarRating}
                onChange={(e) => setMinStarRating(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0★ (All)</span>
                <span>3.0★+</span>
                <span>5.0★</span>
              </div>
            </div>

            {/* 5. Indian City */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800">
                5. Location / Metro City
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-white cursor-pointer"
              >
                {cities.map(c => (
                  <option key={c} value={c}>{c === 'All' ? 'All Locations (Pan-India)' : c}</option>
                ))}
              </select>
            </div>

            {/* Clear Filters */}
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setMaxHourlyRate(3000);
                setMinStarRating(0);
                setSelectedCity('All');
              }}
              className="w-full py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Clear All Filters</span>
            </button>
          </div>
        </div>

        {/* Right Freelancers List */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              Found <span className="font-mono text-indigo-700">{filteredFreelancers.length}</span> verified professionals
            </span>
          </div>

          <div className="space-y-4">
            {filteredFreelancers.map((fl) => {
              const summary = getFreelancerRatingSummary(fl, reviews);
              return (
              <div
                key={fl.id}
                className="p-6 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={fl.avatar}
                      alt={fl.name}
                      className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 
                          onClick={() => navigate('freelancer-profile', { username: fl.userId })}
                          className="text-base font-bold text-slate-900 hover:text-indigo-600 cursor-pointer transition-colors"
                        >
                          {fl.name}
                        </h2>
                        {fl.kycVerified && (
                          <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>KYC Verified</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-slate-700 mt-0.5">{fl.title}</p>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{fl.city}, {fl.state}</span>
                        </span>
                        <span>·</span>
                        <span>{fl.availability}</span>
                      </div>
                    </div>
                  </div>

                  {/* 5-Star Rating & Reviews Button */}
                  <div className="flex flex-col sm:items-end shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedScoreFreelancer(fl)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-amber-50 text-slate-900 border border-slate-200 rounded-md text-xs font-semibold transition-colors"
                      title="Inspect 5-Star Ratings & Verified Client Reviews"
                    >
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= Math.round(summary.rating)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-mono tabular-nums font-bold text-slate-900">{summary.rating.toFixed(1)}</span>
                      <span className="text-[11px] text-slate-500 font-normal">({summary.reviewCount} reviews)</span>
                    </button>
                    <span className="text-xs font-mono font-bold text-slate-900 mt-2 tabular-nums">
                      ₹{fl.hourlyRateINR.toLocaleString('en-IN')}/hr
                    </span>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-xs text-slate-600 leading-relaxed">
                  {fl.bio}
                </p>

                {/* Skills */}
                <div className="flex flex-wrap gap-1.5">
                  {fl.skills.map((skill, idx) => (
                    <span key={idx} className="text-xs text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded">
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Portfolio Snippet */}
                {fl.portfolio.length > 0 && (
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                      Featured Milestone Project
                    </span>
                    <span className="font-bold text-slate-900 block">{fl.portfolio[0].title}</span>
                    <p className="text-slate-600 text-[11px] mt-0.5">{fl.portfolio[0].description}</p>
                    {fl.portfolio[0].metrics && (
                      <span className="text-emerald-700 font-mono text-[11px] font-semibold mt-1 block">
                        Result: {fl.portfolio[0].metrics}
                      </span>
                    )}
                  </div>
                )}

                {/* Footer Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-4 text-slate-500 font-mono">
                    <span>{fl.kaamScore.totalCompletedProjects} completed</span>
                    <span>·</span>
                    <span>{fl.kaamScore.onTimeDeliveryPercentage}% on-time</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('messages')}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('freelancer-profile', { username: fl.userId })}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
                    >
                      View Full Profile
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </div>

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
    </div>
  );
};
