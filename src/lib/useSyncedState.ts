import { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';

// Legacy dummy seed IDs to purge automatically from synced Supabase tables so no dummy records persist
const LEGACY_DUMMY_IDS = new Set<string>([
  // Dummy users
  'u-fl-1', 'cl-1', 'u-fl-2', 'u-cl-2', 'u-fl-3', 'u-cl-3',
  // Dummy freelancers
  'fl-1', 'fl-2', 'fl-3', 'fl-4', 'fl-5', 'fl-6', 'fl-7', 'fl-8',
  // Dummy projects
  'proj-1', 'proj-2', 'proj-3', 'proj-4', 'proj-5', 'proj-6',
  'proj-7', 'proj-8', 'proj-9', 'proj-10', 'proj-11', 'proj-12', 'proj-active-1',
  // Dummy proposals
  'prop-1', 'prop-2', 'prop-3', 'prop-4', 'prop-5', 'prop-6', 'prop-7', 'prop-8', 'prop-9', 'prop-10',
  // Dummy contracts
  'cnt-1', 'cnt-101', 'cnt-102', 'cnt-103', 'cnt-104', 'cnt-105',
  // Dummy transactions
  'tx-1001', 'tx-1002', 'tx-1003', 'tx-1004', 'tx-1004b', 'tx-1005',
  // Dummy payouts & disputes
  'pout-1', 'pout-2', 'pout-3', 'disp-1', 'disp-2',
  // Dummy reviews
  'rev-1', 'rev-2', 'rev-3', 'rev-4', 'rev-5', 'rev-6', 'rev-7', 'rev-8', 'rev-9',
  // Dummy conversations & messages
  'conv-1', 'conv-2', 'conv-3', 'conv-4', 'conv-5',
  'msg-1', 'msg-2', 'msg-3',
  'msg-101', 'msg-102', 'msg-103', 'msg-104', 'msg-105', 'msg-106',
  'msg-201', 'msg-202', 'msg-203', 'msg-204', 'msg-205',
  'msg-301', 'msg-302', 'msg-303', 'msg-401', 'msg-402',
  // Dummy notifications & audit logs
  'notif-1', 'notif-2', 'notif-3',
  'aud-1', 'aud-2', 'aud-3', 'aud-4'
]);

// Known fake/test registration emails created during earlier testing that must be purged for a clean fresh panel
const FAKE_TEST_EMAILS = new Set<string>([
  'kyctest1@gmail.com',
  'testuser1@gmail.com',
  'kycdemo1@gmail.com',
  'shoptest1@gmail.com',
  'firmtest1@gmail.com',
  'atharva123@gmail.com',
  'atharvaahire001@gmail.com',
  'atharva12222@gmail.com'
]);

const FAKE_TEST_NAMES = new Set<string>([
  'kyc test',
  'test user',
  'kyc demo',
  'shop test',
  'firm test'
]);

const LEGACY_TEST_PANS = new Set<string>([
  'ABCPS1234F',
  'AABCS9912C',
  'XYZPK5678L'
]);

const isLegacyDummyId = (id?: string) => !!id && LEGACY_DUMMY_IDS.has(id);

// Detects legacy fake/test registrations stored in Supabase without blocking fresh legitimate signups
const isFakeOrTestRow = (table: string, row: any): boolean => {
  if (!row || typeof row !== 'object') return false;
  if (isLegacyDummyId(row.id)) return true;

  if (table === 'app_users' || table === 'freelancers') {
    if (row.id === 'admin-1') return false;
    const email = String(row.email || '').trim().toLowerCase();
    const name = String(row.name || '').trim().toLowerCase();
    const pan = String(row.panNumber || '').trim().toUpperCase();
    const company = String(row.companyName || '').trim().toLowerCase();

    if (email && FAKE_TEST_EMAILS.has(email)) return true;
    if (name && FAKE_TEST_NAMES.has(name)) return true;
    if (pan && LEGACY_TEST_PANS.has(pan)) return true;
    if (company === 'nexus retail technologies pvt ltd') return true;
  }

  return false;
};

// Upgrades stale KaamSetu admin-1 record in Supabase cleanly to SCALIA Super Admin
const normalizeAdminRow = <T extends { id: string }>(table: string, row: T, initial: T[]): { row: T; changed: boolean } => {
  if (table !== 'app_users' || row.id !== 'admin-1') return { row, changed: false };
  const anyRow: any = row;
  const initAdmin: any = initial.find(i => i.id === 'admin-1');
  if (!initAdmin) return { row, changed: false };

  const needsBrandFix =
    String(anyRow.email || '').toLowerCase().includes('kaamsetu') ||
    String(anyRow.name || '').toLowerCase().includes('kaamsetu') ||
    !anyRow.adminTier ||
    !anyRow.adminDepartment;

  if (!needsBrandFix) return { row, changed: false };

  const upgraded: any = {
    ...anyRow,
    name: initAdmin.name,
    email: initAdmin.email,
    title: initAdmin.title,
    bio: initAdmin.bio,
    adminTier: initAdmin.adminTier,
    adminDepartment: initAdmin.adminDepartment,
    adminPermissions: initAdmin.adminPermissions
  };
  return { row: upgraded as T, changed: true };
};

/**
 * A list kept in React state and synced with a Supabase table (id + data jsonb).
 * - Automatically strips and deletes legacy dummy & test rows so the panel starts fresh and clean.
 * - Loads the table on start (and seeds it with `initial` if it is empty).
 * - Syncs inserts, updates, AND deletions back to Supabase so deleted IDs never return.
 * - Listens to realtime changes and re-reads the table when the tab is focused again.
 */
export function useSyncedState<T extends { id: string }>(table: string, initial: T[]) {
  const [state, setState] = useState<T[]>(initial);
  const stateRef = useRef<T[]>(initial);
  stateRef.current = state;

  const loaded = useRef(false);
  const saved = useRef<Map<string, string>>(new Map());
  const lastRefetch = useRef(0);

  const hasPendingLocalChanges = () => {
    const currentIds = new Set(stateRef.current.map(r => r.id));
    if (currentIds.size !== saved.current.size) return true;
    return stateRef.current.some(r => saved.current.get(r.id) !== JSON.stringify(r));
  };

  const filterAndPurgeRows = (rows: T[]): T[] => {
    const purgeIds = rows.filter(r => isFakeOrTestRow(table, r)).map(r => r.id);
    if (purgeIds.length > 0) {
      supabase.from(table).delete().in('id', purgeIds).then(({ error }) => {
        if (error) console.error(`[${table}] cleanup error`, error);
      });
    }

    const cleaned: T[] = [];
    for (const r of rows) {
      if (isFakeOrTestRow(table, r)) continue;
      const { row: normalized, changed } = normalizeAdminRow(table, r, initial);
      if (changed) {
        supabase
          .from(table)
          .update({ data: normalized, updated_at: new Date().toISOString() })
          .eq('id', normalized.id)
          .then(({ error }) => {
            if (error) console.error(`[${table}] normalize error`, error);
          });
      }
      cleaned.push(normalized);
    }
    return cleaned;
  };

  // Read the whole table and replace local state (only when nothing is waiting to be saved)
  const refetch = async () => {
    if (!loaded.current) return;
    if (hasPendingLocalChanges()) return;
    const { data, error } = await supabase.from(table).select('data');
    if (error || !data) return;
    if (hasPendingLocalChanges()) return;
    const rows = filterAndPurgeRows(data.map((r: any) => r.data as T));
    saved.current = new Map(rows.map(r => [r.id, JSON.stringify(r)] as [string, string]));
    setState(rows);
  };

  // 1. Load from Supabase (seed the table with `initial` if it is empty)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.from(table).select('data');
      if (error) { console.error(`[${table}] load error`, error); loaded.current = true; return; }
      if (cancelled) return;
      if (!data || data.length === 0) {
        if (initial.length > 0) {
          initial.forEach(r => saved.current.set(r.id, JSON.stringify(r)));
          const { error: e2 } = await supabase.from(table).upsert(initial.map(r => ({ id: r.id, data: r })));
          if (e2) console.error(`[${table}] seed error`, e2);
        }
      } else {
        let rows = filterAndPurgeRows(data.map((r: any) => r.data as T));
        // Ensure essential initial records (such as admin-1) remain present if absent
        const missingInitial = initial.filter(initRow => !rows.some(r => r.id === initRow.id));
        if (missingInitial.length > 0) {
          rows = [...rows, ...missingInitial];
          supabase.from(table).upsert(missingInitial.map(r => ({ id: r.id, data: r }))).then(({ error: e3 }) => {
            if (e3) console.error(`[${table}] ensure initial error`, e3);
          });
        }
        saved.current = new Map(rows.map(r => [r.id, JSON.stringify(r)] as [string, string]));
        setState(rows);
      }
      loaded.current = true;
    })();
    return () => { cancelled = true; };
  }, []);

  // 2. Save local changes (inserts, updates, and deletions)
  useEffect(() => {
    if (!loaded.current) return;

    // Detect deletions (rows previously saved that are no longer in local state)
    const currentIds = new Set(state.map(r => r.id));
    const removedIds: string[] = [];
    for (const savedId of saved.current.keys()) {
      if (!currentIds.has(savedId)) {
        removedIds.push(savedId);
      }
    }
    if (removedIds.length > 0) {
      removedIds.forEach(id => saved.current.delete(id));
      supabase.from(table).delete().in('id', removedIds).then(({ error }) => {
        if (error) console.error(`[${table}] delete error`, error);
      });
    }

    const changed = state.filter(r => !isFakeOrTestRow(table, r) && saved.current.get(r.id) !== JSON.stringify(r));
    if (changed.length === 0) return;

    const newRows = changed.filter(r => !saved.current.has(r.id));
    const knownRows = changed.filter(r => saved.current.has(r.id));
    changed.forEach(r => saved.current.set(r.id, JSON.stringify(r)));

    if (newRows.length > 0) {
      supabase.from(table).upsert(newRows.map(r => ({ id: r.id, data: r }))).then(({ error }) => {
        if (error) console.error(`[${table}] save error`, error);
      });
    }
    knownRows.forEach(r => {
      supabase.from(table).update({ data: r, updated_at: new Date().toISOString() }).eq('id', r.id).then(({ error }) => {
        if (error) console.error(`[${table}] update error`, error);
      });
    });
  }, [state]);

  // 3. Realtime: changes from other tabs and users
  useEffect(() => {
    const channel = supabase
      .channel(`rt-${table}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, (payload: any) => {
        if (payload.eventType === 'DELETE') {
          const id = payload.old?.id;
          if (!id) { refetch(); return; }
          saved.current.delete(id);
          setState(prev => prev.filter(r => r.id !== id));
          return;
        }
        const row = payload.new?.data as T;
        if (!row || isFakeOrTestRow(table, row)) return;
        const { row: normalized } = normalizeAdminRow(table, row, initial);
        const str = JSON.stringify(normalized);
        if (saved.current.get(normalized.id) === str) return;
        saved.current.set(normalized.id, str);
        setState(prev => prev.some(r => r.id === normalized.id)
          ? prev.map(r => (r.id === normalized.id ? normalized : r))
          : [normalized, ...prev]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // 4. Re-read the table when the tab becomes active again
  useEffect(() => {
    const onActive = () => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (now - lastRefetch.current < 10000) return;
      lastRefetch.current = now;
      refetch();
    };
    window.addEventListener('focus', onActive);
    document.addEventListener('visibilitychange', onActive);
    return () => {
      window.removeEventListener('focus', onActive);
      document.removeEventListener('visibilitychange', onActive);
    };
  }, []);

  return [state, setState] as const;
}