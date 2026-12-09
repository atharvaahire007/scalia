import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const inr = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;

export const AdminWithdrawalQueue: React.FC = () => {
  const { currentUser, withdrawalRequests, adminApproveWithdrawal, adminRejectWithdrawal } = useApp();
  const [reasons, setReasons] = useState<Record<string, string>>({});

  if (currentUser?.role !== 'admin') return null;

  const pending = withdrawalRequests.filter(r => r.status === 'pending');
  const decided = withdrawalRequests.filter(r => r.status !== 'pending').slice(0, 5);

  return (
    <div className="space-y-3 p-4 rounded-xl border border-indigo-300 bg-indigo-50/60">
      <h3 className="text-xs font-bold uppercase text-indigo-900 tracking-wider">
        Withdrawal Requests ({pending.length} pending)
      </h3>

      {pending.length === 0 && (
        <p className="text-xs text-slate-600">No withdrawal requests are waiting.</p>
      )}

      {pending.map(r => (
        <div key={r.id} className="p-3 bg-white border border-indigo-200 rounded-lg space-y-2 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900">{r.userName} ({r.userRole})</div>
              <div className="text-slate-500">Requested: {r.requestedAt} · Method: {r.method}</div>
              {r.method === 'UPI' ? (
                <div className="text-slate-700 font-mono">UPI: {r.upiId}</div>
              ) : (
                <div className="text-slate-700 font-mono">
                  {r.bankName} · A/C {r.accountNumber} · IFSC {r.ifscCode} · {r.accountHolderName}
                </div>
              )}
              {r.note && <div className="text-slate-500 italic">Note: {r.note}</div>}
            </div>
            <div className="text-right font-mono font-extrabold text-slate-900 text-sm">{inr(r.amountPaise)}</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={reasons[r.id] || ''}
              onChange={e => setReasons(prev => ({ ...prev, [r.id]: e.target.value }))}
              placeholder="Reason (only needed to reject)"
              className="flex-1 min-w-[180px] px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
            />
            <button type="button" onClick={() => adminApproveWithdrawal(r.id)} className="px-3 py-1.5 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md">
              Approve & Send
            </button>
            <button type="button" onClick={() => adminRejectWithdrawal(r.id, reasons[r.id] || '')} className="px-3 py-1.5 font-bold text-rose-800 bg-rose-100 hover:bg-rose-200 rounded-md">
              Reject
            </button>
          </div>
        </div>
      ))}

      {decided.length > 0 && (
        <div className="pt-2 space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Recently decided</div>
          {decided.map(r => (
            <div key={r.id} className="text-xs text-slate-600 flex flex-wrap gap-x-3">
              <span className="font-semibold">{r.userName}</span>
              <span className="font-mono">{inr(r.amountPaise)}</span>
              <span className={r.status === 'approved' ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                {r.status === 'approved' ? `Approved · UTR ${r.utrReference}` : `Rejected · ${r.adminNote}`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};