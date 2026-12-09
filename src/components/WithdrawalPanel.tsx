import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const inr = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;

export const WithdrawalPanel: React.FC = () => {
  const { currentUser, withdrawalRequests, getAvailableWithdrawalBalancePaise, requestWithdrawal } = useApp();

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'IMPS' | 'NEFT' | 'UPI'>('IMPS');
  const [bankName, setBankName] = useState(currentUser?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(currentUser?.bankAccount || '');
  const [ifscCode, setIfscCode] = useState(currentUser?.ifscCode || '');
  const [holder, setHolder] = useState(currentUser?.accountHolderName || currentUser?.name || '');
  const [upiId, setUpiId] = useState(currentUser?.upiId || '');
  const [note, setNote] = useState('');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  if (!currentUser) return null;

  const mine = withdrawalRequests.filter(r => r.userId === currentUser.id);
  const available = getAvailableWithdrawalBalancePaise(currentUser.id);
  const pendingTotal = mine.filter(r => r.status === 'pending').reduce((a, r) => a + r.amountPaise, 0);
  const withdrawnTotal = mine.filter(r => r.status === 'approved').reduce((a, r) => a + r.amountPaise, 0);

  const submit = () => {
    const res = requestWithdrawal({
      amountINR: Number(amount),
      method,
      bankName,
      accountNumber,
      ifscCode,
      accountHolderName: holder,
      upiId,
      note
    });
    setResult({ ok: res.success, text: res.message });
    if (res.success) {
      setAmount('');
      setNote('');
    }
  };

  const inputCls = 'w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900">Withdraw Funds to Your Bank Account</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Send a withdrawal request. The admin reviews it and approves or rejects it. Money is sent only after approval.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <span className="text-[11px] text-slate-500 block">Available Balance</span>
          <span className="text-xl font-extrabold text-emerald-700">{inr(available)}</span>
        </div>
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <span className="text-[11px] text-slate-500 block">Pending Admin Approval</span>
          <span className="text-xl font-extrabold text-amber-700">{inr(pendingTotal)}</span>
        </div>
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <span className="text-[11px] text-slate-500 block">Total Withdrawn</span>
          <span className="text-xl font-extrabold text-slate-900">{inr(withdrawnTotal)}</span>
        </div>
      </div>

      <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4">
        <h3 className="text-sm font-bold text-slate-900">New Withdrawal Request</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            Amount (₹)
            <input type="number" min={100} value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 5000" className={inputCls} />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-700">
            Transfer Method
            <select value={method} onChange={e => setMethod(e.target.value as 'IMPS' | 'NEFT' | 'UPI')} className={inputCls}>
              <option value="IMPS">IMPS (instant)</option>
              <option value="NEFT">NEFT</option>
              <option value="UPI">UPI</option>
            </select>
          </label>
        </div>

        {method === 'UPI' ? (
          <label className="space-y-1 text-xs font-semibold text-slate-700 block">
            UPI ID
            <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="name@okaxis" className={inputCls} />
          </label>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              Bank Name
              <input type="text" value={bankName} onChange={e => setBankName(e.target.value)} className={inputCls} />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              Account Holder Name
              <input type="text" value={holder} onChange={e => setHolder(e.target.value)} className={inputCls} />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              Account Number
              <input type="text" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} className={inputCls} />
            </label>
            <label className="space-y-1 text-xs font-semibold text-slate-700">
              IFSC Code
              <input type="text" value={ifscCode} onChange={e => setIfscCode(e.target.value)} className={inputCls} />
            </label>
          </div>
        )}

        <label className="space-y-1 text-xs font-semibold text-slate-700 block">
          Note for Admin (optional)
          <input type="text" value={note} onChange={e => setNote(e.target.value)} className={inputCls} />
        </label>

        {result && (
          <div className={`px-3 py-2 rounded-lg text-xs font-semibold ${result.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
            {result.text}
          </div>
        )}

        <button
          type="button"
          onClick={submit}
          className="w-full sm:w-auto px-5 py-2.5 font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
        >
          Send Withdrawal Request to Admin
        </button>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-bold text-slate-900">My Withdrawal Requests ({mine.length})</h3>
        {mine.length === 0 ? (
          <p className="text-xs text-slate-500">No requests yet.</p>
        ) : (
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Requested</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mine.map(r => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-3">{r.requestedAt}</td>
                    <td className="py-2.5 px-3 font-mono font-bold">{inr(r.amountPaise)}</td>
                    <td className="py-2.5 px-3">{r.method}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded font-semibold ${r.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : r.status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                        {r.status === 'approved' ? 'Approved' : r.status === 'rejected' ? 'Rejected' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {r.status === 'approved' && `UTR: ${r.utrReference}`}
                      {r.status === 'rejected' && `Reason: ${r.adminNote}`}
                      {r.status === 'pending' && 'Waiting for admin'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};