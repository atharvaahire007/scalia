import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { VaultDocumentCategory, User as PlatformUser, PaymentTransaction, PayoutRequest } from '../types';

export const ADMIN_DRIVE_EMAIL = 'atharvaahire007@gmail.com';

export const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
];

export const DRIVE_ROOT_FOLDER_NAME = 'SCALIA Admin Vault';

export const DRIVE_CATEGORY_FOLDERS: Record<VaultDocumentCategory, string> = {
  kyc: '01_KYC_Documents',
  user_data: '02_User_Data_Profiles',
  payment: '03_Payment_Documents',
  additional: '04_Additional_Documents',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({
  login_hint: ADMIN_DRIVE_EMAIL,
  prompt: 'select_account',
});

// Strict in-memory access token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;
let cachedGoogleUser: FirebaseUser | null = null;

export interface DriveFileRecord {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  webViewLink?: string;
  createdTime?: string;
  modifiedTime?: string;
  parents?: string[];
  description?: string;
}

export interface DriveFolderTree {
  rootFolderId: string;
  rootWebViewLink: string;
  folders: Record<VaultDocumentCategory, string>;
}

let cachedFolderTree: DriveFolderTree | null = null;

export const initDriveAuth = (
  onAuthSuccess?: (user: FirebaseUser, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: FirebaseUser | null) => {
    if (user) {
      cachedGoogleUser = user;
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedGoogleUser = null;
      cachedAccessToken = null;
      cachedFolderTree = null;
      onAuthFailure?.();
    }
  });
};

export const signInToGoogleDrive = async (): Promise<{
  user: FirebaseUser;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Drive access token.');
    }
    cachedAccessToken = credential.accessToken;
    cachedGoogleUser = result.user;
    cachedFolderTree = null;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getDriveAccessToken = (): string | null => cachedAccessToken;
export const getConnectedGoogleUser = (): FirebaseUser | null => cachedGoogleUser;

export const disconnectGoogleDrive = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
  cachedGoogleUser = null;
  cachedFolderTree = null;
};

const escapeDriveQuery = (value: string) => value.replace(/'/g, "\\'");

async function findOrCreateFolder(
  accessToken: string,
  name: string,
  parentId?: string
): Promise<{ id: string; webViewLink: string }> {
  const parentClause = parentId ? ` and '${parentId}' in parents` : '';
  const q = `mimeType='application/vnd.google-apps.folder' and name='${escapeDriveQuery(name)}' and trashed=false${parentClause}`;

  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,webViewLink)&spaces=drive`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!searchRes.ok) {
    const errText = await searchRes.text();
    throw new Error(`Drive folder lookup failed (${searchRes.status}): ${errText}`);
  }

  const searchData = await searchRes.json();
  if (searchData.files && searchData.files.length > 0) {
    const existing = searchData.files[0];
    return {
      id: existing.id,
      webViewLink: existing.webViewLink || `https://drive.google.com/drive/folders/${existing.id}`,
    };
  }

  const metadata: Record<string, unknown> = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  const createRes = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metadata),
    }
  );

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Drive folder creation failed (${createRes.status}): ${errText}`);
  }

  const created = await createRes.json();
  return {
    id: created.id,
    webViewLink: created.webViewLink || `https://drive.google.com/drive/folders/${created.id}`,
  };
}

