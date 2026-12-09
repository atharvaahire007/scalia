import React, { useState } from 'react';
import { FreelancerProfile, Project } from '../types';
import { useApp } from '../context/AppContext';
import { scoreToStars } from '../lib/ratings';
import { X, Send, Briefcase, Star } from 'lucide-react';

interface InviteToProjectModalProps {
  freelancer: FreelancerProfile;
  isOpen: boolean;
  onClose: () => void;
}

export const InviteToProjectModal: React.FC<InviteToProjectModalProps> = ({
  freelancer,
  isOpen,
  onClose
}) => {
  const { projects, showToast } = useApp();
  const clientProjects = projects.filter(p => p.status === 'open');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    clientProjects[0]?.id || ''
  );
  const [customMessage, setCustomMessage] = useState(
    `Hi ${freelancer.name.split(' ')[0]}, I was impressed by your profile and 5-star client reviews. We would love for you to submit a proposal for our open project.`
  );
  const [isSending, setIsSending] = useState(false);

  if (!isOpen) return null;

  const starRating = scoreToStars(freelancer.kaamScore.overall);

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      showToast(
        'Project Invitation Dispatched',
        `Official proposal invite sent to ${freelancer.name}.`,
        'success'
      );
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-slate-700" />
            <span className="text-sm font-bold text-slate-900">Invite Freelancer to Project</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Freelancer */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <img src={freelancer.avatar} alt={freelancer.name} className="w-8 h-8 rounded-md object-cover" />
            <div>
              <span className="font-bold text-slate-900 block">{freelancer.name}</span>
              <span className="text-slate-500 text-[11px]">{freelancer.title}</span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-amber-700 font-bold bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px]">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {starRating.toFixed(1)} / 5.0
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSendInvite} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Select Open Project</label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-indigo-500 text-xs"
            >
              {clientProjects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.title} (₹{p.budgetMinINR.toLocaleString('en-IN')} - ₹{p.budgetMaxINR.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Invitation Message</label>
            <textarea
              rows={4}
              required
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 text-xs bg-white"
            />
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            The freelancer will receive a priority notification with a direct link to submit their proposal and milestone terms.
          </p>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSending}
              className="px-3.5 py-1.5 font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSending}
              className="px-4 py-1.5 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSending ? 'Sending Invite...' : 'Send Invitation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
