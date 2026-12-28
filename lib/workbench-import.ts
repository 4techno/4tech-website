import { validateWorkbenchInput, WORKBENCH_PAYLOAD_LIMIT, type WorkbenchKind } from './workbench-contract';

export function prepareWorkbenchImport(kind: WorkbenchKind, text: string): string {
  if (text.length > WORKBENCH_PAYLOAD_LIMIT) throw new Error('Choose a file of at most 48 KB.');
  let payload = text;
  if (kind === 'observe') payload = JSON.stringify({ csv: text });
  if (kind === 'deploy') {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'schemaVersion' in parsed) {
      const data = parsed as Record<string, unknown>;
      const allowed = ['schemaVersion', 'exportedAt', 'status', 'deploymentPerformed', 'project', 'version', 'target', 'checks', 'notes'];
      if (data.schemaVersion !== 1 || data.deploymentPerformed !== false || Object.keys(data).some(key => !allowed.includes(key))) throw new Error('Unsupported release manifest. Import a 4TECH handover record.');
      const { project, version, target, checks, notes } = data;
      payload = JSON.stringify({ project, version, target, checks, notes });
    }
  }
  return validateWorkbenchInput(kind, 'Imported workspace', payload).payload;
}