export async function shareFileWithAdmin(
  accessToken: string,
  fileId: string,
  targetEmail: string = ADMIN_DRIVE_EMAIL
): Promise<boolean> {
  const signedInEmail = cachedGoogleUser?.email?.toLowerCase();
  if (signedInEmail && signedInEmail === targetEmail.toLowerCase()) {
    // Already owned by target admin email
    return true;
  }

  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions?sendNotificationEmail=false`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: 'writer',
          type: 'user',
          emailAddress: targetEmail,
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function ensureScaliaFolderTree(accessToken: string): Promise<DriveFolderTree> {
  if (cachedFolderTree) return cachedFolderTree;

  const root = await findOrCreateFolder(accessToken, DRIVE_ROOT_FOLDER_NAME);
  await shareFileWithAdmin(accessToken, root.id, ADMIN_DRIVE_EMAIL);

  const [kyc, userData, payment, additional] = await Promise.all([
    findOrCreateFolder(accessToken, DRIVE_CATEGORY_FOLDERS.kyc, root.id),
    findOrCreateFolder(accessToken, DRIVE_CATEGORY_FOLDERS.user_data, root.id),
    findOrCreateFolder(accessToken, DRIVE_CATEGORY_FOLDERS.payment, root.id),
    findOrCreateFolder(accessToken, DRIVE_CATEGORY_FOLDERS.additional, root.id),
  ]);

  cachedFolderTree = {
    rootFolderId: root.id,
    rootWebViewLink: root.webViewLink,
    folders: {
      kyc: kyc.id,
      user_data: userData.id,
      payment: payment.id,
      additional: additional.id,
    },
  };

  return cachedFolderTree;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binaryString = atob(parts[1] || '');
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes?: number | string): string {
  const n = typeof bytes === 'string' ? Number(bytes) : bytes;
  if (!n || Number.isNaN(n)) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export async function uploadToGoogleDrive(
  accessToken: string,
  params: {
    fileName: string;
    mimeType: string;
    category: VaultDocumentCategory;
    blob: Blob;
    description?: string;
    existingDriveFileId?: string;
  }
): Promise<DriveFileRecord> {
  const tree = await ensureScaliaFolderTree(accessToken);
  const targetFolderId = tree.folders[params.category];

  const metadata: Record<string, unknown> = {
    name: params.fileName,
    mimeType: params.mimeType,
    description: params.description || `SCALIA Platform ${params.category.toUpperCase()} document`,
  };

  if (!params.existingDriveFileId) {
    metadata.parents = [targetFolderId];
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', params.blob, params.fileName);

  const isUpdate = Boolean(params.existingDriveFileId);
  const url = isUpdate
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
        params.existingDriveFileId!
      )}?uploadType=multipart&fields=id,name,mimeType,size,webViewLink,createdTime,modifiedTime,parents,description`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,webViewLink,createdTime,modifiedTime,parents,description';

  const res = await fetch(url, {
    method: isUpdate ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive upload failed (${res.status}): ${errText}`);
  }

  const uploaded: DriveFileRecord = await res.json();
  await shareFileWithAdmin(accessToken, uploaded.id, ADMIN_DRIVE_EMAIL);

  return {
    ...uploaded,
    webViewLink: uploaded.webViewLink || `https://drive.google.com/file/d/${uploaded.id}/view`,
  };
}

export async function listDriveVaultFiles(
  accessToken: string
): Promise<{ tree: DriveFolderTree; filesByCategory: Record<VaultDocumentCategory, DriveFileRecord[]>; allFiles: DriveFileRecord[] }> {
  const tree = await ensureScaliaFolderTree(accessToken);
  const categories: VaultDocumentCategory[] = ['kyc', 'user_data', 'payment', 'additional'];

  const results = await Promise.all(
    categories.map(async (cat) => {
      const folderId = tree.folders[cat];
      const q = `'${folderId}' in parents and trashed=false and mimeType!='application/vnd.google-apps.folder'`;
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
          q
        )}&orderBy=modifiedTime desc&pageSize=100&fields=files(id,name,mimeType,size,webViewLink,createdTime,modifiedTime,parents,description)`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!res.ok) {
        return [] as DriveFileRecord[];
      }
      const data = await res.json();
      return (data.files || []) as DriveFileRecord[];
    })
  );

  const filesByCategory: Record<VaultDocumentCategory, DriveFileRecord[]> = {
    kyc: results[0],
    user_data: results[1],
    payment: results[2],
    additional: results[3],
  };

  return {
    tree,
    filesByCategory,
    allFiles: [...results[0], ...results[1], ...results[2], ...results[3]],
  };
}

export async function fetchDriveFileBlobUrl(
  accessToken: string,
  fileId: string
): Promise<{ blobUrl: string; textPreview?: string; mimeType: string }> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Could not fetch file content (${res.status})`);
  }
  const blob = await res.blob();
  const mimeType = blob.type || 'application/octet-stream';
  let textPreview: string | undefined;
  if (
    mimeType.startsWith('text/') ||
    mimeType.includes('json') ||
    mimeType.includes('csv')
  ) {
    textPreview = await blob.text();
  }
  return {
    blobUrl: URL.createObjectURL(blob),
    textPreview,
    mimeType,
  };
}

export async function deleteDriveFile(
  accessToken: string,
  fileId: string
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok && res.status !== 404) {
    const errText = await res.text();
    throw new Error(`Failed to delete Drive file (${res.status}): ${errText}`);
  }
}

