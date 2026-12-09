import React, { useState, useMemo, useRef, useEffect } from 'react';
import { CATEGORIES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  ArrowRight, 
  Code, 
  Smartphone, 
  Cpu, 
  BarChart2, 
  Palette, 
  Image, 
  Video, 
  FileText, 
  Languages, 
  TrendingUp, 
  Share2, 
  Target, 
  Clock, 
  CreditCard, 
  Briefcase, 
  ShieldCheck, 
  Compass, 
  Box, 
  Camera, 
  Music, 
  BookOpen, 
  Headphones, 
  Users, 
  Shield, 
  Cloud, 
  Layers, 
  Grid,
  ChevronRight,
  Sparkles as SparklesIcon,
  CheckCircle2,
  ExternalLink,
  SlidersHorizontal,
  X
} from 'lucide-react';

interface SolutionsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  navigate: (route: string, params?: Record<string, string>) => void;
  showToast: (title: string, description?: string, type?: 'success' | 'info' | 'warning') => void;
}

// Icon mapper for categories
const getCategoryIcon = (iconName: string, className: string = "w-4 h-4") => {
  switch (iconName) {
    case 'Code': return <Code className={className} />;
    case 'Smartphone': return <Smartphone className={className} />;
    case 'Cpu': return <Cpu className={className} />;
    case 'BarChart2': return <BarChart2 className={className} />;
    case 'Palette': return <Palette className={className} />;
    case 'Image': return <Image className={className} />;
    case 'Video': return <Video className={className} />;
    case 'FileText': return <FileText className={className} />;
    case 'Languages': return <Languages className={className} />;
    case 'TrendingUp': return <TrendingUp className={className} />;
    case 'Share2': return <Share2 className={className} />;
    case 'Target': return <Target className={className} />;
    case 'Clock': return <Clock className={className} />;
    case 'CreditCard': return <CreditCard className={className} />;
    case 'Briefcase': return <Briefcase className={className} />;
    case 'ShieldCheck': return <ShieldCheck className={className} />;
    case 'Compass': return <Compass className={className} />;
    case 'Box': return <Box className={className} />;
    case 'Camera': return <Camera className={className} />;
    case 'Music': return <Music className={className} />;
    case 'BookOpen': return <BookOpen className={className} />;
    case 'Headphones': return <Headphones className={className} />;
    case 'Users': return <Users className={className} />;
    case 'Shield': return <Shield className={className} />;
    case 'Cloud': return <Cloud className={className} />;
    case 'Layers': return <Layers className={className} />;
    case 'Search': return <Search className={className} />;
    default: return <Grid className={className} />;
  }
};

// Domain Groups definition for structured display
const DOMAIN_GROUPS = [
  {
    title: 'Software & Web Development',
    badge: 'IT & Engineering',
    categoryIds: ['web-dev', 'mobile-dev', 'no-code', 'other-services']
  },
  {
    title: 'Cloud, Cybersecurity & AI',
    badge: 'Systems & Data',
    categoryIds: ['cloud-devops', 'cybersecurity', 'ai-ml', 'data-science']
  },
  {
    title: 'Design, Video & Multimedia',
    badge: 'Creative & Visual',
    categoryIds: ['video-animation', 'ui-ux', 'graphic-branding', 'cad-3d', 'music-audio', 'photography', 'architecture-interior']
  },
  {
    title: 'Growth, Business & Finance',
    badge: 'Operations & Strategy',
    categoryIds: ['digital-marketing', 'content-writing', 'accounting-bookkeeping', 'finance-consulting', 'legal-compliance', 'sales-leads', 'translation-regional', 'social-media', 'virtual-assistance', 'customer-support', 'hr-recruitment', 'tutoring-education', 'research-data-entry']
  }
];

