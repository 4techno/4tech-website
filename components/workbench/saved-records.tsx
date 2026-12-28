'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { getFirebaseClient } from '@/lib/firebase';
import { deleteWorkbenchRecord, saveWorkbenchRecord, watchWorkbenchRecords } from '@/lib/workbench-store';
import type { WorkbenchKind, WorkbenchRecord } from '@/lib/workbench-contract';
import { errorMessage } from './workbench-utils';
import styles from './workbench.module.css';

export default function SavedRecords({ kind, payload, onLoad }: { kind: WorkbenchKind; payload: string; onLoad: (payload: string) => void }) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [records, setRecords] = useState<WorkbenchRecord[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [refresh, setRefresh] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    try {
      return onAuthStateChanged(getFirebaseClient().auth, next => {
        userRef.current = next; setUser(next); setChecking(false); setRecords([]); setMessage(''); setError(''); setConfirmDelete(null); setSelectedId(undefined); setTitle('');
      }, failure => { setChecking(false); setError(errorMessage(failure)); });
    } catch (failure) { setChecking(false); setError(errorMessage(failure)); }
  }, []);

  useEffect(() => {
    if (!user?.emailVerified) { setLoading(false); return; }
    setLoading(true); setError('');
    try {
      return watchWorkbenchRecords(user, kind, items => { setRecords(items); setLoading(false); }, failure => { setError(errorMessage(failure)); setLoading(false); setRecords([]); }, setLoading);
    } catch (failure) { setError(errorMessage(failure)); setLoading(false); }
  }, [user, kind, refresh]);

  async function save(asCopy = false) {
    if (!user) return;
    const uid = user.uid;
    setBusy(true); setError(''); setMessage('');
    try {
      const id = await saveWorkbenchRecord(user, kind, title, payload, asCopy ? undefined : selectedId);
      if (userRef.current?.uid === uid) { setSelectedId(id); setMessage('Saved to your account.'); }
    } catch (failure) { if (userRef.current?.uid === uid) setError(errorMessage(failure)); }
    finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!user) return;
    const uid = user.uid;
    setBusy(true); setError(''); setMessage('');
    try {
      await deleteWorkbenchRecord(user, id);
      if (userRef.current?.uid === uid) { setConfirmDelete(null); if (selectedId === id) setSelectedId(undefined); setMessage('Saved record deleted. Your local editor is unchanged.'); }
    } catch (failure) { if (userRef.current?.uid === uid) setError(errorMessage(failure)); }
    finally { setBusy(false); }
  }

  return <section className={styles.saved} aria-labelledby={`saved-${kind}`}>
    <div className={styles.panelHeading}><div><p className={styles.kicker}>ACCOUNT STORAGE</p><h2 id={`saved-${kind}`}>Your saved work</h2></div><span className={styles.badge}>{user?.emailVerified ? 'PRIVATE TO YOUR ACCOUNT' : 'LOCAL WORKSPACE'}</span></div>
    <p className={styles.help}>Saving to your account uploads this tool document. Opening or importing a file does not upload it. Download a copy before leaving this page.</p>
    {checking ? <p role="status">Checking account session...</p> : !user?.emailVerified ? <p className={styles.notice}>{user ? 'Verify your account email to use cloud storage.' : 'Sign in with a verified account to save and reopen work.'} <Link href="/account">Open Client Space</Link></p> : <>
      <div className={styles.saveForm}><label>Record title<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} placeholder="e.g. Motor bench, run 04"/></label><button className={styles.primary} disabled={busy || !title.trim() || !payload} onClick={() => save()}>{busy ? 'Working...' : selectedId ? 'Update saved record' : 'Save to account'}</button>{selectedId && <button className={styles.secondary} disabled={busy || !title.trim() || !payload} onClick={() => save(true)}>Save a copy</button>}</div>
      {selectedId && <p className={styles.help}>An existing record is open. Updating replaces that record; Save a copy creates a separate record.</p>}
      <button className={styles.textButton} disabled={busy || loading} onClick={() => { setError(''); setRefresh(value => value + 1); }}>Refresh saved records</button>
      {loading && <p role="status">Loading your saved records...</p>}
      {!loading && !error && records.length === 0 && <p className={styles.empty}>No saved records yet.</p>}
      <ul className={styles.recordList}>{records.map(record => <li key={record.id}><div><strong>{record.title}</strong><span>Updated {new Date(record.updatedAt).toLocaleString()}</span></div><div className={styles.actions}><button className={styles.secondary} disabled={busy} onClick={() => { onLoad(record.payload); setSelectedId(record.id); setTitle(record.title); setError(''); setMessage(`Opened ${record.title}.`); }}>Open</button>{confirmDelete === record.id ? <><button className={styles.danger} disabled={busy} onClick={() => remove(record.id)}>Confirm delete</button><button className={styles.secondary} onClick={() => setConfirmDelete(null)}>Cancel</button></> : <button className={styles.secondary} disabled={busy} onClick={() => setConfirmDelete(record.id)}>Delete</button>}</div></li>)}</ul>
    </>}
    {error && <p className={styles.error} role="alert">{error}</p>}{message && <p className={styles.success} role="status">{message}</p>}
  </section>;
}
