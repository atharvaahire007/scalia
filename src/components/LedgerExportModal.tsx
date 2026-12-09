import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Download, FileSpreadsheet, CheckCircle2 } from 'lucide-react';

interface LedgerExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LedgerExportModal: React.FC<LedgerExportModalProps> = ({ isOpen, onClose }) => {
  const { showToast, transactions } = useApp();
  const [format, setFormat] = useState<'csv' | 'tally' | 'json'>('csv');
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      showToast(
        'Ledger Statement Exported',
        `Generated ${transactions.length} immutable ledger transactions in ${format.toUpperCase()} format.`,
        'success'
      );
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-bold text-white">Export Statutory Financial Ledger</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed">
            Download the immutable double-entry ledger containing all client payment deposits, milestone releases, Section 194-O TDS withholdings, and platform GST records.
          </p>

          <div className="space-y-2">
            <label className="block font-semibold text-slate-800">Select Export Format</label>
            <div className="space-y-2">
              <label className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                format === 'csv' ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 font-semibold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}>
                <div>
                  <span className="block font-bold">Standard Audit CSV</span>
                  <span className="text-[11px] text-slate-500 font-normal">Compatible with Excel, Google Sheets & Tax Software</span>
                </div>
                <input
                  type="radio"
                  name="exportFormat"
                  checked={format === 'csv'}
                  onChange={() => setFormat('csv')}
                  className="text-indigo-600"
                />
              </label>

              <label className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                format === 'tally' ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 font-semibold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}>
                <div>
                  <span className="block font-bold">Tally Prime XML Interchange</span>
                  <span className="text-[11px] text-slate-500 font-normal">Pre-formatted voucher schema with GSTIN & HSN breakdown</span>
                </div>
                <input
                  type="radio"
                  name="exportFormat"
                  checked={format === 'tally'}
                  onChange={() => setFormat('tally')}
                  className="text-indigo-600"
                />
              </label>

              <label className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                format === 'json' ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 font-semibold' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}>
                <div>
                  <span className="block font-bold">Raw JSON Schema</span>
                  <span className="text-[11px] text-slate-500 font-normal">For automated API reconciliation pipelines</span>
                </div>
                <input
                  type="radio"
                  name="exportFormat"
                  checked={format === 'json'}
                  onChange={() => setFormat('json')}
                  className="text-indigo-600"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Generating...' : 'Download File'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
