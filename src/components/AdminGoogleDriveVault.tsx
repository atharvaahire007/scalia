import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AdminVaultDocument, VaultDocumentCategory } from '../types';
import {
  ADMIN_DRIVE_EMAIL,
  DRIVE_CATEGORY_FOLDERS,
  DRIVE_ROOT_FOLDER_NAME,
  DriveFileRecord,
  DriveFolderTree,
  buildKycDossierText,
  buildPaymentsCsvReport,
  buildUsersCsvReport,
  dataUrlToBlob,
  deleteDriveFile,
  disconnectGoogleDrive,
  ensureScaliaFolderTree,
  fetchDriveFileBlobUrl,
  formatBytes,
  getConnectedGoogleUser,
  getDriveAccessToken,
  initDriveAuth,
  listDriveVaultFiles,
  readFileAsDataUrl,
  signInToGoogleDrive,
  uploadToGoogleDrive,
} from '../lib/googleDrive';
import {
  Cloud,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HardDrive,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Download,
  LogOut,
  Users,
  IndianRupee,
  ShieldCheck,
  Paperclip,
} from 'lucide-react';

interface UnifiedDocumentRow {
  id: string;
  source: 'vault' | 'kyc_user' | 'user_record' | 'payment_record' | 'drive_only';
  category: VaultDocumentCategory;
  title: string;
  fileName: string;
  mimeType: string;
  fileSize: string;
  ownerLabel: string;
  ownerEmail: string;
  updatedAt: string;
  statusLabel: string;
  notes?: string;
  fileDataUrl?: string;
  contentText?: string;
  driveFileId?: string;
  driveWebViewLink?: string;
  driveSyncedAt?: string;
  relatedUserId?: string;
  kycDocId?: string;
}

const CATEGORY_META: Record<
  VaultDocumentCategory,
  { label: string; folder: string; description: string }
> = {
  kyc: {
    label: 'KYC Documents',
    folder: DRIVE_CATEGORY_FOLDERS.kyc,
    description: 'PAN, Aadhaar, GSTIN, incorporation & statutory verification scans',
  },
  user_data: {
    label: 'User Data',
    folder: DRIVE_CATEGORY_FOLDERS.user_data,
    description: 'Registered freelancers, client accounts, statutory IDs & profile dossiers',
  },
  payment: {
    label: 'Payment Documents',
    folder: DRIVE_CATEGORY_FOLDERS.payment,
    description: 'Vault deposits, milestone disbursements, TDS records & payout receipts',
  },
  additional: {
    label: 'Additional Documents',
    folder: DRIVE_CATEGORY_FOLDERS.additional,
    description: 'Agreements, compliance certificates, invoices & custom admin uploads',
  },
};

