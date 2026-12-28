"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { collection, doc, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, Timestamp } from "firebase/firestore";
import { getFirebaseClient } from "./firebase";
import { assertWorkbenchIdentity, isWorkbenchKind, parseWorkbenchRecord, validateWorkbenchId, validateWorkbenchInput, type WorkbenchKind, type WorkbenchRecord } from "./workbench-contract";

function clientFor(user: User) {
  const client = getFirebaseClient();
  assertWorkbenchIdentity(client.auth.currentUser?.uid, user.uid, user.emailVerified && client.auth.currentUser?.emailVerified === true);
  return client;
}
export function workbenchError(error: unknown): Error {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  if (code.includes("permission-denied")) return new Error("Cloud access was denied. Verify your email and ask 4TECH to activate the workspace security rules.");
  if (code.includes("unauthenticated")) return new Error("Your session has expired. Sign in again to use cloud storage.");
  if (/unavailable|network|deadline-exceeded/.test(code)) return new Error("Cloud storage is unreachable. Your editor is still available locally; reconnect before saving.");
  if (code.includes("resource-exhausted")) return new Error("Cloud storage has reached its quota. Export your work and try again later.");
  return error instanceof Error ? error : new Error("The cloud operation could not be completed.");
}
function confirmed<T>(promise: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("The server has not confirmed this change. It may still complete; refresh the saved list before retrying. Export your editor to keep a local copy.")), 20000);
    promise.then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(workbenchError(error)); });
  });
}
function timestamp(value: unknown): number {
  if (!(value instanceof Timestamp)) throw new Error("A saved record has no confirmed server timestamp.");
  return value.toMillis();
}

/** Reports server-confirmed records only. The latest 100 across all workspaces are fetched. */
export function watchWorkbenchRecords(user: User, kind: WorkbenchKind, onData: (records: WorkbenchRecord[]) => void, onError: (error: Error) => void, onPending?: (pending: boolean) => void): () => void {
  let active = true, stopSnapshot = () => {}, stopAuth = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clearTimer = () => { if (timer) clearTimeout(timer); timer = undefined; };
  const dispose = () => { active = false; clearTimer(); stopSnapshot(); stopAuth(); };
  const fail = (error: unknown) => { if (!active) return; onData([]); onError(workbenchError(error)); dispose(); };
  try {
    if (!isWorkbenchKind(kind)) throw new Error("Select a supported workspace.");
    const { db, auth } = clientFor(user);
    const records = query(collection(db, "users", user.uid, "workbench"), orderBy("updatedAt", "desc"), limit(100));
    timer = setTimeout(() => fail(new Error("The cloud list could not be confirmed. Reconnect and reopen cloud storage; cached records are not being displayed.")), 15000);
    stopSnapshot = onSnapshot(records, { includeMetadataChanges: true }, snapshot => {
      if (!active) return;
      try {
        clientFor(user);
        if (snapshot.metadata.fromCache) {
          onData([]);
          onPending?.(true);
          if (!timer) timer = setTimeout(() => fail(new Error("The cloud connection was lost. Reconnect and reopen cloud storage.")), 15000);
          return;
        }
        if (snapshot.metadata.hasPendingWrites) return;
        const parsed = snapshot.docs.map(item => {
          const data = item.data();
          return parseWorkbenchRecord(item.id, { ...data, createdAt: timestamp(data.createdAt), updatedAt: timestamp(data.updatedAt) });
        });
        clearTimer(); onData(parsed.filter(item => item.kind === kind)); onPending?.(false);
      } catch (error) { fail(error); }
    }, fail);
    stopAuth = onAuthStateChanged(auth, current => {
      if (!active) return;
      if (!current || current.uid !== user.uid || !current.emailVerified) fail(new Error("Your account changed. Cloud records have been cleared; sign in again."));
    });
  } catch (error) { queueMicrotask(() => fail(error)); }
  return dispose;
}

export async function saveWorkbenchRecord(user: User, kind: WorkbenchKind, title: string, payload: string, id?: string): Promise<string> {
  const values = validateWorkbenchInput(kind, title, payload), { db } = clientFor(user);
  const reference = id ? doc(db, "users", user.uid, "workbench", validateWorkbenchId(id)) : doc(collection(db, "users", user.uid, "workbench"));
  await confirmed(runTransaction(db, async transaction => {
    clientFor(user);
    const existing = await transaction.get(reference);
    if (id && !existing.exists()) throw new Error("This record no longer exists. Save a new record instead.");
    if (existing.exists() && existing.data().kind !== kind) throw new Error("A saved record cannot change workspaces.");
    if (existing.exists()) transaction.update(reference, { ...values, updatedAt: serverTimestamp() });
    else transaction.set(reference, { ...values, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }));
  clientFor(user);
  return reference.id;
}

export async function deleteWorkbenchRecord(user: User, id: string): Promise<void> {
  const { db } = clientFor(user), reference = doc(db, "users", user.uid, "workbench", validateWorkbenchId(id));
  await confirmed(runTransaction(db, async transaction => {
    clientFor(user);
    const existing = await transaction.get(reference);
    if (!existing.exists()) throw new Error("This record is already absent from cloud storage.");
    transaction.delete(reference);
  }));
  clientFor(user);
}
