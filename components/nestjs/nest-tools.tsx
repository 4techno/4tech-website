'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { parseMeasurementCsv, summarizeMeasurements, validateSystemDefinition, validateReleaseDefinition, type WorkbenchKind } from '@/lib/workbench-contract';
import { prepareWorkbenchImport } from '@/lib/workbench-import';
import { readWorkbenchSession, saveWorkbenchSession, clearWorkbenchSession, WORKBENCH_SESSION_EVENT, type WorkbenchSession } from '@/lib/workbench-session';
import { useScrollSequence } from './use-scroll-sequence';
import styles from './nest-tools.module.css';

const tools = [
  { kind: 'observe', title: 'Observe', label: 'OBSERVE', route: '/tools/observe', description: 'Inspect your measurements. See the trace, check its range and compare individual samples.', input: 'CSV', instruction: 'Import a time,value CSV from your test equipment or data logger.', features: ['Numeric validation', 'Trace inspection', 'RMS and statistics'] },
  { kind: 'devtools', title: 'Devtools', label: 'DEVTOOLS', route: '/tools/devtools', description: 'Map the system. Validate components, inspect connections and export an implementation contract.', input: 'system JSON', instruction: 'Import a system definition containing name, nodes and edges.', features: ['Connection validation', 'System diagram', 'JSON and TypeScript'] },
  { kind: 'deploy', title: 'Deploy, mau!', label: 'DEPLOY, MAU!', route: '/tools/deploy', description: 'Prepare the handover. Bring your evidence, review the checks and export a versioned release record.', input: 'release JSON', instruction: 'Import your release definition or a previously exported 4TECH manifest.', features: ['Review checklist', 'Evidence notes', 'Handover manifest'] },
] as const;

