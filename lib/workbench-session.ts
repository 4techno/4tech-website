import { isWorkbenchKind, validateWorkbenchInput, type WorkbenchKind } from './workbench-contract';

export const WORKBENCH_SESSION_EVENT = '4tech:workbench-session';
export type WorkbenchSession = { kind: WorkbenchKind; payload: string; source: 'import' | 'editor' | 'example' | 'account'; updatedAt: number };
type TabStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const key = (kind: WorkbenchKind) => `4tech:workbench-tab:v1:${kind}`;
export function parseWorkbenchSession(value: unknown, kind: WorkbenchKind): WorkbenchSession {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid workspace draft.');
  const record = value as WorkbenchSession;
  if (Object.keys(record).sort().join(',') !== 'kind,payload,source,updatedAt' || !isWorkbenchKind(record.kind) || record.kind !== kind || !['import', 'editor', 'example', 'account'].includes(record.source) || !Number.isFinite(record.updatedAt) || record.updatedAt < 0) throw new Error('Invalid workspace draft.');
  validateWorkbenchInput(kind, 'Tab workspace', record.payload);
  return record;
}
export function readWorkbenchSession(kind: WorkbenchKind, storage?: TabStorage): WorkbenchSession | null {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
    const raw = target?.getItem(key(kind));
    return raw ? parseWorkbenchSession(JSON.parse(raw), kind) : null;
  } catch { return null; }
}
export function saveWorkbenchSession(kind: WorkbenchKind, payload: string, source: WorkbenchSession['source'] = 'editor', storage?: TabStorage): boolean {
  const record = parseWorkbenchSession({ kind, payload, source, updatedAt: Date.now() }, kind);
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
    if (!target) return false;
    target.setItem(key(kind), JSON.stringify(record));
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(WORKBENCH_SESSION_EVENT, { detail: { kind } }));
    return true;
  } catch { return false; }
}
export function clearWorkbenchSession(kind: WorkbenchKind): void {
  try { window.sessionStorage.removeItem(key(kind)); window.dispatchEvent(new CustomEvent(WORKBENCH_SESSION_EVENT, { detail: { kind } })); } catch { /* Storage may be unavailable; editors remain usable. */ }
}
