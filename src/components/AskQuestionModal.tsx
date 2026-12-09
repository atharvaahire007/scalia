import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, HelpCircle, Send, CheckCircle2 } from 'lucide-react';

interface AskQuestionModalProps {
  projectTitle: string;
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const AskQuestionModal: React.FC<AskQuestionModalProps> = ({
  projectTitle,
  projectId,
  isOpen,
  onClose
}) => {
  const { showToast, currentUser } = useApp();
  const [questionText, setQuestionText] = useState('');
  const [category, setCategory] = useState('Scope & Deliverables');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      showToast(
        'Clarification Question Submitted',
        `Your question regarding "${category}" has been posted to the client.`,
        'success'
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
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-bold text-white">Ask Public Clarification Question</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Project context */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs">
          <span className="text-slate-500">Project:</span>
          <p className="font-bold text-slate-900 mt-0.5 line-clamp-1">{projectTitle}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Question Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-indigo-500 text-xs"
            >
              <option>Scope & Deliverables</option>
              <option>Technical Stack & Architecture</option>
              <option>Timeline & Milestone Phasing</option>
              <option>Assets & API Credentials</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Your Question for the Client</label>
            <textarea
              rows={4}
              required
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="e.g. Will design Figma tokens be provided upfront or should design tokens be created as part of milestone 1?"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 text-xs bg-white"
            />
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Public clarifications are visible to all bidders to maintain open fairness and transparent technical expectations.
          </p>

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
              disabled={isSubmitting || !questionText.trim()}
              className="px-4 py-1.5 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Posting...' : 'Post Question'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
