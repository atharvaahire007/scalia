import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

interface MyDealsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  navigate: (route: string, params?: Record<string, string>) => void;
}

type DealRow = {
  key: string;
  kind: 'Milestone contract' | 'Direct work';
  title: string;
  category: string;
  counterpartLabel: string;
  counterpartName: string;
  amountINR: number;
  detail: string;
  statusLabel: string;
  statusGroup: 'active' | 'completed' | 'other';
};

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/**
 * "My Deals" page. Shows ONLY the deals of the signed in user:
 * a freelancer sees the deals assigned to them, a client sees the deals of the work they posted.
 */
export const MyDealsPanel: React.FC<MyDealsPanelProps> = ({ isOpen, onClose, navigate }) => {
  const { currentUser, contracts, projects, freelancers } = useApp();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !currentUser) return null;

  const isFreelancer = currentUser.role === 'freelancer';
  const isClient = currentUser.role === 'client';

  // A freelancer can be known by the account id or by the freelancer profile id
  const profile = freelancers.find(f => f.userId === currentUser.id || f.id === currentUser.id);
  const myFreelancerIds = new Set<string>([currentUser.id, ...(profile ? [profile.id] : [])]);

  const rows: DealRow[] = [];

  contracts.forEach(c => {
    const mine = isFreelancer
      ? myFreelancerIds.has(c.freelancerId)
      : isClient
      ? c.clientId === currentUser.id
      : false;
    if (!mine) return;
    const total = Math.round(c.totalAmountPaise / 100);
    const paid = Math.round(c.paidAmountPaise / 100);
    const vault = Math.round(c.vaultAmountPaise / 100);
    const released = c.milestones.filter(m => m.status === 'approved_released').length;
    const pendingAdmin = c.milestones.some(m => m.adminApprovalStatus === 'pending');
    const done = c.status === 'completed' || c.status === 'closed' || c.dealClosed;
    rows.push({
      key: `c-${c.id}`,
      kind: 'Milestone contract',
      title: c.projectTitle,
      category: c.category,
      counterpartLabel: isFreelancer ? 'Client' : 'Freelancer',
      counterpartName: isFreelancer ? (c.clientCompany || c.clientName) : c.freelancerName,
      amountINR: total,
      detail: `${released} of ${c.milestones.length} milestones released · Paid ${inr(paid)} · In vault ${inr(vault)}`,
      statusLabel: pendingAdmin
        ? 'Awaiting admin approval'
        : done
        ? 'Completed'
        : c.status === 'disputed'
        ? 'Disputed'
        : c.status === 'cancelled'
        ? 'Cancelled'
        : 'In progress',
      statusGroup: done ? 'completed' : c.status === 'active' ? 'active' : 'other'
    });
  });

  projects.forEach(p => {
    if (!p.assignedFreelancerId) return;
    const mine = isFreelancer
      ? myFreelancerIds.has(p.assignedFreelancerId)
      : isClient
      ? p.clientId === currentUser.id
      : false;
    if (!mine) return;
    const sub = p.directSubmission;
    const done = p.status === 'completed' || sub?.status === 'approved';
    rows.push({
      key: `p-${p.id}`,
      kind: 'Direct work',
      title: p.title,
      category: p.category,
      counterpartLabel: isFreelancer ? 'Client' : 'Freelancer',
      counterpartName: isFreelancer ? (p.clientCompany || p.clientName) : (p.assignedFreelancerName || 'Freelancer'),
      amountINR: p.fixedPriceINR || p.budgetMaxINR || 0,
      detail: sub ? `Work submitted ${sub.submittedAt}` : 'Work claimed, waiting for submission',
      statusLabel: done
        ? 'Completed'
        : sub?.adminApprovalStatus === 'pending'
        ? 'Awaiting admin approval'
        : sub?.status === 'revision_requested'
        ? 'Revision requested'
        : sub?.status === 'submitted'
        ? 'Submitted for review'
        : 'In progress',
      statusGroup: done ? 'completed' : 'active'
    });
  });

  const shown = rows.filter(r => filter === 'all' || r.statusGroup === filter);
  const activeCount = rows.filter(r => r.statusGroup === 'active').length;
  const completedCount = rows.filter(r => r.statusGroup === 'completed').length;
  const totalValue = rows.reduce((sum, r) => sum + r.amountINR, 0);

  const openDetails = () => {
    onClose();
    navigate(isFreelancer ? 'dashboard-freelancer' : 'dashboard-client', isFreelancer ? { tab: 'contracts' } : undefined);
  };

  const chip = (value: 'all' | 'active' | 'completed', label: string) => (
    <button
      type="button"
      onClick={() => setFilter(value)}
      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
        filter === value ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[90] bg-slate-50 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">My Deals</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {isFreelancer ? 'Work you have been hired for.' : 'Deals on the work you posted.'} Only your own deals are shown here.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg"
          >
            Close ✕
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-white border border-slate-200 rounded-xl">
            <div className="text-[11px] text-slate-500">Active deals</div>
            <div className="text-lg font-extrabold text-slate-900">{activeCount}</div>
          </div>
          <div className="p-3 bg-white border border-slate-200 rounded-xl">
            <div className="text-[11px] text-slate-500">Completed</div>
            <div className="text-lg font-extrabold text-slate-900">{completedCount}</div>
          </div>
          <div className="p-3 bg-white border border-slate-200 rounded-xl">
            <div className="text-[11px] text-slate-500">Total deal value</div>
            <div className="text-lg font-extrabold text-slate-900">{inr(totalValue)}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {chip('all', `All (${rows.length})`)}
          {chip('active', `Active (${activeCount})`)}
          {chip('completed', `Completed (${completedCount})`)}
        </div>

        {shown.length === 0 ? (
          <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
            <div className="text-sm font-bold text-slate-900">
              {rows.length === 0 ? 'You have no deals yet.' : 'No deals in this filter.'}
            </div>
            {rows.length === 0 && (
              <p className="text-xs text-slate-500">
                {isFreelancer
                  ? 'When a client hires you or you claim a direct work task, the deal will appear here.'
                  : 'When a freelancer is hired or claims your posted work, the deal will appear here.'}
              </p>
            )}
            {rows.length === 0 && (
              <button
                type="button"
                onClick={() => { onClose(); navigate(isFreelancer ? 'projects' : 'dashboard-client'); }}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
              >
                {isFreelancer ? 'Find Work' : 'Go to Client Workspace'}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {shown.map(r => (
              <div key={r.key} className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500">{r.kind} · {r.category}</div>
                    <div className="text-sm font-bold text-slate-900">{r.title}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{r.counterpartLabel}: <b>{r.counterpartName}</b></div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold font-mono text-slate-900">{inr(r.amountINR)}</div>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                      r.statusLabel === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.statusLabel === 'Disputed' || r.statusLabel === 'Cancelled' || r.statusLabel === 'Revision requested'
                        ? 'bg-rose-100 text-rose-800'
                        : r.statusLabel.startsWith('Awaiting') || r.statusLabel.startsWith('Submitted')
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {r.statusLabel}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-500">{r.detail}</div>
              </div>
            ))}
          </div>
        )}

        {rows.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={openDetails} className="px-4 py-2 text-xs font-bold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg">
              Open full details
            </button>
            {isClient && (
              <button type="button" onClick={() => { onClose(); navigate('payment-gateway'); }} className="px-4 py-2 text-xs font-bold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg">
                Open payments
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};