function DataPreview({ snapshot }: { snapshot: WorkbenchSession }) {
  if (snapshot.kind === 'observe') {
    const rows = parseMeasurementCsv(JSON.parse(snapshot.payload).csv), stats = summarizeMeasurements(rows);
    const path = rows.map((row, index) => `${index ? 'L' : 'M'}${(16 + (row.time - rows[0].time) / stats.span * 568).toFixed(2)},${(160 - (row.value - stats.min) / (stats.max - stats.min || 1) * 128).toFixed(2)}`).join(' ');
    return <><div className={styles.metrics}>{[['Samples', stats.count], ['Mean', stats.mean], ['RMS', stats.rms]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{Number(value).toLocaleString(undefined, { maximumSignificantDigits: 5 })}</strong></div>)}</div><svg className={styles.chart} viewBox="0 0 600 190" role="img" aria-label={`Imported measurements: ${stats.count} samples, minimum ${stats.min}, maximum ${stats.max}`}><path d="M16 32H584M16 96H584M16 160H584" stroke="#ffffff14"/><path d={path} fill="none" stroke="#f06965" strokeWidth="2" vectorEffect="non-scaling-stroke"/><text x="16" y="185" fill="#aaa" fontSize="10">{rows[0].time} s</text><text x="584" y="185" fill="#aaa" fontSize="10" textAnchor="end">{rows[rows.length-1].time} s</text></svg></>;
  }
  if (snapshot.kind === 'devtools') {
    const system = validateSystemDefinition(snapshot.payload);
    return <><h4>{system.name}</h4><div className={styles.metrics}>{[['Components', system.nodes.length], ['Connections', system.edges.length], ['Cycles', 0]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><div className={styles.nodeGrid}>{system.nodes.slice(0, 6).map(node => <div key={node.id}><small>{node.type}</small><span>{node.label}</span></div>)}</div><p className={styles.dataNote}>Validated structure. Electrical ratings and timing need separate review.{system.nodes.length > 6 ? ' Open Devtools to inspect every component.' : ''}</p></>;
  }
  const release = validateReleaseDefinition(snapshot.payload);
  return <><h4>{release.project} <span>{release.version}</span></h4><p className={styles.dataNote}>Delivery target: {release.target}</p><ul className={styles.gates}>{release.checks.map(check => <li key={check.id}><span>{check.label}</span><b>{check.done ? 'RECORDED' : 'PENDING'}</b></li>)}</ul><p className={styles.dataNote}>A review record, not an executed deployment.</p></>;
}

export default function NestTools() {
  const [active, setActive] = useState(0);
  const [records, setRecords] = useState<Partial<Record<WorkbenchKind, WorkbenchSession>>>({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const track = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const tool = tools[active], snapshot = records[tool.kind];
  useEffect(() => { setError(''); setMessage(''); }, [active]);
  useScrollSequence(track, (progress, enabled) => {
    if (enabled) setActive(Math.min(2, Math.floor(progress * 3)));
    track.current?.style.setProperty('--tour-progress', String(progress));
  });
  useEffect(() => {
    const refresh = () => { const next: Partial<Record<WorkbenchKind, WorkbenchSession>> = {}; tools.forEach(item => { const record = readWorkbenchSession(item.kind); if (record) next[item.kind] = record; }); setRecords(next); };
    refresh(); window.addEventListener(WORKBENCH_SESSION_EVENT, refresh);
    return () => window.removeEventListener(WORKBENCH_SESSION_EVENT, refresh);
  }, []);
  function choose(index: number) {
    setActive(index); setError(''); setMessage('');
    if (track.current?.dataset.sequence === 'active') {
      const top = track.current.getBoundingClientRect().top + window.scrollY;
      const range = Math.max(1, track.current.offsetHeight - innerHeight);
      window.scrollTo({ top: top + range * (index + .12) / 3, behavior: 'instant' });
    }
  }
  function keys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % 3 : event.key === 'ArrowLeft' ? (index + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : null;
    if (next === null) return; event.preventDefault(); choose(next); document.getElementById(`bench-tab-${next}`)?.focus({ preventScroll: true });
  }
  async function importFile(file?: File) {
    if (!file) return;
    const kind = tool.kind;
    setError(''); setMessage('');
    try {
      if (file.size > 48000) throw new Error('Choose a file of at most 48 KB.');
      const payload = prepareWorkbenchImport(kind, await file.text());
      const record: WorkbenchSession = { kind, payload, source: 'import', updatedAt: Date.now() };
      setRecords(current => ({ ...current, [kind]: record }));
      const saved = saveWorkbenchSession(kind, payload, 'import');
      setMessage(saved ? 'Imported and validated. Open the workspace to continue with this data.' : 'Data is visible here, but tab storage is unavailable. Import it again in the workspace to continue.');
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to import this file.'); }
    finally { if (input.current) input.current.value = ''; }
  }
  return <section ref={track} id="tools" data-sequence="active" className={styles.track} aria-labelledby="bench-title">
    <div className={styles.sticky}>
      <header className={styles.heading}><div><p>{'{ BENCH TOOLS _ }'}</p><h2 id="bench-title">Your data. Three useful tools.</h2></div><a href="#syntax">Skip tool tour</a></header>
      <div className={styles.switcher} role="tablist" aria-label="Engineering tools">{tools.map((item, index) => <button key={item.kind} type="button" role="tab" id={`bench-tab-${index}`} aria-controls="bench-panel" aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => choose(index)} onKeyDown={event => keys(event, index)}><small>0{index+1}</small>{item.label}</button>)}</div>
      <div className={styles.stage}>
        <div className={styles.underlay} aria-hidden="true" />
        <div ref={panel} id="bench-panel" role="tabpanel" aria-labelledby={`bench-tab-${active}`} className={styles.machine} data-tool={tool.kind}>
          <div className={styles.intro}><span className={styles.step}>WORKSPACE 0{active+1} / 03</span><h3>{tool.title}</h3><p>{tool.description}</p><ul>{tool.features.map(feature => <li key={feature}>{feature}</li>)}</ul><Link href={tool.route}>Open {tool.title}</Link></div>
          <div className={styles.dataPane}><div className={styles.dataHeader}><span>{snapshot ? snapshot.source === 'example' ? 'LABELLED EXAMPLE' : 'YOUR WORKSPACE DATA' : 'NO DATA LOADED'}</span>{snapshot && <button type="button" onClick={() => { clearWorkbenchSession(tool.kind); setRecords(current => { const next = { ...current }; delete next[tool.kind]; return next; }); setMessage('Data cleared from this tab.'); }}>Clear</button>}</div>
            <div className={styles.preview} data-cursor-surface onPointerMove={event => {
              if (!badge.current || event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return;
              const rect = event.currentTarget.getBoundingClientRect(); badge.current.dataset.visible = 'true'; badge.current.style.transform = `translate3d(${Math.max(65, Math.min(rect.width-65, event.clientX-rect.left))-65}px,${Math.max(65, Math.min(rect.height-65, event.clientY-rect.top))-65}px,0)`;
            }} onPointerLeave={() => { if (badge.current) badge.current.dataset.visible = 'false'; }} onClick={() => router.push(tool.route)}>
              {snapshot ? <DataPreview snapshot={snapshot}/> : <div className={styles.empty}><svg viewBox="0 0 280 90" aria-hidden="true"><path d="M0 23H280M0 45H280M0 67H280M46 0V90M92 0V90M138 0V90M184 0V90M230 0V90" stroke="#ffffff0e"/><path d={active === 0 ? 'M14 66H70V22H122V56H175V34H266' : active === 1 ? 'M20 45H260M40 24V66M140 24V66M240 24V66' : 'M30 22H250M30 45H200M30 68H230'} fill="none" stroke="#ffffff35" strokeWidth="2" strokeDasharray="4 4"/></svg><h4>Bring your own {tool.input}.</h4><p>{tool.instruction}</p></div>}
              <span ref={badge} className={styles.cursorBadge} aria-hidden="true">Check it out</span>
            </div>
            <div className={styles.importRow}><input ref={input} type="file" accept={tool.kind === 'observe' ? '.csv,text/csv' : '.json,application/json'} aria-label={`Import ${tool.input}`} onChange={event => void importFile(event.target.files?.[0])}/><button type="button" onClick={() => input.current?.click()}>Import {tool.input}</button><span>{snapshot ? `Last validated ${new Date(snapshot.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Up to 48 KB. Kept in this tab.'}</span></div>
          </div>
        </div>
      </div>
      <div className={styles.tourFoot}><span>0{active+1} / 03 <b>Scroll to {active === 2 ? 'continue' : 'explore the next tool'}</b></span><span>Account uploads happen only when you choose Save.</span></div>
      <p className={styles.feedback} role={error ? 'alert' : 'status'}>{error || message}</p>
      <div className={styles.progress} aria-hidden="true"><span/></div>
    </div>
  </section>;
}