export const SolutionsDropdown: React.FC<SolutionsDropdownProps> = ({
  isOpen,
  onClose,
  navigate,
  showToast
}) => {
  const { projects, freelancers, currentUser } = useApp();
  // Hiring talent is only for client accounts
  const isClient = currentUser?.role === 'client';
  const openProjectsTotal = projects.filter(p => !p.status || p.status === 'open').length;
  // Real number of open projects posted by clients in each category
  const countFor = (categoryName: string) =>
    projects.filter(p => p.category === categoryName && (!p.status || p.status === 'open')).length;

  const [searchFilter, setSearchFilter] = useState('');
  const [requestedDestination, setTargetDestination] = useState<'projects' | 'talent'>('projects');
  const targetDestination: 'projects' | 'talent' = isClient ? requestedDestination : 'projects';
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
      // Auto-focus search input if opened
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Filtered categories
  const filteredCategories = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(cat => {
      const matchName = cat.name.toLowerCase().includes(q);
      const matchSkills = cat.popularSkills?.some(s => s.toLowerCase().includes(q));
      return matchName || matchSkills;
    });
  }, [searchFilter]);

  const handleCategoryClick = (categoryName: string) => {
    onClose();
    if (targetDestination === 'projects') {
      navigate('projects', { category: categoryName });
      showToast(
        `Browsing Projects: ${categoryName}`,
        'Filtered all open contracts and SmartBid reverse auctions in this domain.',
        'info'
      );
    } else {
      navigate('talent', { category: categoryName });
      showToast(
        `Browsing Talent: ${categoryName}`,
        'Filtered top verified Indian freelancers with 5-star client reviews.',
        'info'
      );
    }
  };

  const trendingQuickPicks = [
    { label: 'Video Editing', category: 'Video Editing & Animation' },
    { label: 'UI/UX Design', category: 'UI/UX Design' },
    { label: 'Web Development', category: 'Web Development' },
    { label: 'Mobile Apps (Flutter)', category: 'Mobile App Development' },
    { label: 'Cloud & DevOps', category: 'Cloud & DevOps' },
    { label: 'Cybersecurity', category: 'Cybersecurity' },
    { label: 'AI & Automation', category: 'AI, Machine Learning & Automation' },
    { label: 'Data Science & BI', category: 'Data Analytics & Data Science' },
    { label: 'GST & Accounting', category: 'Accounting & Bookkeeping' }
  ];

  if (!isOpen) return null;

  return (
    <div 
      ref={dropdownRef}
      className="absolute top-full left-0 right-0 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900">
        {/* Top Control Bar */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm sm:text-base">
                Solutions Directory · All 28+ IT & Professional Fields
              </span>
              <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                Interactive Marketplace
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any category to instantly explore active projects or hire verified talent with 5-star reviews.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Direct Target Selector */}
            {isClient && (
            <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-[11px] text-slate-400 font-medium px-2 hidden sm:inline">
                Direct To:
              </span>
              <button
                type="button"
                onClick={() => setTargetDestination('projects')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  targetDestination === 'projects'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Browse Projects</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetDestination('talent')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  targetDestination === 'talent'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Hire Talent</span>
              </button>
            </div>
            )}

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors ml-auto sm:ml-0"
              title="Close Solutions menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Search & Quick Filter Tags */}
        <div className="px-6 py-3.5 bg-white border-b border-slate-100 flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search services (e.g., video editing, UI/UX, Flutter, Kubernetes, VAPT, GST, Figma)..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 bg-slate-50/50"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick-Pick Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 shrink-0 text-[11px]">
            <span className="text-slate-400 font-medium shrink-0">Popular:</span>
            {trendingQuickPicks.slice(0, 5).map((pick, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleCategoryClick(pick.category)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 rounded-md transition-colors shrink-0 font-medium border border-transparent hover:border-indigo-200"
              >
                {pick.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Categories Grid */}
        <div className="p-6 max-h-[62vh] overflow-y-auto">
          {searchFilter.trim() ? (
            // Search Results Grid
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-4">
                Found {filteredCategories.length} matching field{filteredCategories.length === 1 ? '' : 's'} for "{searchFilter}"
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {filteredCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryClick(cat.name)}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-indigo-100 text-slate-700 group-hover:text-indigo-700 flex items-center justify-center transition-colors">
                          {getCategoryIcon(cat.icon, "w-4 h-4")}
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">
                          {countFor(cat.name) === 0 ? 'No projects yet' : `${countFor(cat.name)} active`}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                        {cat.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                        {cat.popularSkills.slice(0, 3).join(' · ')}
                      </p>
                    </div>

                    <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-indigo-600 font-medium">
                      <span>{targetDestination === 'projects' ? 'Browse Projects' : 'Hire Talent'}</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // Categorized 4-Column Layout
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {DOMAIN_GROUPS.map((group, groupIndex) => {
                const groupCategories = CATEGORIES.filter(cat => 
                  group.categoryIds.includes(cat.id)
                );

                return (
                  <div key={groupIndex} className="space-y-3">
                    <div className="pb-2 border-b border-slate-200 flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        {group.title}
                      </h3>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                        {group.badge}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {groupCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryClick(cat.name)}
                          className="w-full p-2.5 rounded-xl hover:bg-slate-100 text-left transition-all group flex items-start gap-3 border border-transparent hover:border-slate-200"
                        >
                          <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-white text-slate-700 group-hover:text-indigo-600 flex items-center justify-center shrink-0 transition-colors mt-0.5 shadow-2xs">
                            {getCategoryIcon(cat.icon, "w-3.5 h-3.5")}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                                {cat.name}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                {countFor(cat.name)}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                              {cat.popularSkills.slice(0, 3).join(' · ')}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Footer Actions */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              All engagements covered by <strong className="text-slate-900">Project Vault™</strong> milestone protection &amp; <strong className="text-slate-900">5-Star Verified Reviews</strong>.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('projects');
              }}
              className="text-slate-700 hover:text-slate-900 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>{openProjectsTotal === 0 ? 'Browse All Projects' : `View All ${openProjectsTotal} Project${openProjectsTotal > 1 ? 's' : ''}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {isClient && (
              <>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('talent');
              }}
              className="text-indigo-700 hover:text-indigo-900 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>{freelancers.length === 0 ? 'Explore Freelancers' : `Explore ${freelancers.length} Freelancer${freelancers.length > 1 ? 's' : ''}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};