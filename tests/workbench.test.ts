import test from "node:test";
import assert from "node:assert/strict";
import { prepareWorkbenchImport } from "../lib/workbench-import";
import { parseWorkbenchSession, readWorkbenchSession, saveWorkbenchSession } from "../lib/workbench-session";
import { assertWorkbenchIdentity, parseMeasurementCsv, summarizeMeasurements, validateSystemDefinition, validateReleaseDefinition, releaseReadiness, validateWorkbenchInput, parseWorkbenchRecord, validateWorkbenchId, type ReleaseDefinition } from "../lib/workbench-contract";

const csv = "time,value\n0,-3\n0.5,0\n1,3";
const system = { name: "Sensor acquisition", nodes: [{ id: "sensor", label: "Pressure sensor", type: "sensor" }, { id: "mcu", label: "Controller", type: "processor" }], edges: [{ from: "sensor", to: "mcu", protocol: "SPI" }] };
const release: ReleaseDefinition = { project: "Sensor logger", version: "1.0.0", target: "Bench test", notes: "", checks: [{ id: "scope", label: "Scope reviewed", done: true }, { id: "validation", label: "Test evidence reviewed", done: false }, { id: "security", label: "Security review", done: true }, { id: "handover", label: "Handover notes", done: false }] };

test("home imports accept measurement and system data, and round-trip a release handover", () => {
  assert.deepEqual(JSON.parse(prepareWorkbenchImport('observe', csv)), { csv });
  assert.deepEqual(JSON.parse(prepareWorkbenchImport('devtools', JSON.stringify(system))), system);
  const manifest = { schemaVersion: 1, exportedAt: '2026-10-12T00:00:00Z', status: 'incomplete', deploymentPerformed: false, ...release };
  assert.deepEqual(JSON.parse(prepareWorkbenchImport('deploy', JSON.stringify(manifest))), release);
  for (const patch of [{ schemaVersion: 2 }, { deploymentPerformed: true }, { secret: 'not accepted' }, { checks: [] }]) assert.throws(() => prepareWorkbenchImport('deploy', JSON.stringify({ ...manifest, ...patch })));
  assert.throws(() => prepareWorkbenchImport('devtools', csv));
  assert.throws(() => prepareWorkbenchImport('observe', 'time,value\n0,1\n0,2'));
  assert.throws(() => prepareWorkbenchImport('observe', 'x'.repeat(48001)));
});

test("tab handoff preserves validated data and provenance, and rejects corrupted or cross-tool records", () => {
  const data = new Map<string, string>();
  const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); }, removeItem: (key: string) => { data.delete(key); } };
  const payload = prepareWorkbenchImport('observe', csv);
  assert.equal(saveWorkbenchSession('observe', payload, 'import', storage), true);
  const record = readWorkbenchSession('observe', storage)!;
  assert.equal(record.source, 'import'); assert.equal(record.payload, payload);
  assert.equal(readWorkbenchSession('devtools', storage), null);
  assert.throws(() => parseWorkbenchSession(record, 'devtools'));
  for (const patch of [{ source: 'verified' }, { updatedAt: -1 }, { updatedAt: Infinity }, { payload: '{}' }, { owner: true }]) assert.throws(() => parseWorkbenchSession({ ...record, ...patch }, 'observe'));
  storage.setItem('4tech:workbench-tab:v1:observe', '{bad');
  assert.equal(readWorkbenchSession('observe', storage), null);
  const denied = { getItem: () => { throw new Error('Storage denied'); }, setItem: () => { throw new Error('Storage denied'); }, removeItem: () => {} };
  assert.equal(readWorkbenchSession('observe', denied), null);
  assert.equal(saveWorkbenchSession('observe', payload, 'editor', denied), false);
});

