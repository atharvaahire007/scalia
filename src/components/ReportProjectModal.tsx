import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Flag, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ReportProjectModalProps {
  projectTitle: string;
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ReportProjectModal: React.FC<ReportProjectModalProps> = ({
  projectTitle,
  projectId,
  isOpen,
  onClose
}) => {
  const { showToast } = useApp();
  const [violationType, setViolationType] = useState('Off-platform payment solicitation');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'Project Report Logged',
        'Our compliance integrity team has received your report and placed this listing under review.',
        'warning'
      );
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-rose-400" />
            <span className="text-sm font-bold text-white">Report Listing for Policy Violation</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Project context */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs">
          <span className="text-slate-500">Target Project:</span>
          <p className="font-bold text-slate-900 mt-0.5 line-clamp-1">{projectTitle}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Reason for Report</label>
            <select
              value={violationType}
              onChange={(e) => setViolationType(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-rose-500 text-xs"
            >
              <option>Off-platform payment solicitation (circumventing Project Vault)</option>
              <option>Misleading scope or predatory budget terms</option>
              <option>Plagiarized project brief / IP infringement</option>
              <option>Spam, duplicate or automated scraping listing</option>
              <option>Requests uncompensated free sample work</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Specific Incident Details (Optional)</label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide context or screenshot references to assist our compliance officer..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-rose-500 text-xs bg-white"
            />
          </div>

          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2 text-rose-950 text-[11px] leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>
              All reports are audited with strict confidentiality. Legitimate reports safeguard our community from fraudulent payment risks.
            </span>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md transition-colors shadow-xs"
            >
              {isSubmitting ? 'Filing Report...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
