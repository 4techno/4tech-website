'use client';

import { useEffect, useState } from 'react';
import { readWorkbenchSession, saveWorkbenchSession } from '@/lib/workbench-session';
import { releaseReadiness, validateReleaseDefinition, type ReleaseDefinition } from '@/lib/workbench-contract';
import SavedRecords from './saved-records';
import { downloadText, errorMessage } from './workbench-utils';
import styles from './workbench.module.css';

const blankRelease = (): ReleaseDefinition => ({ project: '', version: '', target: '', checks: [{ id: 'scope', label: 'Scope and acceptance criteria reviewed', done: false }, { id: 'validation', label: 'Test evidence and known limitations attached', done: false }, { id: 'security', label: 'Access, credentials and data handling reviewed', done: false }, { id: 'handover', label: 'Artifacts, rollback and handover notes prepared', done: false }], notes: '' });

export default function DeployWorkspace() {
  const [release, setRelease] = useState<ReleaseDefinition>(blankRelease);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const checksDone = release.checks.filter(check => check.done).length;
  useEffect(() => { const saved = readWorkbenchSession('deploy'); if (saved) { setRelease(validateReleaseDefinition(saved.payload)); setMessage('Imported review record. Check readiness again before handover.'); } }, []);
  function update(next: ReleaseDefinition) { setRelease(next); setReady(false); setMessage(''); setError(''); }
  function checkReadiness() {
    setMessage(''); setError(''); setReady(false);
    try {
      const validated = validateReleaseDefinition(JSON.stringify(release)), readiness = releaseReadiness(validated);
      if (!readiness.ready) throw new Error(`Complete the required gates: ${readiness.pending.join('; ')}.`);
      const saved = saveWorkbenchSession('deploy', JSON.stringify(validated));
      setReady(true); setMessage(`Marked ready for handover based on your completed checks. No deployment has been performed.${saved ? ' Review recorded in this tab.' : ' Tab storage unavailable; download your manifest.'}`);
    } catch (failure) { setError(errorMessage(failure)); }
  }
  function exportManifest() {
    setError(''); setMessage('');
    try {
      const validated = validateReleaseDefinition(JSON.stringify(release));
      saveWorkbenchSession('deploy', JSON.stringify(validated));
      const manifest = { schemaVersion: 1, exportedAt: new Date().toISOString(), status: ready && releaseReadiness(validated).ready ? 'ready-for-handover' : 'draft', deploymentPerformed: false, ...validated };
      downloadText('4tech-release-manifest.json', JSON.stringify(manifest, null, 2)); setMessage('Release manifest downloaded.');
    } catch (failure) { setError(errorMessage(failure)); }
  }
  return <>
    <p className={styles.notice}>This is a release readiness workspace. It records your checks and exports a handover manifest. It does not connect to a hosting account, run build scripts, or publish to Cloudflare or Vercel.</p>
    <div className={styles.workspaceGrid}>
      <section className={styles.panel}><p className={styles.kicker}>RELEASE / DEFINITION</p><h2>Give the handover a record.</h2>
        <label>Project name<input value={release.project} maxLength={120} onChange={event => update({ ...release, project: event.target.value })} placeholder="Project or system name"/></label>
        <div className={styles.formColumns}><label>Version<input value={release.version} maxLength={40} onChange={event => update({ ...release, version: event.target.value })} placeholder="e.g. 1.0.0"/></label><label>Delivery target<input value={release.target} maxLength={120} onChange={event => update({ ...release, target: event.target.value })} placeholder="e.g. Customer bench unit"/></label></div>
        <label>Artifacts, test evidence and handover notes<textarea value={release.notes} maxLength={4000} onChange={event => update({ ...release, notes: event.target.value })} placeholder="List artifact versions, test results, known limitations and recovery steps. Do not include secrets or passwords." rows={8}/></label>
        <p className={styles.help}>{release.notes.length} / 4,000 characters. References are recorded as text. Files are not uploaded.</p>
      </section>
      <section className={styles.panel}><div className={styles.panelHeading}><div><p className={styles.kicker}>REQUIRED GATES</p><h2>Review before release.</h2></div><span className={styles.badge}>{checksDone} / {release.checks.length}</span></div>
        <div className={styles.checkList}>{release.checks.map((check, index) => <label key={check.id}><input type="checkbox" checked={check.done} onChange={event => update({ ...release, checks: release.checks.map((item, i) => i === index ? { ...item, done: event.target.checked } : item) })}/><span><strong>{check.label}</strong><small>{['Confirm the agreed outputs, interfaces and acceptance conditions.', 'Record actual test results and unresolved issues in the notes.', 'Remove exposed secrets and verify the appropriate access rules.', 'Include the deliverables, configuration and recovery instructions.'][index]}</small></span></label>)}</div>
        <div className={styles.releaseState} data-ready={ready}><span>{ready ? 'READY FOR HANDOVER' : 'DRAFT / REVIEW REQUIRED'}</span><p>{ready ? 'All four checks are recorded as complete. Changing this document returns it to draft.' : 'Readiness depends on your evidence and review. A checked gate is your declaration, not an automated certification.'}</p></div>
        <div className={styles.actions}><button className={styles.primary} onClick={checkReadiness}>Check release readiness</button><button className={styles.secondary} onClick={exportManifest}>Download manifest</button></div>
        <button className={styles.textButton} onClick={() => { setRelease(blankRelease()); setReady(false); setError(''); setMessage('New release draft created.'); }}>New draft</button>
        {error && <p className={styles.error} role="alert">{error}</p>}{message && <p className={styles.success} role="status">{message}</p>}
      </section>
    </div>
    <SavedRecords kind="deploy" payload={JSON.stringify(release)} onLoad={payload => { try { update(validateReleaseDefinition(payload)); setMessage('Saved release opened as a draft. Review its gates before marking ready.'); } catch (failure) { setError(errorMessage(failure)); } }}/>
  </>;
}
