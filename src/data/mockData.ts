import {
  Project,
  FreelancerProfile,
  Contract,
  PaymentTransaction,
  PayoutRequest,
  Dispute,
  Review,
  Conversation,
  Message,
  NotificationItem,
  PlatformFeeSettings,
  Proposal
} from '../types';

export type CategoryItem = { id: string; name: string; icon: string; count: number; popularSkills: string[] };

// Live number of open projects per category. Updated from the real projects list (see AppContext).
const liveCategoryCounts: Record<string, number> = {};
export const setLiveCategoryCounts = (projects: Array<{ category: string; status?: string }>) => {
  Object.keys(liveCategoryCounts).forEach(k => delete liveCategoryCounts[k]);
  projects.forEach(p => {
    if (!p.status || p.status === 'open') {
      liveCategoryCounts[p.category] = (liveCategoryCounts[p.category] || 0) + 1;
    }
  });
};

const RAW_CATEGORIES: Omit<CategoryItem, 'count'>[] = [
  { id: 'web-dev', name: 'Web Development', icon: 'Code', popularSkills: ['React', 'Next.js', 'Node.js', 'TypeScript', 'Tailwind'] },
  { id: 'mobile-dev', name: 'Mobile App Development', icon: 'Smartphone', popularSkills: ['Flutter', 'React Native', 'Kotlin', 'Swift', 'iOS'] },
  { id: 'ai-ml', name: 'AI, Machine Learning & Automation', icon: 'Cpu', popularSkills: ['LangChain', 'Python', 'PyTorch', 'Gemini API', 'n8n'] },
  { id: 'data-science', name: 'Data Analytics & Data Science', icon: 'BarChart2', popularSkills: ['PowerBI', 'SQL', 'Tableau', 'Pandas', 'Looker'] },
  { id: 'ui-ux', name: 'UI/UX Design', icon: 'Palette', popularSkills: ['Figma', 'Design Systems', 'Wireframing', 'User Testing', 'Prototyping'] },
  { id: 'graphic-branding', name: 'Graphic Design & Branding', icon: 'Image', popularSkills: ['Illustrator', 'Photoshop', 'Brand Identity', 'Packaging', 'Typography'] },
  { id: 'video-animation', name: 'Video Editing & Animation', icon: 'Video', popularSkills: ['Premiere Pro', 'After Effects', 'Reels Editing', 'Color Grading', 'DaVinci'] },
  { id: 'content-writing', name: 'Content Writing & Copywriting', icon: 'FileText', popularSkills: ['SEO Writing', 'B2B Copywriting', 'Blogs', 'Technical Writing', 'Ghostwriting'] },
  { id: 'translation-regional', name: 'Translation & Regional Languages', icon: 'Languages', popularSkills: ['Hindi', 'Tamil', 'Marathi', 'Telugu', 'Bengali', 'Gujarati'] },
  { id: 'digital-marketing', name: 'Digital Marketing & SEO', icon: 'TrendingUp', popularSkills: ['Meta Ads', 'Google Ads', 'Technical SEO', 'CRO', 'Email Marketing'] },
  { id: 'social-media', name: 'Social Media Management', icon: 'Share2', popularSkills: ['Instagram Growth', 'LinkedIn Strategy', 'Community Building', 'Content Calendar'] },
  { id: 'sales-leads', name: 'Sales & Lead Generation', icon: 'Target', popularSkills: ['Cold Outreach', 'LinkedIn Sales Nav', 'Apollo.io', 'CRM Setup', 'HubSpot'] },
  { id: 'virtual-assistance', name: 'Virtual Assistance', icon: 'Clock', popularSkills: ['Executive Admin', 'Calendar Sync', 'Email Triage', 'Travel Booking'] },
  { id: 'accounting-bookkeeping', name: 'Accounting & Bookkeeping', icon: 'CreditCard', popularSkills: ['Tally Prime', 'QuickBooks', 'GST Filing', 'Zoho Books', 'TDS Reconciliation'] },
  { id: 'finance-consulting', name: 'Finance & Business Consulting', icon: 'Briefcase', popularSkills: ['Financial Modeling', 'Pitch Decks', 'Valuation', 'MIS Reports'] },
  { id: 'legal-compliance', name: 'Legal & Compliance Services', icon: 'ShieldCheck', popularSkills: ['MCA Compliance', 'Contract Drafting', 'IP & Trademark', 'Founders Agreement'] },
  { id: 'architecture-interior', name: 'Architecture & Interior Design', icon: 'Compass', popularSkills: ['AutoCAD', 'SketchUp', '3ds Max', '2D Layouts', 'BOQ Estimation'] },
  { id: 'cad-3d', name: 'CAD & 3D Modeling', icon: 'Box', popularSkills: ['SolidWorks', 'Blender', 'Fusion 360', 'Product Rendering', '3D Printing'] },
  { id: 'photography', name: 'Photography', icon: 'Camera', popularSkills: ['E-commerce Studio', 'Product Photography', 'Food Shoot', 'Retouching'] },
  { id: 'music-audio', name: 'Music & Audio Production', icon: 'Music', popularSkills: ['Podcast Editing', 'Jingles', 'Voiceover (Multi-accent)', 'Sound Design'] },
  { id: 'tutoring-education', name: 'Tutoring & Online Education', icon: 'BookOpen', popularSkills: ['Coding for Kids', 'NEET/JEE Prep', 'Data Science Mentoring', 'Curriculum Design'] },
  { id: 'customer-support', name: 'Customer Support', icon: 'Headphones', popularSkills: ['Freshdesk', 'Zendesk', 'Chat Support', 'Voice Escalation', 'Intercom'] },
  { id: 'hr-recruitment', name: 'HR & Recruitment', icon: 'Users', popularSkills: ['Tech Sourcing', 'Headhunting', 'Payroll Setup', 'Campus Hiring'] },
  { id: 'cybersecurity', name: 'Cybersecurity', icon: 'Shield', popularSkills: ['VAPT', 'Penetration Testing', 'SOC 2 Audit', 'OWASP Top 10', 'Cloud Security'] },
  { id: 'cloud-devops', name: 'Cloud & DevOps', icon: 'Cloud', popularSkills: ['AWS', 'GCP', 'Docker', 'Kubernetes', 'CI/CD Pipelines', 'Terraform'] },
  { id: 'no-code', name: 'No-Code Development', icon: 'Layers', popularSkills: ['Webflow', 'Bubble', 'Airtable', 'Make.com', 'Zapier'] },
  { id: 'research-data-entry', name: 'Research & Data Entry', icon: 'Search', popularSkills: ['Market Intelligence', 'Web Scraping', 'Excel Normalization', 'Data Cleansing'] },
  { id: 'other-services', name: 'Other Professional Services', icon: 'Grid', popularSkills: ['Custom Consulting', 'Event Production', 'Public Relations'] }
];

// `count` is always the real number of open projects in that category.
export const CATEGORIES: CategoryItem[] = RAW_CATEGORIES.map(c =>
  Object.defineProperty({ ...c } as CategoryItem, 'count', {
    enumerable: true,
    get: () => liveCategoryCounts[c.name] || 0
  })
);

// All initial marketplace collections start clean with zero dummy/seed records.
export const INITIAL_FREELANCERS: FreelancerProfile[] = [];
export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_PROPOSALS: Proposal[] = [];
export const INITIAL_CONTRACTS: Contract[] = [];
export const INITIAL_TRANSACTIONS: PaymentTransaction[] = [];
export const INITIAL_PAYOUTS: PayoutRequest[] = [];
export const INITIAL_DISPUTES: Dispute[] = [];
export const INITIAL_REVIEWS: Review[] = [];
export const INITIAL_CONVERSATIONS: Conversation[] = [];
export const INITIAL_MESSAGES: Message[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export const DEFAULT_PLATFORM_SETTINGS: PlatformFeeSettings = {
  freelancerFeePercent: 5.0,
  clientFeePercent: 0.0,
  gstPercent: 18.0,
  tdsPercent: 1.0,
  sandboxMode: true
};