test("CSV measurements retain signed values, numeric time and engineering statistics", () => {
  const rows = parseMeasurementCsv("\uFEFF" + csv.replaceAll("\n", "\r\n"));
  assert.deepEqual(rows, [{ time: 0, value: -3 }, { time: 0.5, value: 0 }, { time: 1, value: 3 }]);
  assert.deepEqual(summarizeMeasurements(rows), { count: 3, min: -3, max: 3, mean: 0, rms: Math.sqrt(6), span: 1, peakToPeak: 6 });
  assert.equal(parseMeasurementCsv("time,value\n0,1e-3\n1,2e-3")[1].value, 0.002);
});
test("CSV rejects non-finite, ambiguous, duplicate-time, oversize and executable spreadsheet cells", () => {
  for (const invalid of ["x,y\n0,1\n1,2", "time,value\n0,1", "time,value\n0,1\n0,2", "time,value\n1,2\n0,3", "time,value\n0,NaN\n1,2", "time,value\n0,Infinity\n1,2", "time,value\n0,1e309\n1,2", "time,value\n0,=SUM(A1)\n1,2", "time,value\n0,0xFF\n1,2", "time,value\n0,\n1,2", "time,value\n-1,2\n0,3", "time,value\n0,1,2\n1,2", "time,value\n0,1\n\n1,2", "time,value\n0,1\n1,1000000000001"]) assert.throws(() => parseMeasurementCsv(invalid), invalid);
  assert.throws(() => parseMeasurementCsv("x".repeat(48001)));
  assert.throws(() => parseMeasurementCsv("time,value\n" + Array.from({ length: 2001 }, (_, i) => `${i},1`).join("\n")));
  assert.throws(() => summarizeMeasurements([{ time: 0, value: 1 }, { time: 1, value: NaN }]));
});
test("system validator preserves acyclic signal flow and rejects ambiguous topology", () => {
  assert.deepEqual(validateSystemDefinition(JSON.stringify(system)), system);
  const invalids = [
    { ...system, nodes: [] }, { ...system, owner: true },
    { ...system, nodes: [system.nodes[0], system.nodes[0]] },
    { ...system, edges: [{ from: "sensor", to: "absent", protocol: "SPI" }] },
    { ...system, edges: [{ from: "sensor", to: "sensor", protocol: "SPI" }] },
    { ...system, edges: [system.edges[0], system.edges[0]] },
    { ...system, edges: [...system.edges, { from: "mcu", to: "sensor", protocol: "Feedback" }] },
    { ...system, nodes: [{ ...system.nodes[0], id: "../../secret" }] },
    { ...system, nodes: Array.from({ length: 33 }, (_, i) => ({ id: `n${i}`, type: "sensor", label: "Sensor" })) },
  ];
  for (const invalid of invalids) assert.throws(() => validateSystemDefinition(JSON.stringify(invalid)));
  assert.throws(() => validateSystemDefinition("{broken"));
});
test("release readiness never accepts missing gates or string-valued checkbox states", () => {
  assert.deepEqual(validateReleaseDefinition(JSON.stringify(release)), release);
  assert.deepEqual(releaseReadiness(release), { ready: false, completed: 2, total: 4, pending: ["Test evidence reviewed", "Handover notes"] });
  assert.equal(releaseReadiness({ ...release, checks: release.checks.map(check => ({ ...check, done: true })) }).ready, true);
  for (const patch of [{ checks: [] }, { checks: release.checks.slice(1) }, { checks: [release.checks[0], release.checks[0], ...release.checks.slice(2)] }, { checks: release.checks.map(check => ({ ...check, done: "true" })) }, { notes: "x".repeat(4001) }, { version: "" }, { authorized: true }]) assert.throws(() => validateReleaseDefinition(JSON.stringify({ ...release, ...patch })));
});
test("saved releases normalize gate order so explanatory labels cannot drift", () => {
  const reordered = { ...release, checks: [...release.checks].reverse() };
  assert.deepEqual(validateReleaseDefinition(JSON.stringify(reordered)), release);
  assert.deepEqual(releaseReadiness(reordered), releaseReadiness(release));
});
test("cloud payload contracts reject wrong modes, extra properties and unsupported schemas", () => {
  assert.equal(validateWorkbenchInput("observe", " Trace ", JSON.stringify({ csv })).title, "Trace");
  assert.equal(validateWorkbenchInput("devtools", "System", JSON.stringify(system)).schemaVersion, 1);
  assert.equal(validateWorkbenchInput("deploy", "Release", JSON.stringify(release)).kind, "deploy");
  for (const [kind, title, payload] of [["owner", "Title", "{}"], ["observe", "", JSON.stringify({ csv })], ["observe", "Trace", JSON.stringify({ csv, owner: true })], ["observe", "Trace", JSON.stringify(system)], ["deploy", "Release", JSON.stringify({})]]) assert.throws(() => validateWorkbenchInput(kind, title, payload));
  const saved = { ...validateWorkbenchInput("observe", "Trace", JSON.stringify({ csv })), createdAt: 1000, updatedAt: 2000 };
  assert.equal(parseWorkbenchRecord("record_1", saved).id, "record_1");
  for (const patch of [{ schemaVersion: 2 }, { updatedAt: 500 }, { createdAt: Infinity }, { updatedAt: "2000" }, { role: "owner" }]) assert.throws(() => parseWorkbenchRecord("record_1", { ...saved, ...patch }));
});
test("cloud identity and record paths fail closed for unauthenticated and cross-account operations", () => {
  assert.doesNotThrow(() => assertWorkbenchIdentity("alice", "alice", true));
  for (const [current, requested, verified] of [[undefined, "alice", true], ["alice", "bob", true], ["alice", "alice", false], ["", "", true]] as const) assert.throws(() => assertWorkbenchIdentity(current, requested, verified));
  for (const id of ["", "../owner", "users/alice", "x".repeat(129), "with space"]) assert.throws(() => validateWorkbenchId(id));
});
