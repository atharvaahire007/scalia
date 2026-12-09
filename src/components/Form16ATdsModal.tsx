import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Download, ShieldCheck, FileText, CheckCircle2, Building, Printer } from 'lucide-react';

interface Form16ATdsModalProps {
  isOpen: boolean;
  onClose: () => void;
  freelancerName: string;
  panNumber: string;
}

export const Form16ATdsModal: React.FC<Form16ATdsModalProps> = ({
  isOpen,
  onClose,
  freelancerName,
  panNumber
}) => {
  const { showToast } = useApp();

  if (!isOpen) return null;

  const handleDownload = () => {
    showToast(
      'Form 16A Certificate Downloaded',
      `TDS certificate for PAN ${panNumber} generated successfully in PDF format.`,
      'success'
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <div>
              <span className="text-sm font-bold text-white block">Form No. 16A TDS Certificate</span>
              <span className="text-[11px] text-slate-300 font-mono">[See rule 31(1)(b)] · Section 194-O Income-tax Act, 1961</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Paper Style Preview */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs bg-slate-50/50">
          <div className="p-6 bg-white border border-slate-200 rounded-lg shadow-2xs space-y-4">
            {/* Top Certificate Identification */}
            <div className="text-center pb-3 border-b border-slate-200 space-y-1">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                Certificate of Deduction of Tax at Source Under Section 203
              </span>
              <p className="text-[11px] text-slate-500">
                For payments credited to e-commerce participants under Section 194-O
              </p>
            </div>

            {/* Deductor & Deductee Grid */}
            <div className="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg border border-slate-100 font-mono text-[11px]">
              <div className="space-y-1">
                <span className="text-slate-500 font-sans font-semibold text-[10px] uppercase">Deductor (E-Commerce Operator)</span>
                <p className="font-bold text-slate-900 font-sans">SCALIA Technologies Pvt Ltd</p>
                <p className="text-slate-600">TAN: <span className="font-bold text-slate-900">BLRK01928A</span></p>
                <p className="text-slate-600">PAN: <span className="font-bold text-slate-900">AAACK9812M</span></p>
                <p className="text-slate-600 font-sans text-[10px]">Indiranagar, Bengaluru, Karnataka 560038</p>
              </div>

              <div className="space-y-1 border-l border-slate-200 pl-4">
                <span className="text-slate-500 font-sans font-semibold text-[10px] uppercase">Deductee (Freelancer)</span>
                <p className="font-bold text-slate-900 font-sans">{freelancerName}</p>
                <p className="text-slate-600">PAN: <span className="font-bold text-indigo-700">{panNumber || 'ABCPS1234F'}</span></p>
                <p className="text-slate-600">Quarter: <span className="font-bold text-slate-900">Q2 (Jul - Sep 2026)</span></p>
                <p className="text-slate-600">Assessment Year: <span className="font-bold text-slate-900">2026-2027</span></p>
              </div>
            </div>

            {/* Table of Payments and TDS Deposited */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left text-[11px] font-mono">
                <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-sans font-semibold">
                  <tr>
                    <th className="py-2 px-3">Date Credited</th>
                    <th className="py-2 px-3">Nature of Payment</th>
                    <th className="py-2 px-3">Gross Amount (₹)</th>
                    <th className="py-2 px-3">TDS Rate</th>
                    <th className="py-2 px-3">Tax Deposited (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2 px-3">18-Oct-2026</td>
                    <td className="py-2 px-3 font-sans">Sec 194-O E-Comm</td>
                    <td className="py-2 px-3 font-bold">₹35,000.00</td>
                    <td className="py-2 px-3">1.00%</td>
                    <td className="py-2 px-3 font-bold text-emerald-700">₹350.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">15-Sep-2026</td>
                    <td className="py-2 px-3 font-sans">Sec 194-O E-Comm</td>
                    <td className="py-2 px-3 font-bold">₹50,000.00</td>
                    <td className="py-2 px-3">1.00%</td>
                    <td className="py-2 px-3 font-bold text-emerald-700">₹500.00</td>
                  </tr>
                </tbody>
                <tfoot className="bg-slate-50 font-bold border-t border-slate-200 text-slate-900">
                  <tr>
                    <td colSpan={2} className="py-2 px-3 font-sans">Total Tax Deducted & Deposited</td>
                    <td className="py-2 px-3">₹85,000.00</td>
                    <td className="py-2 px-3"></td>
                    <td className="py-2 px-3 text-emerald-700">₹850.00</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Central Tax Pool Verification */}
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium text-emerald-900">
                  Challan CIN: 002102026101899120 · Deposited into Reserve Bank of India
                </span>
              </div>
              <span className="font-mono text-emerald-800 font-bold">TRACES Certified</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">Official Income Tax Department Compliance Document</span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Signed PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