// Structured report builders for seamless Google Drive archival
const csvCell = (val: unknown): string => {
  const str = String(val ?? '').replace(/"/g, '""');
  return `"${str}"`;
};

export function buildUsersCsvReport(users: PlatformUser[]): string {
  const headers = [
    'User ID',
    'Name',
    'Role',
    'Email',
    'Phone',
    'Location',
    'State',
    'KYC Status',
    'PAN',
    'GSTIN',
    'Aadhaar',
    'Company',
    'Bank Name',
    'Bank Account',
    'IFSC',
    'UPI ID',
    'Bank Verified',
    'Member Since',
  ];
  const rows = users.map((u) =>
    [
      u.id,
      u.name,
      u.role,
      u.email,
      u.phone,
      u.location || u.city || '',
      u.state || '',
      u.kycStatus,
      u.panNumber || '',
      u.gstNumber || '',
      u.aadhaarNumber || '',
      u.companyName || '',
      u.bankName || '',
      u.bankAccount || '',
      u.ifscCode || '',
      u.upiId || '',
      u.bankVerified ? 'Yes' : 'No',
      u.memberSince || '',
    ]
      .map(csvCell)
      .join(',')
  );
  return [headers.map(csvCell).join(','), ...rows].join('\n');
}

export function buildPaymentsCsvReport(
  transactions: PaymentTransaction[],
  payouts: PayoutRequest[]
): string {
  const headers = [
    'Record Type',
    'Reference ID',
    'Date',
    'Category / Method',
    'Amount (INR)',
    'Status',
    'UTR / Gateway Ref',
    'Description / Destination',
  ];
  const txRows = transactions.map((tx) =>
    [
      'Transaction',
      tx.id,
      tx.timestamp,
      `${tx.type} (${tx.gateway})`,
      (tx.amountPaise / 100).toFixed(2),
      tx.status,
      tx.utrNumber || tx.referenceId || '',
      `${tx.payerName} -> ${tx.payeeName}: ${tx.description}`,
    ]
      .map(csvCell)
      .join(',')
  );
  const payoutRows = payouts.map((p) =>
    [
      'Payout',
      p.id,
      p.requestedAt,
      p.payoutMethod,
      (p.amountPaise / 100).toFixed(2),
      p.status,
      p.utrReference || '',
      `${p.freelancerName} · ${p.destinationDetail}`,
    ]
      .map(csvCell)
      .join(',')
  );
  return [headers.map(csvCell).join(','), ...txRows, ...payoutRows].join('\n');
}

export function buildKycDossierText(user: PlatformUser): string {
  const docs = user.kycDocuments || [];
  const docLines = docs.map(
    (d, i) =>
      `${i + 1}. ${d.name} (${d.category.toUpperCase()})
   Status: ${d.status.toUpperCase()}
   Document Number: ${d.docNumber || 'N/A'}
   File Name: ${d.fileName || 'Not uploaded'}
   Uploaded At: ${d.uploadedAt || 'N/A'}
   Notes: ${d.notes || 'None'}`
  );

  return `SCALIA FREELANCING PLATFORM — OFFICIAL KYC & COMPLIANCE DOSSIER
====================================================================
Admin Vault Owner : ${ADMIN_DRIVE_EMAIL}
Generated On      : ${new Date().toLocaleString('en-IN')}

ACCOUNT HOLDER DETAILS
----------------------
User ID           : ${user.id}
Full Name         : ${user.name}
Role              : ${user.role.toUpperCase()}
Email             : ${user.email}
Phone             : ${user.phone || 'Not provided'}
Location          : ${user.location || user.city || 'India'}, ${user.state || ''}
KYC Status        : ${user.kycStatus.toUpperCase()}
Member Since      : ${user.memberSince || 'N/A'}

STATUTORY & TAX IDENTIFIERS
---------------------------
PAN Number        : ${user.panNumber || 'Not provided'}
Aadhaar Number    : ${user.aadhaarNumber || 'Not provided'}
GSTIN             : ${user.gstNumber || 'N/A'}
Company Name      : ${user.companyName || 'N/A'}
CIN Number        : ${user.cinNumber || 'N/A'}

BANKING & PAYOUT DETAILS
------------------------
Bank Verified     : ${user.bankVerified ? 'VERIFIED' : 'PENDING'}
Bank Name         : ${user.bankName || 'Not linked'}
Account Number    : ${user.bankAccount || 'Not linked'}
IFSC Code         : ${user.ifscCode || 'N/A'}
UPI ID            : ${user.upiId || 'Not linked'}
Verification UTR  : ${user.bankVerificationUtr || 'N/A'}

SUBMITTED KYC DOCUMENTS (${docs.length})
----------------------------------------
${docLines.length > 0 ? docLines.join('\n\n') : 'No KYC documents submitted yet.'}
`;
}