export const AdminGoogleDriveVault: React.FC = () => {
  const {
    currentUser,
    registeredUsers,
    transactions,
    payouts,
    vaultDocuments,
    addVaultDocument,
    updateVaultDocument,
    removeVaultDocument,
    showToast,
  } = useApp();

  // Google Drive Auth State (in-memory token only)
  const [driveToken, setDriveToken] = useState<string | null>(() => getDriveAccessToken());
  const [googleEmail, setGoogleEmail] = useState<string | null>(
    () => getConnectedGoogleUser()?.email || null
  );
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [folderTree, setFolderTree] = useState<DriveFolderTree | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFileRecord[]>([]);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);

  // Sync & Upload Inline Progress (no popups)
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncProgressText, setSyncProgressText] = useState<string | null>(null);
  const [isUploadingInline, setIsUploadingInline] = useState(false);

  // Inline Upload Form State
  const [uploadCategory, setUploadCategory] = useState<VaultDocumentCategory>('additional');
  const [uploadRelatedUserId, setUploadRelatedUserId] = useState<string>('');
  const [uploadNotes, setUploadNotes] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filters & Selection
  const [activeCategory, setActiveCategory] = useState<'all' | VaultDocumentCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  // Inline Drive Preview State
  const [drivePreviewUrl, setDrivePreviewUrl] = useState<string | null>(null);
  const [drivePreviewText, setDrivePreviewText] = useState<string | null>(null);
  const [drivePreviewMime, setDrivePreviewMime] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Mandatory Explicit Confirmation State for Destructive Delete
  const [pendingDeleteDoc, setPendingDeleteDoc] = useState<UnifiedDocumentRow | null>(null);
  const [isDeletingDoc, setIsDeletingDoc] = useState(false);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (user, token) => {
        setDriveToken(token);
        setGoogleEmail(user.email || ADMIN_DRIVE_EMAIL);
      },
      () => {
        setDriveToken(null);
        setGoogleEmail(null);
        setFolderTree(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const refreshDriveVault = async (tokenOverride?: string) => {
    const token = tokenOverride || driveToken || getDriveAccessToken();
    if (!token) return;
    setIsLoadingDrive(true);
    setDriveError(null);
    try {
      const { tree, allFiles } = await listDriveVaultFiles(token);
      setFolderTree(tree);
      setDriveFiles(allFiles);
    } catch (err: any) {
      setDriveError(err?.message || 'Unable to load Google Drive files. Please reconnect.');
    } finally {
      setIsLoadingDrive(false);
    }
  };

  useEffect(() => {
    if (driveToken) {
      refreshDriveVault(driveToken);
    }
  }, [driveToken]);

  const handleGoogleSignIn = async () => {
    setIsConnectingDrive(true);
    setDriveError(null);
    try {
      const { user, accessToken } = await signInToGoogleDrive();
      setDriveToken(accessToken);
      setGoogleEmail(user.email || ADMIN_DRIVE_EMAIL);
      const tree = await ensureScaliaFolderTree(accessToken);
      setFolderTree(tree);
      await refreshDriveVault(accessToken);
      showToast(
        'Google Drive Connected',
        `Connected as ${user.email || ADMIN_DRIVE_EMAIL}. Files sync to "${DRIVE_ROOT_FOLDER_NAME}".`,
        'success'
      );
    } catch (err: any) {
      setDriveError(err?.message || 'Google sign-in was cancelled or failed.');
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const handleDisconnectDrive = async () => {
    await disconnectGoogleDrive();
    setDriveToken(null);
    setGoogleEmail(null);
    setFolderTree(null);
    setDriveFiles([]);
    setDrivePreviewUrl(null);
    setDrivePreviewText(null);
  };

  // Build Unified Seamless Document List combining KYC uploads, User Data, Payment Records, Vault Uploads, and live Google Drive files
  const nonAdminUsers = useMemo(
    () => registeredUsers.filter((u) => u.role !== 'admin'),
    [registeredUsers]
  );

  const unifiedDocuments = useMemo<UnifiedDocumentRow[]>(() => {
    const rows: UnifiedDocumentRow[] = [];
    const seenDriveIds = new Set<string>();
    const seenVaultKeys = new Set<string>();

    // 1. Live Master Reports (always viewable in Admin Panel + syncable to Drive)
    const usersCsv = buildUsersCsvReport(nonAdminUsers);
    const syncedUsersDoc = vaultDocuments.find((d) => d.id === 'sys-users-directory');
    if (syncedUsersDoc?.driveFileId) seenDriveIds.add(syncedUsersDoc.driveFileId);
    rows.push({
      id: 'sys-users-directory',
      source: 'user_record',
      category: 'user_data',
      title: `All Registered Users Directory (${nonAdminUsers.length} accounts)`,
      fileName: 'SCALIA_All_Users_Directory.csv',
      mimeType: 'text/csv',
      fileSize: formatBytes(new Blob([usersCsv]).size),
      ownerLabel: 'SCALIA Directory',
      ownerEmail: ADMIN_DRIVE_EMAIL,
      updatedAt: syncedUsersDoc?.driveSyncedAt || 'Live Platform Data',
      statusLabel: syncedUsersDoc?.driveFileId ? 'Synced to Drive' : 'Ready to Sync',
      notes: 'Complete CSV ledger of all registered freelancers and clients including PAN, GSTIN, Aadhaar, and bank verification status.',
      contentText: usersCsv,
      driveFileId: syncedUsersDoc?.driveFileId,
      driveWebViewLink: syncedUsersDoc?.driveWebViewLink,
      driveSyncedAt: syncedUsersDoc?.driveSyncedAt,
    });

    const paymentsCsv = buildPaymentsCsvReport(transactions, payouts);
    const syncedPaymentsDoc = vaultDocuments.find((d) => d.id === 'sys-payments-ledger');
    if (syncedPaymentsDoc?.driveFileId) seenDriveIds.add(syncedPaymentsDoc.driveFileId);
    rows.push({
      id: 'sys-payments-ledger',
      source: 'payment_record',
      category: 'payment',
      title: `Complete Payment & Payout Ledger (${transactions.length + payouts.length} entries)`,
      fileName: 'SCALIA_Payment_Ledger.csv',
      mimeType: 'text/csv',
      fileSize: formatBytes(new Blob([paymentsCsv]).size),
      ownerLabel: 'SCALIA Payments',
      ownerEmail: ADMIN_DRIVE_EMAIL,
      updatedAt: syncedPaymentsDoc?.driveSyncedAt || 'Live Platform Data',
      statusLabel: syncedPaymentsDoc?.driveFileId ? 'Synced to Drive' : 'Ready to Sync',
      notes: 'All Project Vault deposits, milestone releases, TDS deductions, and freelancer bank payouts.',
      contentText: paymentsCsv,
      driveFileId: syncedPaymentsDoc?.driveFileId,
      driveWebViewLink: syncedPaymentsDoc?.driveWebViewLink,
      driveSyncedAt: syncedPaymentsDoc?.driveSyncedAt,
    });

    // 2. User KYC Documents & Individual Dossiers from registeredUsers
    nonAdminUsers.forEach((user) => {
      const dossierId = `dossier-${user.id}`;
      const syncedDossier = vaultDocuments.find((d) => d.id === dossierId);
      if (syncedDossier?.driveFileId) seenDriveIds.add(syncedDossier.driveFileId);
      const dossierText = buildKycDossierText(user);

      rows.push({
        id: dossierId,
        source: 'user_record',
        category: 'user_data',
        title: `${user.name} — Complete User & Statutory Profile`,
        fileName: `${user.name.replace(/\s+/g, '_')}_Profile_Dossier.txt`,
        mimeType: 'text/plain',
        fileSize: formatBytes(new Blob([dossierText]).size),
        ownerLabel: `${user.name} (${user.role})`,
        ownerEmail: user.email,
        updatedAt: user.kycSubmissionDate || user.memberSince || 'Active',
        statusLabel: `KYC: ${user.kycStatus.toUpperCase()}`,
        notes: `PAN: ${user.panNumber || 'Pending'} · Bank: ${user.bankVerified ? 'Verified' : 'Unverified'}`,
        contentText: dossierText,
        driveFileId: syncedDossier?.driveFileId,
        driveWebViewLink: syncedDossier?.driveWebViewLink,
        driveSyncedAt: syncedDossier?.driveSyncedAt,
        relatedUserId: user.id,
      });

      (user.kycDocuments || [])
        .filter((doc) => doc.fileName && doc.status !== 'missing')
        .forEach((doc) => {
          const vKey = `kyc-${user.id}-${doc.id}`;
          seenVaultKeys.add(vKey);
          const matchedVault = vaultDocuments.find((v) => v.id === vKey);
          const driveId = doc.driveFileId || matchedVault?.driveFileId;
          const driveLink = doc.driveWebViewLink || matchedVault?.driveWebViewLink;
          if (driveId) seenDriveIds.add(driveId);

          rows.push({
            id: vKey,
            source: 'kyc_user',
            category: 'kyc',
            title: `${user.name} — ${doc.name}`,
            fileName: doc.fileName || `${doc.category}_document.pdf`,
            mimeType: doc.mimeType || matchedVault?.mimeType || 'application/pdf',
            fileSize: doc.fileSize || matchedVault?.fileSize || '—',
            ownerLabel: user.name,
            ownerEmail: user.email,
            updatedAt: doc.uploadedAt || matchedVault?.uploadedAt || 'Uploaded',
            statusLabel: doc.status.toUpperCase(),
            notes: doc.notes || (doc.docNumber ? `Document Ref: ${doc.docNumber}` : undefined),
            fileDataUrl: doc.fileDataUrl || matchedVault?.fileDataUrl,
            contentText: doc.fileDataUrl || matchedVault?.fileDataUrl ? undefined : dossierText,
            driveFileId: driveId,
            driveWebViewLink: driveLink,
            driveSyncedAt: doc.driveSyncedAt || matchedVault?.driveSyncedAt,
            relatedUserId: user.id,
            kycDocId: doc.id,
          });
        });
    });

    // 3. Individual Payment Receipts / Transaction Vouchers
    transactions.forEach((tx) => {
      const txDocId = `pay-${tx.id}`;
      const syncedTx = vaultDocuments.find((v) => v.id === txDocId);
      if (syncedTx?.driveFileId) seenDriveIds.add(syncedTx.driveFileId);
      const receiptText = `SCALIA PAYMENT VOUCHER & TRANSACTION RECORD
=============================================
Transaction ID : ${tx.id}
Type           : ${tx.type.toUpperCase()}
Gateway        : ${tx.gateway}
Payer          : ${tx.payerName}
Payee          : ${tx.payeeName}
Amount         : INR ${(tx.amountPaise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
Status         : ${tx.status.toUpperCase()}
Timestamp      : ${tx.timestamp}
UTR / Ref      : ${tx.utrNumber || tx.referenceId || 'N/A'}
Description    : ${tx.description}
Admin Vault    : ${ADMIN_DRIVE_EMAIL}
`;
      rows.push({
        id: txDocId,
        source: 'payment_record',
        category: 'payment',
        title: `Payment Receipt — ${tx.description}`,
        fileName: `Payment_${tx.id}.txt`,
        mimeType: 'text/plain',
        fileSize: formatBytes(new Blob([receiptText]).size),
        ownerLabel: `${tx.payerName} → ${tx.payeeName}`,
        ownerEmail: ADMIN_DRIVE_EMAIL,
        updatedAt: tx.timestamp,
        statusLabel: tx.status.toUpperCase(),
        notes: `₹${(tx.amountPaise / 100).toLocaleString('en-IN')} · Ref ${tx.utrNumber || tx.referenceId || tx.id}`,
        contentText: receiptText,
        driveFileId: syncedTx?.driveFileId,
        driveWebViewLink: syncedTx?.driveWebViewLink,
        driveSyncedAt: syncedTx?.driveSyncedAt,
      });
    });

    // 4. Custom & Additional Vault Documents uploaded directly
    vaultDocuments.forEach((doc) => {
      if (
        doc.id === 'sys-users-directory' ||
        doc.id === 'sys-payments-ledger' ||
        doc.id.startsWith('dossier-') ||
        doc.id.startsWith('pay-') ||
        seenVaultKeys.has(doc.id)
      ) {
        return;
      }
      if (doc.driveFileId) seenDriveIds.add(doc.driveFileId);
      rows.push({
        id: doc.id,
        source: 'vault',
        category: doc.category,
        title: doc.title,
        fileName: doc.fileName,
        mimeType: doc.mimeType,
        fileSize: doc.fileSize,
        ownerLabel: doc.relatedUserName || doc.uploadedBy,
        ownerEmail: doc.uploadedByEmail,
        updatedAt: doc.uploadedAt,
        statusLabel: doc.driveFileId ? 'Synced to Drive' : 'Stored in Admin Panel',
        notes: doc.notes,
        fileDataUrl: doc.fileDataUrl,
        contentText: doc.contentText,
        driveFileId: doc.driveFileId,
        driveWebViewLink: doc.driveWebViewLink,
        driveSyncedAt: doc.driveSyncedAt,
        relatedUserId: doc.relatedUserId,
      });
    });

    // 5. Files present directly in Google Drive SCALIA Admin Vault not yet in local list
    driveFiles.forEach((df) => {
      if (seenDriveIds.has(df.id)) return;
      let category: VaultDocumentCategory = 'additional';
      if (folderTree) {
        const parent = df.parents?.[0];
        if (parent === folderTree.folders.kyc) category = 'kyc';
        else if (parent === folderTree.folders.user_data) category = 'user_data';
        else if (parent === folderTree.folders.payment) category = 'payment';
      }
      rows.push({
        id: `drive-${df.id}`,
        source: 'drive_only',
        category,
        title: df.name,
        fileName: df.name,
        mimeType: df.mimeType,
        fileSize: formatBytes(df.size),
        ownerLabel: 'Google Drive Vault',
        ownerEmail: googleEmail || ADMIN_DRIVE_EMAIL,
        updatedAt: df.modifiedTime
          ? new Date(df.modifiedTime).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : 'Synced',
        statusLabel: 'In Google Drive',
        notes: df.description,
        driveFileId: df.id,
        driveWebViewLink: df.webViewLink || `https://drive.google.com/file/d/${df.id}/view`,
      });
    });

    return rows;
  }, [nonAdminUsers, transactions, payouts, vaultDocuments, driveFiles, folderTree, googleEmail]);

  const filteredDocuments = useMemo(() => {
    return unifiedDocuments.filter((doc) => {
      if (activeCategory !== 'all' && doc.category !== activeCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          doc.title.toLowerCase().includes(q) ||
          doc.fileName.toLowerCase().includes(q) ||
          doc.ownerLabel.toLowerCase().includes(q) ||
          doc.ownerEmail.toLowerCase().includes(q) ||
          (doc.notes || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [unifiedDocuments, activeCategory, searchQuery]);

  const selectedDoc = useMemo(() => {
    if (selectedDocId) {
      const match = filteredDocuments.find((d) => d.id === selectedDocId);
      if (match) return match;
    }
    return filteredDocuments[0] || null;
  }, [filteredDocuments, selectedDocId]);

  // Clear or load Drive inline preview when selectedDoc changes
  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;
    setDrivePreviewUrl(null);
    setDrivePreviewText(null);
    setDrivePreviewMime(null);
    setPendingDeleteDoc(null);

    if (
      selectedDoc &&
      selectedDoc.driveFileId &&
      !selectedDoc.fileDataUrl &&
      !selectedDoc.contentText &&
      driveToken
    ) {
      setIsLoadingPreview(true);
      fetchDriveFileBlobUrl(driveToken, selectedDoc.driveFileId)
        .then((res) => {
          if (!active) {
            URL.revokeObjectURL(res.blobUrl);
            return;
          }
          createdObjectUrl = res.blobUrl;
          setDrivePreviewUrl(res.blobUrl);
          setDrivePreviewText(res.textPreview || null);
          setDrivePreviewMime(res.mimeType);
        })
        .catch(() => {
          // Fallback to metadata + direct Google Drive open link
        })
        .finally(() => {
          if (active) setIsLoadingPreview(false);
        });
    }

    return () => {
      active = false;
      if (createdObjectUrl) URL.revokeObjectURL(createdObjectUrl);
    };
  }, [selectedDoc?.id, selectedDoc?.driveFileId, driveToken]);

  // Seamless direct multi-file upload into BOTH Admin Panel AND Google Drive (zero popups!)
  const handleDirectFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingInline(true);
    setDriveError(null);
    const token = driveToken || getDriveAccessToken();
    const linkedUser = nonAdminUsers.find((u) => u.id === uploadRelatedUserId);

    let uploadedCount = 0;
    let driveSyncedCount = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const mimeType = file.type || 'application/octet-stream';
        const dataUrl = file.size <= 3 * 1024 * 1024 ? await readFileAsDataUrl(file) : undefined;
        let textContent: string | undefined;
        if (
          file.size <= 512 * 1024 &&
          (mimeType.startsWith('text/') ||
            file.name.endsWith('.csv') ||
            file.name.endsWith('.json') ||
            file.name.endsWith('.txt'))
        ) {
          textContent = await file.text();
        }

        const created = addVaultDocument({
          title: linkedUser ? `${linkedUser.name} — ${file.name}` : file.name,
          category: uploadCategory,
          fileName: file.name,
          mimeType,
          fileSize: formatBytes(file.size),
          uploadedBy: currentUser?.name || 'Admin Officer',
          uploadedByEmail: googleEmail || currentUser?.email || ADMIN_DRIVE_EMAIL,
          relatedUserId: linkedUser?.id,
          relatedUserName: linkedUser?.name,
          notes: uploadNotes.trim() || `${CATEGORY_META[uploadCategory].label} uploaded via Admin Vault`,
          fileDataUrl: dataUrl,
          contentText: textContent,
        });

        uploadedCount++;
        setSelectedDocId(created.id);

        if (token) {
          const uploadedDrive = await uploadToGoogleDrive(token, {
            fileName: linkedUser
              ? `${linkedUser.name.replace(/\s+/g, '_')}_${file.name}`
              : file.name,
            mimeType,
            category: uploadCategory,
            blob: file,
            description: `SCALIA ${CATEGORY_META[uploadCategory].label} | Owner: ${
              linkedUser ? `${linkedUser.name} (${linkedUser.email})` : ADMIN_DRIVE_EMAIL
            }`,
          });
          updateVaultDocument(created.id, {
            driveFileId: uploadedDrive.id,
            driveWebViewLink: uploadedDrive.webViewLink,
            driveSyncedAt: new Date().toLocaleString('en-IN'),
          });
          driveSyncedCount++;
        }
      }

      if (token) {
        await refreshDriveVault(token);
      }

      setUploadNotes('');
      if (fileInputRef.current) fileInputRef.current.value = '';

      showToast(
        'Upload Complete',
        token
          ? `${uploadedCount} file(s) saved to Admin Panel and synced to Google Drive (${ADMIN_DRIVE_EMAIL}).`
          : `${uploadedCount} file(s) saved to Admin Panel. Connect Google Drive to sync them to ${ADMIN_DRIVE_EMAIL}.`,
        'success'
      );
    } catch (err: any) {
      setDriveError(err?.message || 'An error occurred while uploading to Google Drive.');
    } finally {
      setIsUploadingInline(false);
    }
  };

  // Sync a single document row to Google Drive
  const handleSyncSingleDoc = async (doc: UnifiedDocumentRow) => {
    const token = driveToken || getDriveAccessToken();
    if (!token) {
      setDriveError(`Connect Google Drive (${ADMIN_DRIVE_EMAIL}) first to sync files.`);
      return;
    }

    setSyncProgressText(`Syncing ${doc.fileName} to Google Drive...`);
    setDriveError(null);
    try {
      const blob = doc.fileDataUrl
        ? dataUrlToBlob(doc.fileDataUrl)
        : new Blob([doc.contentText || `${doc.title}\n${doc.notes || ''}`], {
            type: doc.mimeType.startsWith('text/') ? `${doc.mimeType};charset=utf-8` : 'text/plain;charset=utf-8',
          });
      const targetMime = doc.fileDataUrl ? doc.mimeType : doc.mimeType.startsWith('text/') ? doc.mimeType : 'text/plain';
      const targetName =
        doc.fileDataUrl || doc.fileName.endsWith('.csv') || doc.fileName.endsWith('.txt')
          ? doc.fileName
          : `${doc.fileName.replace(/\.[^.]+$/, '')}.txt`;

      const uploaded = await uploadToGoogleDrive(token, {
        fileName: targetName,
        mimeType: targetMime,
        category: doc.category,
        blob,
        description: `SCALIA ${CATEGORY_META[doc.category].label} | ${doc.ownerLabel} (${doc.ownerEmail})`,
        existingDriveFileId: doc.driveFileId,
      });

      const syncedAt = new Date().toLocaleString('en-IN');
      addVaultDocument({
        id: doc.id,
        title: doc.title,
        category: doc.category,
        fileName: targetName,
        mimeType: targetMime,
        fileSize: doc.fileSize,
        uploadedBy: doc.ownerLabel,
        uploadedByEmail: doc.ownerEmail,
        relatedUserId: doc.relatedUserId,
        notes: doc.notes,
        fileDataUrl: doc.fileDataUrl,
        contentText: doc.contentText,
        driveFileId: uploaded.id,
        driveWebViewLink: uploaded.webViewLink,
        driveSyncedAt: syncedAt,
      });

      await refreshDriveVault(token);
      showToast('Synced to Google Drive', `${doc.fileName} is now live in Google Drive.`, 'success');
    } catch (err: any) {
      setDriveError(err?.message || 'Failed to sync document to Google Drive.');
    } finally {
      setSyncProgressText(null);
    }
  };

  // Seamless One-Click Sync of ALL KYC, User Data, Payment, and Additional Documents to Google Drive
  const handleSyncAllToDrive = async () => {
    const token = driveToken || getDriveAccessToken();
    if (!token) {
      setDriveError(`Sign in with Google (${ADMIN_DRIVE_EMAIL}) to sync all records to Google Drive.`);
      return;
    }

    setIsSyncingAll(true);
    setDriveError(null);
    const docsToSync = unifiedDocuments.filter((d) => d.source !== 'drive_only');
    let syncedCount = 0;

    try {
      for (const doc of docsToSync) {
        setSyncProgressText(
          `Syncing ${syncedCount + 1} of ${docsToSync.length}: ${doc.fileName}`
        );
        const blob = doc.fileDataUrl
          ? dataUrlToBlob(doc.fileDataUrl)
          : new Blob([doc.contentText || `${doc.title}\n${doc.notes || ''}`], {
              type: doc.mimeType.startsWith('text/') ? `${doc.mimeType};charset=utf-8` : 'text/plain;charset=utf-8',
            });
        const targetMime = doc.fileDataUrl ? doc.mimeType : doc.mimeType.startsWith('text/') ? doc.mimeType : 'text/plain';
        const targetName =
          doc.fileDataUrl || doc.fileName.endsWith('.csv') || doc.fileName.endsWith('.txt')
            ? doc.fileName
            : `${doc.fileName.replace(/\.[^.]+$/, '')}.txt`;

        const uploaded = await uploadToGoogleDrive(token, {
          fileName: targetName,
          mimeType: targetMime,
          category: doc.category,
          blob,
          description: `SCALIA ${CATEGORY_META[doc.category].label} | ${doc.ownerLabel} (${doc.ownerEmail})`,
          existingDriveFileId: doc.driveFileId,
        });

        addVaultDocument({
          id: doc.id,
          title: doc.title,
          category: doc.category,
          fileName: targetName,
          mimeType: targetMime,
          fileSize: doc.fileSize,
          uploadedBy: doc.ownerLabel,
          uploadedByEmail: doc.ownerEmail,
          relatedUserId: doc.relatedUserId,
          notes: doc.notes,
          fileDataUrl: doc.fileDataUrl,
          contentText: doc.contentText,
          driveFileId: uploaded.id,
          driveWebViewLink: uploaded.webViewLink,
          driveSyncedAt: new Date().toLocaleString('en-IN'),
        });
        syncedCount++;
      }

      await refreshDriveVault(token);
      showToast(
        'Google Drive Sync Complete',
        `${syncedCount} document(s) synced to "${DRIVE_ROOT_FOLDER_NAME}" for ${ADMIN_DRIVE_EMAIL}.`,
        'success'
      );
    } catch (err: any) {
      setDriveError(err?.message || 'Sync interrupted. Please verify Google Drive connection.');
    } finally {
      setIsSyncingAll(false);
      setSyncProgressText(null);
    }
  };

  // Explicit Confirmed Deletion (never silent)
  const handleConfirmDeleteDocument = async () => {
    if (!pendingDeleteDoc) return;
    setIsDeletingDoc(true);
    setDriveError(null);
    try {
      if (pendingDeleteDoc.driveFileId && driveToken) {
        await deleteDriveFile(driveToken, pendingDeleteDoc.driveFileId);
      }
      if (pendingDeleteDoc.source === 'vault') {
        removeVaultDocument(pendingDeleteDoc.id);
      }
      if (driveToken) {
        await refreshDriveVault(driveToken);
      }
      setPendingDeleteDoc(null);
      setSelectedDocId(null);
      showToast('Document Removed', `"${pendingDeleteDoc.fileName}" has been deleted.`, 'info');
    } catch (err: any) {
      setDriveError(err?.message || 'Failed to delete document from Google Drive.');
    } finally {
      setIsDeletingDoc(false);
    }
  };

  const handleDownloadInline = (doc: UnifiedDocumentRow) => {
    let url = doc.fileDataUrl || drivePreviewUrl;
    let shouldRevoke = false;
    if (!url && doc.contentText) {
      const blob = new Blob([doc.contentText], { type: `${doc.mimeType};charset=utf-8` });
      url = URL.createObjectURL(blob);
      shouldRevoke = true;
    }
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (shouldRevoke) {
      setTimeout(() => URL.revokeObjectURL(url!), 1000);
    }
  };

  const counts = useMemo(
    () => ({
      all: unifiedDocuments.length,
      kyc: unifiedDocuments.filter((d) => d.category === 'kyc').length,
      user_data: unifiedDocuments.filter((d) => d.category === 'user_data').length,
      payment: unifiedDocuments.filter((d) => d.category === 'payment').length,
      additional: unifiedDocuments.filter((d) => d.category === 'additional').length,
      synced: unifiedDocuments.filter((d) => Boolean(d.driveFileId)).length,
    }),
    [unifiedDocuments]
  );

  return (
    <div className="space-y-6">
      {/* 1. Google Drive Connection & Sync Control Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Google Drive Admin Vault</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-700">{ADMIN_DRIVE_EMAIL}</span>
              <span aria-hidden="true">·</span>
              <span className={driveToken ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                {driveToken ? 'Connected' : 'Sign in required for Drive sync'}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Unified Compliance, User Data &amp; Payment Document Repository
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Every KYC scan, user dossier, payment record, and additional upload is accessible directly inside this Admin Panel and archived in Google Drive under <span className="font-mono text-slate-800">{DRIVE_ROOT_FOLDER_NAME}</span> for <span className="font-mono text-slate-800">{ADMIN_DRIVE_EMAIL}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!driveToken ? (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isConnectingDrive}
                className="inline-flex items-center gap-3 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-xs font-semibold shadow-2xs transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{isConnectingDrive ? 'Connecting Google Drive...' : 'Sign in with Google'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSyncAllToDrive}
                  disabled={isSyncingAll}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{isSyncingAll ? 'Syncing to Drive...' : 'Sync All Records to Drive'}</span>
                </button>

                {folderTree?.rootWebViewLink && (
                  <a
                    href={folderTree.rootWebViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Open Drive Folder</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => refreshDriveVault()}
                  disabled={isLoadingDrive}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  title="Refresh Google Drive listing"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDrive ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={handleDisconnectDrive}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-700 bg-white hover:bg-rose-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  title={`Connected as ${googleEmail}`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Disconnect</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Inline Progress or Error Banner (Zero Popups) */}
        {syncProgressText && (
          <div className="px-4 py-2.5 bg-indigo-50 border border-indigo-200 rounded-lg text-xs text-indigo-900 flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600 shrink-0" />
            <span className="font-medium">{syncProgressText}</span>
          </div>
        )}

        {driveError && (
          <div className="px-4 py-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{driveError}</span>
            </div>
            <button
              type="button"
              onClick={() => setDriveError(null)}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Summary Metrics Row (Clean Hairline Dividers, Tabular Figures) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div>
            <span className="text-slate-500 block">KYC Documents</span>
            <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">{counts.kyc}</span>
          </div>
          <div>
            <span className="text-slate-500 block">User Data Files</span>
            <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">{counts.user_data}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Payment Records</span>
            <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">{counts.payment}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Additional Docs</span>
            <span className="text-xl font-mono font-bold text-slate-900 tabular-nums">{counts.additional}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Synced in Drive</span>
            <span className="text-xl font-mono font-bold text-emerald-700 tabular-nums">
              {counts.synced} / {counts.all}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Inline Seamless Upload Bar (No Popups) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-end gap-3 text-xs">
          <div className="w-full lg:w-48 space-y-1">
            <label className="font-semibold text-slate-700 block">Document Folder</label>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as VaultDocumentCategory)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
            >
              <option value="kyc">01 · KYC Documents</option>
              <option value="user_data">02 · User Data</option>
              <option value="payment">03 · Payment Documents</option>
              <option value="additional">04 · Additional Documents</option>
            </select>
          </div>

          <div className="w-full lg:w-52 space-y-1">
            <label className="font-semibold text-slate-700 block">Associate User (Optional)</label>
            <select
              value={uploadRelatedUserId}
              onChange={(e) => setUploadRelatedUserId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900"
            >
              <option value="">Platform / General Record</option>
              {nonAdminUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-1">
            <label className="font-semibold text-slate-700 block">Document Note / Reference</label>
            <input
              type="text"
              value={uploadNotes}
              onChange={(e) => setUploadNotes(e.target.value)}
              placeholder="e.g. Verified GST certificate, bank statement, or UTR receipt"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.txt,.json,.doc,.docx,.xls,.xlsx"
              onChange={handleDirectFilesSelected}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingInline}
              className="w-full lg:w-auto px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {isUploadingInline
                  ? 'Uploading...'
                  : driveToken
                  ? 'Upload to Admin & Drive'
                  : 'Upload to Admin Vault'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Split Workspace: Left Document Index + Right Inline Viewer (Zero Modal Popups) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Filterable Document List */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Category Segmented Bar + Search */}
          <div className="p-4 border-b border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'kyc', label: `KYC (${counts.kyc})` },
                  { id: 'user_data', label: `User Data (${counts.user_data})` },
                  { id: 'payment', label: `Payments (${counts.payment})` },
                  { id: 'additional', label: `Additional (${counts.additional})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === tab.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by file name, user name, email, PAN, or payment reference..."
                className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Document Table */}
          {filteredDocuments.length === 0 ? (
            <div className="p-12 text-center space-y-2 text-xs">
              <HardDrive className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-900">No documents in this folder yet</p>
              <p className="text-slate-500 max-w-sm mx-auto">
                Upload a file using the bar above or have users submit KYC and payment records—they will appear here and sync directly to Google Drive.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
              {filteredDocuments.map((doc) => {
                const isSelected = selectedDoc?.id === doc.id;
                const CategoryIcon =
                  doc.category === 'kyc'
                    ? ShieldCheck
                    : doc.category === 'user_data'
                    ? Users
                    : doc.category === 'payment'
                    ? IndianRupee
                    : Paperclip;

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-3 ${
                      isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0 mt-0.5">
                        <CategoryIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {doc.title}
                        </div>
                        <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-1.5 mt-0.5">
                          <span className="font-mono text-slate-600 truncate max-w-[180px]">
                            {doc.fileName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{doc.ownerLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{doc.fileSize}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-0.5">
                      <div
                        className={`text-[11px] font-semibold ${
                          doc.driveFileId ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {doc.driveFileId ? 'In Drive' : doc.statusLabel}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                        {doc.updatedAt}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Inline Document Viewer & Direct Drive Actions */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {!selectedDoc ? (
            <div className="p-12 text-center space-y-2 text-xs text-slate-500">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-800">Select a document to inspect</p>
              <p>Files open inline here with direct Google Drive access.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {/* Viewer Header */}
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>{CATEGORY_META[selectedDoc.category].folder}</span>
                  <span className="font-mono tabular-nums">{selectedDoc.fileSize}</span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 break-words">
                    {selectedDoc.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 break-all font-mono">
                    {selectedDoc.fileName}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-500 block">Associated Account</span>
                    <span className="font-medium text-slate-900">{selectedDoc.ownerLabel}</span>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {selectedDoc.ownerEmail}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">Drive Sync Status</span>
                    <span
                      className={`font-semibold inline-flex items-center gap-1 ${
                        selectedDoc.driveFileId ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {selectedDoc.driveFileId ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Synced to {ADMIN_DRIVE_EMAIL}</span>
                        </>
                      ) : (
                        <span>Admin Panel Only</span>
                      )}
                    </span>
                  </div>
                </div>

                {selectedDoc.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    {selectedDoc.notes}
                  </p>
                )}

                {/* Action Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {selectedDoc.driveWebViewLink ? (
                    <a
                      href={selectedDoc.driveWebViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Google Drive</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSyncSingleDoc(selectedDoc)}
                      disabled={!driveToken || Boolean(syncProgressText)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      <Cloud className="w-3.5 h-3.5" />
                      <span>Sync to Google Drive</span>
                    </button>
                  )}

                  {(selectedDoc.fileDataUrl || selectedDoc.contentText || drivePreviewUrl) && (
                    <button
                      type="button"
                      onClick={() => handleDownloadInline(selectedDoc)}
                      className="px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  )}

                  {(selectedDoc.source === 'vault' || selectedDoc.source === 'drive_only') && (
                    <button
                      type="button"
                      onClick={() => setPendingDeleteDoc(selectedDoc)}
                      className="px-3 py-2 text-xs font-medium text-rose-700 bg-white hover:bg-rose-50 border border-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>

                {/* Mandatory Explicit Confirmation Inline Bar for Destructive Delete */}
                {pendingDeleteDoc && pendingDeleteDoc.id === selectedDoc.id && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg space-y-2.5 text-xs">
                    <p className="font-semibold text-rose-900">
                      Confirm permanent deletion of &ldquo;{pendingDeleteDoc.fileName}&rdquo;?
                    </p>
                    <p className="text-rose-700">
                      {pendingDeleteDoc.driveFileId
                        ? 'This will remove the file from both Google Drive and the Admin Panel. This action cannot be undone.'
                        : 'This will permanently remove the document from the Admin Panel.'}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConfirmDeleteDocument}
                        disabled={isDeletingDoc}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md disabled:opacity-60"
                      >
                        {isDeletingDoc ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteDoc(null)}
                        disabled={isDeletingDoc}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Content Preview Surface */}
              <div className="p-5 bg-slate-50/70">
                <div className="text-[11px] font-semibold text-slate-600 mb-2">
                  Inline Document Preview
                </div>

                {isLoadingPreview ? (
                  <div className="h-56 flex items-center justify-center text-xs text-slate-500">
                    Loading preview from Google Drive...
                  </div>
                ) : selectedDoc.fileDataUrl && selectedDoc.mimeType.startsWith('image/') ? (
                  <img
                    src={selectedDoc.fileDataUrl}
                    alt={selectedDoc.title}
                    className="w-full max-h-80 object-contain rounded-lg border border-slate-200 bg-white"
                  />
                ) : drivePreviewUrl && drivePreviewMime?.startsWith('image/') ? (
                  <img
                    src={drivePreviewUrl}
                    alt={selectedDoc.title}
                    className="w-full max-h-80 object-contain rounded-lg border border-slate-200 bg-white"
                  />
                ) : selectedDoc.fileDataUrl && selectedDoc.mimeType === 'application/pdf' ? (
                  <iframe
                    src={selectedDoc.fileDataUrl}
                    title={selectedDoc.title}
                    className="w-full h-80 rounded-lg border border-slate-200 bg-white"
                  />
                ) : drivePreviewUrl && drivePreviewMime === 'application/pdf' ? (
                  <iframe
                    src={drivePreviewUrl}
                    title={selectedDoc.title}
                    className="w-full h-80 rounded-lg border border-slate-200 bg-white"
                  />
                ) : selectedDoc.contentText || drivePreviewText ? (
                  <pre className="p-3.5 bg-white border border-slate-200 rounded-lg text-[11px] font-mono text-slate-800 overflow-x-auto max-h-80 whitespace-pre-wrap leading-relaxed">
                    {selectedDoc.contentText || drivePreviewText}
                  </pre>
                ) : (
                  <div className="p-6 bg-white border border-slate-200 rounded-lg text-center space-y-2 text-xs text-slate-500">
                    <FileSpreadsheet className="w-7 h-7 text-slate-400 mx-auto" />
                    <p className="font-medium text-slate-800">{selectedDoc.fileName}</p>
                    <p>
                      {selectedDoc.driveWebViewLink
                        ? 'Open directly in Google Drive to inspect the full file.'
                        : 'Download or sync to Google Drive to view the full document.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
