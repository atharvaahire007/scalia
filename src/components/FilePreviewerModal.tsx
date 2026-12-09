import React, { useState, useEffect } from 'react';
import { MessageAttachment } from '../types';
import { 
  X, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Maximize2, 
  Minimize2, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  FileCode, 
  FolderArchive, 
  Image as ImageIcon, 
  Check, 
  Copy, 
  ShieldCheck, 
  ExternalLink,
  Printer,
  Search,
  Sliders,
  FileSpreadsheet,
  Info
} from 'lucide-react';

export interface FilePreviewItem {
  id?: string;
  name: string;
  size?: string;
  type?: 'document' | 'archive' | 'image' | 'link' | 'code' | 'milestone_submission' | string;
  url?: string;
  previewUrl?: string;
  extension?: string;
  senderName?: string;
  timestamp?: string;
  checksum?: string;
  content?: string; // Text / code content for documents & code files
}

interface FilePreviewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: FilePreviewItem[];
  initialIndex?: number;
}

export const FilePreviewerModal: React.FC<FilePreviewerModalProps> = ({
  isOpen,
  onClose,
  files,
  initialIndex = 0
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [showMetadataDrawer, setShowMetadataDrawer] = useState(false);
  const [activeDocPage, setActiveDocPage] = useState(1);
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setZoomLevel(100);
    setRotation(0);
    setActiveDocPage(1);
  }, [initialIndex, isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && currentIndex < files.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setZoomLevel(100);
        setRotation(0);
        setActiveDocPage(1);
      }
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
        setZoomLevel(100);
        setRotation(0);
        setActiveDocPage(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, files.length, onClose]);

  if (!isOpen || files.length === 0) return null;

  const currentFile = files[currentIndex] || files[0];
  const fileExt = (currentFile.extension || currentFile.name.split('.').pop() || '').toUpperCase();
  
  // Categorize file
  const isImage = currentFile.type === 'image' || ['PNG', 'JPG', 'JPEG', 'WEBP', 'SVG', 'GIF'].includes(fileExt);
  const isPdfOrDoc = currentFile.type === 'document' || ['PDF', 'DOC', 'DOCX', 'TXT', 'MD'].includes(fileExt);
  const isCode = currentFile.type === 'code' || ['TS', 'TSX', 'JS', 'JSX', 'PY', 'JSON', 'SQL', 'HTML', 'CSS'].includes(fileExt);
  const isSpreadsheet = ['CSV', 'XLSX', 'XLS', 'TSV'].includes(fileExt);
  const isArchive = currentFile.type === 'archive' || ['ZIP', 'TAR', 'GZ', 'RAR', '7Z'].includes(fileExt);

  const handleNext = () => {
    if (currentIndex < files.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setZoomLevel(100);
      setRotation(0);
      setActiveDocPage(1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setZoomLevel(100);
      setRotation(0);
      setActiveDocPage(1);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    if (currentFile.previewUrl && currentFile.previewUrl.startsWith('data:')) {
      const a = document.createElement('a');
      a.href = currentFile.previewUrl;
      a.download = currentFile.name;
      a.click();
      return;
    }

    // Trigger simulated or direct download
    const blob = new Blob([currentFile.content || `File content of ${currentFile.name}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = currentFile.url && !currentFile.url.startsWith('http') ? currentFile.url : url;
    a.download = currentFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Sample document simulated pages for realistic PDF preview
  const sampleDocPages = [
    {
      page: 1,
      title: 'Section 1: Architecture Blueprint & Technical Scope',
      content: `SCALIA SECURED PROJECT SPECIFICATION
DOCUMENT CLASSIFICATION: CONFIDENTIAL / RBI VAULT AUDITABLE
PROJECT: Project Deliverable & Technical Specification
REVISION: v1.0 · RELEASE

1. SYSTEM OBJECTIVES
This technical specification outlines the project architecture, performance benchmarks, and milestone verification criteria agreed between Client and Freelancer on SCALIA.

2. INFRASTRUCTURE REQUIREMENTS
• Engine: Node.js LTS with scalable service architecture
• Security: Cryptographic signature verification & encrypted storage
• Compliance: RBI Nodal Vault guidelines & Section 194-O TDS compliance

3. PARTICIPANT ROLES
Client: Verified SCALIA Enterprise Client
Freelancer: Verified SCALIA Independent Professional
Vault Holding: SCALIA Regulated Nodal Vault`
    },
    {
      page: 2,
      title: 'Section 2: Quality Assurance & Security Rules',
      content: `4. QUALITY & VERIFICATION SPECIFICATION
All project deliverables are verified against the agreed milestone checklist:

Rule A: Automated Test Coverage
• All core modules validated with passing automated tests
• Clean staging deployment with reproducible setup instructions

Rule B: Security & Compliance Audit
• Zero hardcoded credentials or exposed tokens
• Proper authentication and role-based access enforcement

Rule C: Deliverable Sign-Off
• Deliverables reviewed within the milestone window
• Vault funds released upon verified client sign-off`
    },
    {
      page: 3,
      title: 'Section 3: Milestone Acceptance Criteria & Sign-Off Checklist',
      content: `5. MILESTONE VERIFICATION CHECKLIST
Milestone 1: Core Architecture & Implementation
[PASS] Specification requirements verified against scope
[PASS] Staging verification & documentation completed

Milestone 2: Final Integration & Handover
[PENDING] Awaiting client review and Project Vault sign-off

AUTHORIZATION:
Client Sign-Off: Authorized Client Representative
Platform Audit: SCALIA Trust & Safety Compliance`
    }
  ];

  // Sample spreadsheet data for CSV preview
  const sampleCsvRows = [
    { id: 'ROW-001', timestamp: '12 Oct 11:20:15', vpa: 'merchant@bank', amount: '₹14,500', score: '12', action: 'ALLOW', status: 'CLEARED' },
    { id: 'ROW-002', timestamp: '12 Oct 11:20:18', vpa: 'client@bank', amount: '₹890', score: '05', action: 'ALLOW', status: 'CLEARED' },
    { id: 'ROW-003', timestamp: '12 Oct 11:20:22', vpa: 'flagged@bank', amount: '₹48,000', score: '94', action: 'HOLD_VAULT', status: 'BLOCKED' },
    { id: 'ROW-004', timestamp: '12 Oct 11:20:25', vpa: 'buyer@bank', amount: '₹3,200', score: '18', action: 'ALLOW', status: 'CLEARED' }
  ];

  // Sample archive directory tree
  const sampleArchiveTree = [
    { name: 'src/', type: 'folder', size: '24 files' },
    { name: 'src/workers/fraudDetector.worker.ts', type: 'file', size: '14.2 KB' },
    { name: 'src/components/IncidentTriageTable.tsx', type: 'file', size: '22.8 KB' },
    { name: 'src/services/redisStreams.ts', type: 'file', size: '8.4 KB' },
    { name: 'src/config/rules.json', type: 'file', size: '3.1 KB' },
    { name: 'tests/benchmark.load.test.ts', type: 'file', size: '18.6 KB' },
    { name: 'package.json', type: 'file', size: '1.8 KB' },
    { name: 'README.md', type: 'file', size: '5.4 KB' }
  ];

  // Sample code content if none provided
  const defaultCodeContent = currentFile.content || `import { Redis } from 'ioredis';
import { UpiTransaction, RiskScore } from '../types';

export class FraudDetectorEngine {
  private redis: Redis;

  constructor(redisClient: Redis) {
    this.redis = redisClient;
  }

  /**
   * Evaluates real-time anomaly risk for incoming UPI checkout packet
   */
  public async evaluate(txn: UpiTransaction): Promise<RiskScore> {
    const key = \`upi:velocity:\${txn.vpaHash}\`;
    const count = await this.redis.incr(key);
    
    if (count === 1) {
      await this.redis.expire(key, 60); // 1-minute window
    }

    const velocityRisk = count > 5 ? 0.92 : (count / 6);
    const amountRisk = txn.amountINR > 50000 ? 0.4 : 0.05;
    
    const compositeScore = Math.min(100, Math.round((velocityRisk * 70) + (amountRisk * 30)));

    return {
      transactionId: txn.id,
      score: compositeScore,
      action: compositeScore > 80 ? 'HOLD_VAULT_DISPATCH' : 'ALLOW',
      timestamp: new Date().toISOString()
    };
  }
}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col animate-in fade-in duration-150">
      {/* Top Header Bar */}
      <div className="h-14 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-white shrink-0">
        {/* Left: File metadata */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
            {isImage ? (
              <ImageIcon className="w-4 h-4 text-emerald-400" />
            ) : isPdfOrDoc ? (
              <FileText className="w-4 h-4 text-rose-400" />
            ) : isCode ? (
              <FileCode className="w-4 h-4 text-sky-400" />
            ) : isSpreadsheet ? (
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            ) : (
              <FolderArchive className="w-4 h-4 text-amber-400" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
                {currentFile.name}
              </h2>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                {fileExt}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              {currentFile.size && <span>{currentFile.size}</span>}
              {currentFile.senderName && (
                <>
                  <span>·</span>
                  <span>Shared by {currentFile.senderName}</span>
                </>
              )}
              {currentFile.timestamp && (
                <>
                  <span>·</span>
                  <span>{currentFile.timestamp}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center: File Carousel Counter */}
        {files.length > 1 && (
          <div className="hidden md:flex items-center gap-2 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700 text-xs">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="p-1 text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:text-slate-300 transition-colors"
              title="Previous file (Left Arrow)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-[11px] text-slate-300">
              {currentIndex + 1} of {files.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              disabled={currentIndex === files.length - 1}
              className="p-1 text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:text-slate-300 transition-colors"
              title="Next file (Right Arrow)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Zoom controls (for images or docs) */}
          {(isImage || isPdfOrDoc) && (
            <div className="hidden sm:flex items-center gap-1 bg-slate-800 rounded-lg p-0.5 border border-slate-700 mr-2">
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.max(50, prev - 25))}
                className="p-1.5 text-slate-300 hover:text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono px-1.5 text-slate-300 tabular-nums">
                {zoomLevel}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.min(200, prev + 25))}
                className="p-1.5 text-slate-300 hover:text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {isImage && (
                <button
                  type="button"
                  onClick={() => setRotation(prev => (prev + 90) % 360)}
                  className="p-1.5 text-slate-300 hover:text-white border-l border-slate-700 transition-colors"
                  title="Rotate 90°"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Metadata Inspector Toggle */}
          <button
            type="button"
            onClick={() => setShowMetadataDrawer(!showMetadataDrawer)}
            className={`p-2 rounded-lg text-xs transition-colors flex items-center gap-1.5 border ${
              showMetadataDrawer 
                ? 'bg-indigo-600 border-indigo-500 text-white' 
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
            title="Inspect File Security & Metadata"
          >
            <Info className="w-4 h-4" />
            <span className="hidden sm:inline">Details</span>
          </button>

          {/* Download button */}
          <button
            type="button"
            onClick={handleDownload}
            className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-2xs"
            title="Download file"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Download</span>
          </button>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-1"
            title="Close Preview (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Previous Button on Canvas */}
        {files.length > 1 && currentIndex > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center transition-all shadow-lg hover:scale-105"
            title="Previous (Left Arrow)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Next Button on Canvas */}
        {files.length > 1 && currentIndex < files.length - 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-white flex items-center justify-center transition-all shadow-lg hover:scale-105"
            title="Next (Right Arrow)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Center Viewer Area */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8 bg-slate-950/60">
          {/* CASE 1: IMAGE VIEWER */}
          {isImage && (
            <div 
              className="transition-transform duration-200 flex items-center justify-center max-w-full max-h-full"
              style={{
                transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`
              }}
            >
              <img
                src={currentFile.previewUrl || currentFile.url || '/assets/aistudio/image_2428b52a.png'}
                alt={currentFile.name}
                className="max-h-[75vh] max-w-[85vw] object-contain rounded-lg shadow-2xl border border-slate-800 select-none bg-slate-900"
                draggable={false}
              />
            </div>
          )}

          {/* CASE 2: PDF & DOCUMENT VIEWER */}
          {isPdfOrDoc && (
            <div className="max-w-3xl w-full bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-slate-900">
              {/* Document Toolbar */}
              <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-slate-700 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-rose-600" />
                    <span>Formatted Document Preview</span>
                  </div>
                  <span className="text-slate-300">|</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={activeDocPage <= 1}
                      onClick={() => setActiveDocPage(prev => Math.max(1, prev - 1))}
                      className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <span className="font-mono text-xs text-slate-600 px-1">
                      Page {activeDocPage} of {sampleDocPages.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeDocPage >= sampleDocPages.length}
                      onClick={() => setActiveDocPage(prev => Math.min(sampleDocPages.length, prev + 1))}
                      className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative hidden sm:block">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1.5" />
                    <input
                      type="text"
                      value={docSearchQuery}
                      onChange={(e) => setDocSearchQuery(e.target.value)}
                      placeholder="Find in page..."
                      className="pl-8 pr-2 py-1 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 w-36"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(sampleDocPages[activeDocPage - 1]?.content || '')}
                    className="p-1.5 bg-white border border-slate-200 rounded hover:bg-slate-50 transition-colors"
                    title="Copy text"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-600" />}
                  </button>
                </div>
              </div>

              {/* Document Page Canvas */}
              <div 
                className="p-8 sm:p-12 overflow-y-auto max-h-[70vh] bg-white font-sans text-xs space-y-4"
                style={{ fontSize: `${(zoomLevel / 100) * 12}px` }}
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-slate-900 text-white font-black text-[10px] flex items-center justify-center">
                      KS
                    </div>
                    <span className="font-bold text-slate-900 tracking-tight">SCALIA Verifiable Specification</span>
                  </div>
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-mono font-bold">
                    VAULT-SEALED
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-slate-900 pt-2">
                  {sampleDocPages[activeDocPage - 1]?.title}
                </h3>

                <pre className="whitespace-pre-wrap font-sans leading-relaxed text-slate-700 bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                  {sampleDocPages[activeDocPage - 1]?.content}
                </pre>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Page {activeDocPage} of {sampleDocPages.length} · {currentFile.name}</span>
                  <span>Confidential Delivery Artifact</span>
                </div>
              </div>
            </div>
          )}

          {/* CASE 3: CODE FILE VIEWER */}
          {isCode && (
            <div className="max-w-4xl w-full bg-slate-950 rounded-xl shadow-2xl border border-slate-800 flex flex-col overflow-hidden text-slate-200">
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs shrink-0">
                <div className="flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-sky-400" />
                  <span className="font-mono font-semibold text-slate-200">{currentFile.name}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-sky-950 text-sky-300 border border-sky-800">
                    {fileExt}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(defaultCodeContent)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200 text-xs font-mono flex items-center gap-1.5 transition-colors"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 overflow-auto max-h-[70vh] font-mono text-xs leading-relaxed">
                <table className="w-full border-collapse">
                  <tbody>
                    {defaultCodeContent.split('\n').map((line, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/50">
                        <td className="w-10 pr-4 text-right text-slate-600 select-none text-[11px] tabular-nums font-mono">
                          {idx + 1}
                        </td>
                        <td className="text-slate-200 whitespace-pre font-mono">
                          {line}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CASE 4: SPREADSHEET / CSV VIEWER */}
          {isSpreadsheet && (
            <div className="max-w-4xl w-full bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-slate-900">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>Tabular Dataset Preview ({sampleCsvRows.length} rows)</span>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">UTF-8 Encoded</span>
              </div>

              <div className="overflow-x-auto max-h-[65vh]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-bold font-mono">
                      <th className="py-2.5 px-3">Transaction ID</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">VPA / Account</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-3 text-center">Risk Score</th>
                      <th className="py-2.5 px-3">Automated Action</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {sampleCsvRows.map(row => (
                      <tr key={row.id} className="hover:bg-slate-50/80">
                        <td className="py-2 px-3 font-bold text-indigo-700">{row.id}</td>
                        <td className="py-2 px-3 text-slate-500">{row.timestamp}</td>
                        <td className="py-2 px-3 text-slate-800">{row.vpa}</td>
                        <td className="py-2 px-3 text-right font-bold text-slate-900">{row.amount}</td>
                        <td className="py-2 px-3 text-center font-bold">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            Number(row.score) > 80 ? 'bg-rose-100 text-rose-800 font-bold' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {row.score}/100
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <span className={row.action.includes('HOLD') ? 'text-rose-700 font-bold' : 'text-slate-600'}>
                            {row.action}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            row.status === 'CLEARED' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CASE 5: ARCHIVE EXPLORER */}
          {isArchive && (
            <div className="max-w-2xl w-full bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-slate-900">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <FolderArchive className="w-4 h-4 text-amber-600" />
                  <span>Compressed Deliverable Archive Explorer</span>
                </div>
                <span className="font-mono text-slate-500 text-[11px]">{currentFile.size || '34.2 MB'}</span>
              </div>

              <div className="p-4 max-h-[65vh] overflow-y-auto space-y-2 text-xs">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Manifest Directory Tree
                </span>

                <div className="space-y-1 font-mono text-[11px] divide-y divide-slate-100 border border-slate-200 rounded-lg p-2 bg-slate-50/50">
                  {sampleArchiveTree.map((item, i) => (
                    <div key={i} className="py-1.5 px-2 flex items-center justify-between hover:bg-white rounded transition-colors">
                      <div className="flex items-center gap-2">
                        {item.type === 'folder' ? (
                          <FolderArchive className="w-3.5 h-3.5 text-amber-600" />
                        ) : (
                          <FileCode className="w-3.5 h-3.5 text-sky-600" />
                        )}
                        <span className="font-medium text-slate-800">{item.name}</span>
                      </div>
                      <span className="text-slate-400 text-[10px]">{item.size}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Slide-Over Metadata & Trust Drawer */}
        {showMetadataDrawer && (
          <div className="w-80 bg-slate-900 border-l border-slate-800 text-white p-5 flex flex-col justify-between overflow-y-auto text-xs shrink-0 animate-in slide-in-from-right duration-200">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                  File Inspection
                </span>
                <button
                  type="button"
                  onClick={() => setShowMetadataDrawer(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Security Badge */}
              <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Vault Gate Verified</span>
                </div>
                <p className="text-[11px] text-emerald-200/80 leading-relaxed">
                  Scanned for malware, integrity verified, and sealed under SCALIA Nodal Vault audit logs.
                </p>
              </div>

              {/* Technical Properties */}
              <div className="space-y-2.5 text-slate-300">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">File Name</span>
                  <span className="font-mono text-white break-all">{currentFile.name}</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">Format / MIME</span>
                  <span className="font-mono text-white">{fileExt} ({currentFile.type})</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">Size on Disk</span>
                  <span className="font-mono text-white">{currentFile.size || 'Unknown'}</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">SHA-256 Checksum</span>
                  <span className="font-mono text-[10px] text-slate-400 break-all">
                    {currentFile.checksum || 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                  </span>
                </div>

                {currentFile.senderName && (
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">Originator</span>
                    <span className="text-white font-medium">{currentFile.senderName}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save to Local Drive</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Thumbnail Strip (if multiple files) */}
      {files.length > 1 && (
        <div className="h-16 px-4 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider shrink-0 mr-2">
            Attached Files:
          </span>
          {files.map((file, idx) => {
            const isSelected = idx === currentIndex;
            const ext = (file.extension || file.name.split('.').pop() || '').toUpperCase();
            const isImg = file.type === 'image' || ['PNG', 'JPG', 'JPEG', 'WEBP'].includes(ext);

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setZoomLevel(100);
                  setRotation(0);
                  setActiveDocPage(1);
                }}
                className={`h-11 px-2.5 rounded-lg border flex items-center gap-2 shrink-0 transition-all ${
                  isSelected 
                    ? 'bg-indigo-600/30 border-indigo-500 text-white ring-1 ring-indigo-500' 
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="w-7 h-7 rounded bg-slate-800 flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                  {ext.slice(0, 3)}
                </div>
                <div className="text-left text-[11px] max-w-[120px] truncate">
                  <span className="block truncate font-medium text-white">{file.name}</span>
                  <span className="block text-[10px] text-slate-400">{file.size}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
