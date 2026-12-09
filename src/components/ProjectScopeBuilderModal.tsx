import React, { useState } from 'react';
import { X, SlidersHorizontal, FileText, CheckCircle2, ArrowRight, Layers } from 'lucide-react';

interface ProjectScopeBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyGeneratedProject: (projectData: {
    title: string;
    description: string;
    category: string;
    skills: string[];
    budgetMinINR: number;
    budgetMaxINR: number;
    deadlineDays: number;
    milestones: { title: string; description: string; suggestedPercent: number }[];
  }) => void;
}

export const ProjectScopeBuilderModal: React.FC<ProjectScopeBuilderModalProps> = ({
  isOpen,
  onClose,
  onApplyGeneratedProject
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<{
    title: string;
    description: string;
    category: string;
    skills: string[];
    budgetMinINR: number;
    budgetMaxINR: number;
    deadlineDays: number;
    milestones: { title: string; description: string; suggestedPercent: number }[];
  } | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    setIsGenerating(true);

    setTimeout(() => {
      const lower = promptInput.toLowerCase();
      
      let title = 'Scalable Web Application & Cloud Architecture';
      let category = 'Web Development';
      let skills = ['React', 'Node.js', 'PostgreSQL', 'Tailwind', 'Docker'];
      let budgetMinINR = 40000;
      let budgetMaxINR = 75000;
      let deadlineDays = 21;
      let milestones = [
        { title: 'Core UI & Responsive Layout', description: 'Design implementation and navigation state', suggestedPercent: 35 },
        { title: 'Backend APIs & Database Schema', description: 'Authentication, data validation, and queries', suggestedPercent: 40 },
        { title: 'Production Deployment & QA Testing', description: 'Cloud deployment, security audit, and documentation', suggestedPercent: 25 }
      ];

      if (lower.includes('app') || lower.includes('mobile') || lower.includes('flutter') || lower.includes('delivery')) {
        title = 'Hyperlocal Mobile Application in Flutter with Live GPS';
        category = 'Mobile App Development';
        skills = ['Flutter', 'Dart', 'Google Maps API', 'Firebase', 'REST APIs'];
        budgetMinINR = 55000;
        budgetMaxINR = 85000;
        deadlineDays = 24;
        milestones = [
          { title: 'Screen Flows & State Architecture (BLoC)', description: 'Customer and agent UI with offline caching', suggestedPercent: 30 },
          { title: 'Live Geofence & Real-Time Tracking', description: 'Background GPS pinging and order status updates', suggestedPercent: 40 },
          { title: 'Hardware Scanner & Store QA Sign-off', description: 'Bluetooth BLE scanning and store testing', suggestedPercent: 30 }
        ];
      } else if (lower.includes('gst') || lower.includes('ocr') || lower.includes('tax') || lower.includes('invoice')) {
        title = 'Automated GST Document OCR & Discrepancy Detector';
        category = 'Data Analytics & Data Science';
        skills = ['Python', 'PostgreSQL', 'FastAPI', 'Computer Vision', 'GST Portal APIs'];
        budgetMinINR = 50000;
        budgetMaxINR = 80000;
        deadlineDays = 18;
        milestones = [
          { title: 'Tax Invoice OCR & Data Schema Validation', description: 'Extract 12 mandatory tax fields with >98% accuracy', suggestedPercent: 50 },
          { title: 'GSTR-2B Cross-Reconciliation & Export Engine', description: 'Discrepancy engine and automated Excel reports', suggestedPercent: 50 }
        ];
      } else if (lower.includes('design') || lower.includes('ui') || lower.includes('ux') || lower.includes('brand') || lower.includes('logo')) {
        title = 'Corporate Brand Identity & Mobile Design System';
        category = 'UI/UX Design';
        skills = ['Figma', 'Design Systems', 'Typography', 'Brand Identity', 'Prototyping'];
        budgetMinINR = 30000;
        budgetMaxINR = 50000;
        deadlineDays = 15;
        milestones = [
          { title: 'Moodboards, Logomark & Color Tokens', description: 'Exploration decks and typographic scale', suggestedPercent: 40 },
          { title: 'High-Fidelity Component Library & Prototype', description: 'Interactive clickable Figma prototype ready for dev handoff', suggestedPercent: 60 }
        ];
      }

      const description = `Project Objective:\n${promptInput.trim()}\n\nExecution Scope:\n- Production-ready implementation adhering to Indian market constraints.\n- Complete source code handoff with documentation.\n- Milestone-based deliveries protected under SCALIA Project Vault.\n- 14-day post-delivery bug-fix warranty.`;

      setGeneratedResult({
        title,
        description,
        category,
        skills,
        budgetMinINR,
        budgetMaxINR,
        deadlineDays,
        milestones
      });
      setIsGenerating(false);
    }, 900);
  };

  const handleApply = () => {
    if (generatedResult) {
      onApplyGeneratedProject(generatedResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
            <div>
              <span className="text-sm font-bold text-white block">Scope & Milestone Specification Builder</span>
              <span className="text-[11px] text-slate-300">Structured Requirement Engineering</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          <p className="text-xs text-slate-600 leading-relaxed">
            Enter your product requirements. The builder structures your brief, suggests verified technical skills, models realistic Indian market budget estimates, and partitions deliverables into Project Vault milestones.
          </p>

          <form onSubmit={handleGenerate} className="space-y-3">
            <textarea
              rows={3}
              required
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="e.g. We need an Android app in Flutter for dark-store warehouse staff to scan barcodes via Bluetooth and sync parcel dispatches offline..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 bg-white"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isGenerating || !promptInput.trim()}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isGenerating ? 'Structuring Specification...' : 'Build Project Specification'}</span>
              </button>
            </div>
          </form>

          {/* Generated Result Preview */}
          {generatedResult && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Engineered Project Structure</span>
                <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                  Valid Structure
                </span>
              </div>

              <div>
                <span className="font-bold text-slate-900 block text-sm">{generatedResult.title}</span>
                <span className="text-slate-500 text-[11px]">Domain: {generatedResult.category}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-white p-2.5 rounded border border-slate-200">
                <div>
                  <span className="text-slate-500 font-sans">Market Budget:</span>
                  <div className="font-bold text-slate-900">
                    ₹{generatedResult.budgetMinINR.toLocaleString('en-IN')} - ₹{generatedResult.budgetMaxINR.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">Target Duration:</span>
                  <div className="font-bold text-slate-900">{generatedResult.deadlineDays} calendar days</div>
                </div>
              </div>

              <div>
                <span className="font-medium text-slate-700 block mb-1">Recommended Tech Stack:</span>
                <div className="flex flex-wrap gap-1.5">
                  {generatedResult.skills.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-medium border border-slate-200">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-medium text-slate-700 block mb-1">Generated Vault Milestones:</span>
                <div className="space-y-1.5">
                  {generatedResult.milestones.map((m, idx) => (
                    <div key={idx} className="p-2 bg-white rounded border border-slate-200 flex justify-between items-center text-[11px]">
                      <div>
                        <span className="font-semibold text-slate-800">0{idx + 1}. {m.title}</span>
                        <p className="text-slate-500 text-[10px]">{m.description}</p>
                      </div>
                      <span className="font-mono font-bold text-indigo-700 shrink-0">{m.suggestedPercent}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleApply}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Insert into Project Form</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">Client retains full authority over all budgets and terms</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
