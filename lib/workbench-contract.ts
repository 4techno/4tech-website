/** Bounded data contracts shared by the local tools and authenticated cloud saves. */
export type WorkbenchKind = "observe" | "devtools" | "deploy";
export type MeasurementRow = { time: number; value: number };
export type SystemDefinition = {
  name: string;
  nodes: { id: string; label: string; type: string }[];
  edges: { from: string; to: string; protocol: string }[];
};
export const RELEASE_CHECK_IDS = ["scope", "validation", "security", "handover"] as const;
export type ReleaseDefinition = {
  project: string; version: string; target: string; notes: string;
  checks: { id: typeof RELEASE_CHECK_IDS[number]; label: string; done: boolean }[];
};
export type WorkbenchRecord = {
  id: string; kind: WorkbenchKind; title: string; payload: string; schemaVersion: 1;
  createdAt: number; updatedAt: number;
};
export const WORKBENCH_PAYLOAD_LIMIT = 48000;
const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const RECORD_ID = /^[A-Za-z0-9_-]{1,128}$/;
function text(value: unknown, label: string, max: number, min = 1): string {
  if (typeof value !== "string" || value.trim().length < min || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) throw new Error(`${label} must contain ${min} to ${max} characters.`);
  return value.trim();
}
function object(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be a JSON object.`);
  return value as Record<string, unknown>;
}
function keys(value: Record<string, unknown>, allowed: string[], label: string) {
  if (Object.keys(value).length !== allowed.length || Object.keys(value).some(key => !allowed.includes(key))) throw new Error(`${label} must contain only: ${allowed.join(", ")}.`);
}
function json(input: string): unknown {
  if (typeof input !== "string" || input.length < 2 || input.length > WORKBENCH_PAYLOAD_LIMIT) throw new Error("Use a JSON document of at most 48,000 characters.");
  try { return JSON.parse(input); } catch { throw new Error("The document is not valid JSON. Check commas, quotes and brackets."); }
}
export function isWorkbenchKind(value: unknown): value is WorkbenchKind { return value === "observe" || value === "devtools" || value === "deploy"; }
export function assertWorkbenchIdentity(currentUid: string | undefined, requestedUid: string, verified: boolean): void {
  if (!currentUid || !requestedUid || currentUid !== requestedUid || !verified) throw new Error("Sign in with your verified account to use cloud storage.");
}
export function validateWorkbenchId(value: string): string {
  if (!RECORD_ID.test(value)) throw new Error("This saved record has an invalid identifier.");
  return value;
}
export function parseMeasurementCsv(input: string): MeasurementRow[] {
  if (typeof input !== "string" || input.length > WORKBENCH_PAYLOAD_LIMIT) throw new Error("Use a CSV file of at most 48,000 characters.");
  const lines = input.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  if (!/^\s*time\s*,\s*value\s*$/i.test(lines[0] ?? "")) throw new Error("CSV must start with the header time,value. Time is numeric seconds.");
  if (lines.length < 3 || lines.length > 2001) throw new Error("Include between 2 and 2,000 measurement rows.");
  let previous = -Infinity;
  return lines.slice(1).map((line, index) => {
    const cells = line.split(",").map(cell => cell.trim());
    if (cells.length !== 2 || !cells.every(cell => NUMBER.test(cell))) throw new Error(`CSV row ${index + 2} must contain two numeric values.`);
    const time = Number(cells[0]), value = Number(cells[1]);
    if (!Number.isFinite(time) || !Number.isFinite(value) || time < 0 || time > 1e12 || Math.abs(value) > 1e12) throw new Error(`CSV row ${index + 2} is outside the supported numeric range.`);
    if (time <= previous) throw new Error(`CSV row ${index + 2}: time must increase strictly with each measurement.`);
    previous = time;
    return { time, value };
  });
}
export function summarizeMeasurements(rows: MeasurementRow[]) {
  if (!Array.isArray(rows) || rows.length < 2 || rows.length > 2000) throw new Error("Select between 2 and 2,000 measurements.");
  let min = Infinity, max = -Infinity, sum = 0, squares = 0, previous = -Infinity;
  for (const row of rows) {
    if (!row || !Number.isFinite(row.time) || !Number.isFinite(row.value) || row.time < 0 || row.time > 1e12 || Math.abs(row.value) > 1e12 || row.time <= previous) throw new Error("Measurements must be finite, bounded and ordered by increasing time.");
    previous = row.time; min = Math.min(min, row.value); max = Math.max(max, row.value); sum += row.value; squares += row.value * row.value;
  }
  return { count: rows.length, min, max, mean: sum / rows.length, rms: Math.sqrt(squares / rows.length), span: rows[rows.length - 1].time - rows[0].time, peakToPeak: max - min };
}
export function validateSystemDefinition(input: string): SystemDefinition {
  const data = object(json(input), "System"); keys(data, ["name", "nodes", "edges"], "System");
  const name = text(data.name, "System name", 120);
  if (!Array.isArray(data.nodes) || data.nodes.length < 1 || data.nodes.length > 32 || !Array.isArray(data.edges) || data.edges.length > 64) throw new Error("Use 1 to 32 nodes and at most 64 connections.");
  const nodes = data.nodes.map(raw => {
    const node = object(raw, "Node"); keys(node, ["id", "label", "type"], "Node");
    const id = text(node.id, "Node ID", 40);
    if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(id)) throw new Error("Node IDs must begin with a letter and contain letters, numbers, underscores or hyphens.");
    return { id, label: text(node.label, "Node label", 120), type: text(node.type, "Node type", 40) };
  });
  const ids = new Set(nodes.map(node => node.id));
  if (ids.size !== nodes.length) throw new Error("Every node must have a unique ID.");
  const pairs = new Set<string>();
  const edges = data.edges.map(raw => {
    const edge = object(raw, "Connection"); keys(edge, ["from", "to", "protocol"], "Connection");
    const from = text(edge.from, "Connection source", 40), to = text(edge.to, "Connection destination", 40);
    if (!ids.has(from) || !ids.has(to)) throw new Error("Every connection must refer to existing node IDs.");
    if (from === to) throw new Error("A connection cannot point back to the same node.");
    const pair = `${from}:${to}`;
    if (pairs.has(pair)) throw new Error("Duplicate connections are not supported.");
    pairs.add(pair);
    return { from, to, protocol: text(edge.protocol, "Connection protocol", 80) };
  });
  const indegree = new Map(nodes.map(node => [node.id, 0]));
  for (const edge of edges) indegree.set(edge.to, indegree.get(edge.to)! + 1);
  const queue = nodes.filter(node => indegree.get(node.id) === 0).map(node => node.id);
  let visited = 0;
  while (queue.length) {
    const id = queue.shift()!; visited++;
    for (const edge of edges.filter(item => item.from === id)) {
      const degree = indegree.get(edge.to)! - 1; indegree.set(edge.to, degree); if (degree === 0) queue.push(edge.to);
    }
  }
  if (visited !== nodes.length) throw new Error("This data-flow diagram contains a cycle. Use an acyclic definition; closed-loop control needs a separate timing model.");
  return { name, nodes, edges };
}
export function validateReleaseDefinition(input: string): ReleaseDefinition {
  const data = object(json(input), "Release"); keys(data, ["project", "version", "target", "checks", "notes"], "Release");
  const project = text(data.project, "Project", 120), version = text(data.version, "Version", 40), target = text(data.target, "Target", 120), notes = text(data.notes, "Notes", 4000, 0);
  if (!Array.isArray(data.checks) || data.checks.length !== RELEASE_CHECK_IDS.length) throw new Error("A release must include scope, validation, security and handover checks.");
  const checks = data.checks.map(raw => {
    const check = object(raw, "Release check"); keys(check, ["id", "label", "done"], "Release check");
    if (!RELEASE_CHECK_IDS.includes(check.id as typeof RELEASE_CHECK_IDS[number]) || typeof check.done !== "boolean") throw new Error("Release checks require a recognized ID and a boolean completion value.");
    return { id: check.id as typeof RELEASE_CHECK_IDS[number], label: text(check.label, "Check label", 120), done: check.done };
  });
  if (new Set(checks.map(check => check.id)).size !== RELEASE_CHECK_IDS.length) throw new Error("Each required release check must appear exactly once.");
  // Canonical order keeps each gate aligned with its explanatory UI copy even
  // when a valid imported document supplies the checks in a different order.
  return { project, version, target, notes, checks: RELEASE_CHECK_IDS.map(id => checks.find(check => check.id === id)!) };
}
export function releaseReadiness(release: ReleaseDefinition) {
  const validated = validateReleaseDefinition(JSON.stringify(release));
  const pending = validated.checks.filter(check => !check.done).map(check => check.label);
  return { ready: pending.length === 0, completed: validated.checks.length - pending.length, total: validated.checks.length, pending };
}
export function validateWorkbenchInput(kind: unknown, title: unknown, payload: unknown) {
  if (!isWorkbenchKind(kind)) throw new Error("Select a supported workspace.");
  const cleanTitle = text(title, "Record title", 120);
  if (typeof payload !== "string") throw new Error("Record data must be a JSON string.");
  if (kind === "observe") { const data = object(json(payload), "Measurement record"); keys(data, ["csv"], "Measurement record"); if (typeof data.csv !== "string") throw new Error("Measurement record must contain CSV text."); parseMeasurementCsv(data.csv); }
  else if (kind === "devtools") validateSystemDefinition(payload);
  else validateReleaseDefinition(payload);
  return { kind, title: cleanTitle, payload, schemaVersion: 1 as const };
}
export function parseWorkbenchRecord(id: string, input: unknown): WorkbenchRecord {
  validateWorkbenchId(id);
  const data = object(input, "Saved record"); keys(data, ["kind", "title", "payload", "schemaVersion", "createdAt", "updatedAt"], "Saved record");
  if (data.schemaVersion !== 1) throw new Error("This saved record uses an unsupported schema version.");
  const validated = validateWorkbenchInput(data.kind, data.title, data.payload);
  const times = [data.createdAt, data.updatedAt];
  if (!times.every(time => typeof time === "number" && Number.isFinite(time) && time >= 0 && time <= 8.64e15) || (data.updatedAt as number) < (data.createdAt as number)) throw new Error("This saved record has invalid timestamps.");
  return { id, ...validated, createdAt: data.createdAt as number, updatedAt: data.updatedAt as number };
}
