'use client';

import { useEffect, useId, useState } from 'react';
import { readWorkbenchSession, saveWorkbenchSession, clearWorkbenchSession, type WorkbenchSession } from '@/lib/workbench-session';
import { validateSystemDefinition, WORKBENCH_PAYLOAD_LIMIT, type SystemDefinition } from '@/lib/workbench-contract';
import SavedRecords from './saved-records';
import { copyText, downloadText, errorMessage } from './workbench-utils';
import styles from './workbench.module.css';

const example = JSON.stringify({ name: 'Sensor acquisition reference', nodes: [{ id: 'sensor', label: 'Temperature sensor', type: 'sensor' }, { id: 'controller', label: 'Microcontroller', type: 'controller' }, { id: 'logger', label: 'Data logger', type: 'storage' }], edges: [{ from: 'sensor', to: 'controller', protocol: 'I2C' }, { from: 'controller', to: 'logger', protocol: 'UART' }] }, null, 2);

function SystemDiagram({ system }: { system: SystemDefinition }) {
  const arrow = `arrow-${useId().replaceAll(':', '')}`;
  const rank = new Map<string, number>();
  function level(id: string): number {
    const cached = rank.get(id); if (cached !== undefined) return cached;
    const parents = system.edges.filter(edge => edge.to === id);
    const result = parents.length ? Math.max(...parents.map(edge => level(edge.from))) + 1 : 0;
    rank.set(id, result); return result;
  }
  system.nodes.forEach(node => level(node.id));
  const groups = new Map<number, string[]>();
  system.nodes.forEach(node => { const r = rank.get(node.id)!; groups.set(r, [...(groups.get(r) ?? []), node.id]); });
  const rows = Math.max(...Array.from(groups.values()).map(group => group.length));
  const width = Math.max(660, groups.size * 250 + 20), height = Math.max(280, rows * 122 + 70);
  const position = (id: string) => ({ x: 30 + rank.get(id)! * 250, y: 50 + groups.get(rank.get(id)!)!.indexOf(id) * 122 });
  return <div className={styles.diagramScroll} tabIndex={0} role="region" aria-label="System architecture diagram, scroll to inspect large graphs"><svg viewBox={`0 0 ${width} ${height}`} style={{ width, minWidth: width, height }} role="img" aria-label={`${system.name}: ${system.nodes.length} components connected by ${system.edges.length} links.`}>
    <defs><marker id={arrow} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="#e52320"/></marker></defs>
    {system.edges.map((edge, index) => { const from = position(edge.from), to = position(edge.to); return <g key={`${edge.from}-${edge.to}-${index}`}><path d={`M${from.x + 190},${from.y + 34} C${from.x + 220},${from.y + 34} ${to.x - 30},${to.y + 34} ${to.x - 7},${to.y + 34}`} fill="none" stroke="#e52320" strokeWidth="1.5" markerEnd={`url(#${arrow})`}/><text x={(from.x + 190 + to.x) / 2} y={(from.y + to.y) / 2 + 20} fill="#d4a5a3" fontSize="10" textAnchor="middle">{edge.protocol.slice(0, 14)}</text></g>; })}
    {system.nodes.map(node => { const p = position(node.id); return <g key={node.id}><rect x={p.x} y={p.y} width="190" height="70" rx="16" fill="#161414" stroke="#ffffff30"/><text x={p.x + 15} y={p.y + 23} fill="#d8a4a2" fontSize="10">{node.type.toUpperCase().slice(0, 27)}</text><text x={p.x + 15} y={p.y + 46} fill="#fff" fontSize="13">{node.label.length > 22 ? `${node.label.slice(0, 21)}…` : node.label}</text><title>{node.label} ({node.id})</title></g>; })}
  </svg></div>;
}

export default function DevtoolsWorkspace() {
  const [source, setSource] = useState('');
  const [system, setSystem] = useState<SystemDefinition | null>(null);
  const [validatedSource, setValidatedSource] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { const saved = readWorkbenchSession('devtools'); if (saved) { setSource(saved.payload); validate(saved.payload, saved.source); } }, []);
  function validate(text = source, origin: WorkbenchSession['source'] = 'editor') {
    setError(''); setMessage('');
    try { const result = validateSystemDefinition(text); setSystem(result); setValidatedSource(text); const saved = saveWorkbenchSession('devtools', JSON.stringify(result), origin); setMessage(`Valid directed acyclic system. All connections reference existing components.${origin === 'example' ? ' Reference example, not your system.' : ''}${saved ? ' Available in this tab.' : ' Tab storage unavailable; download before leaving.'}`); }
    catch (failure) { setSystem(null); setValidatedSource(''); setError(errorMessage(failure)); }
  }
  async function exportContract(mode: 'json' | 'typescript' | 'copy') {
    setError(''); setMessage('');
    try {
      const validated = validateSystemDefinition(source), json = JSON.stringify(validated, null, 2);
      if (mode === 'copy') { await copyText(json); setMessage('Validated JSON copied.'); }
      else if (mode === 'json') { downloadText('4tech-system.json', json); setMessage('System JSON downloaded.'); }
      else { downloadText('4tech-system.ts', `export interface EngineeringSystem {\n  name: string;\n  nodes: readonly { readonly id: string; readonly label: string; readonly type: string }[];\n  edges: readonly { readonly from: string; readonly to: string; readonly protocol: string }[];\n}\n\nexport const system = ${json} as const satisfies EngineeringSystem;\n`, 'text/plain'); setMessage('TypeScript data contract downloaded.'); }
    } catch (failure) { setError(errorMessage(failure)); }
  }
  return <>
    <div className={styles.workspaceGrid}>
      <section className={styles.panel}><p className={styles.kicker}>INPUT / SYSTEM JSON</p><h2>Define the connections.</h2><p className={styles.help}>List components in <code>nodes</code> and directed communication links in <code>edges</code>. Up to 32 components and 64 links. This view accepts acyclic architectures.</p>
        <label>System definition<textarea spellCheck={false} className={`${styles.codeInput} ${styles.tallInput}`} value={source} maxLength={WORKBENCH_PAYLOAD_LIMIT} onChange={event => setSource(event.target.value)} placeholder={'{\n  "name": "Your system",\n  "nodes": [],\n  "edges": []\n}'}/></label>
        <div className={styles.actions}><button className={styles.primary} disabled={!source.trim()} onClick={() => validate()}>Validate & render</button><button className={styles.secondary} disabled={!source.trim()} onClick={() => exportContract('copy')}>Copy JSON</button></div>
        <div className={styles.actions}><button className={styles.secondary} disabled={!source.trim()} onClick={() => exportContract('json')}>Download JSON</button><button className={styles.secondary} disabled={!source.trim()} onClick={() => exportContract('typescript')}>Download TypeScript</button></div>
        <div className={styles.actions}><button className={styles.textButton} onClick={() => { setSource(example); validate(example, 'example'); }}>Load reference architecture</button><button className={styles.textButton} disabled={!source && !system} onClick={() => { clearWorkbenchSession('devtools'); setSource(''); setSystem(null); setValidatedSource(''); setError(''); setMessage('Workspace cleared.'); }}>Clear</button></div>
        {error && <p className={styles.error} role="alert">{error}</p>}{message && <p className={styles.success} role="status">{message}</p>}
      </section>
      <section className={styles.panel}>{system ? <><div className={styles.panelHeading}><h2>{system.name}</h2><span className={styles.badge}>VALIDATED STRUCTURE</span></div>{validatedSource !== source && <p className={styles.notice}>Input changed. Validate again to update this diagram.</p>}<SystemDiagram system={system}/><div className={styles.stats}><div><span>Components</span><strong>{system.nodes.length}</strong></div><div><span>Connections</span><strong>{system.edges.length}</strong></div><div><span>Cycles</span><strong>0</strong></div></div><div className={styles.tableScroll}><table><caption>Connection map</caption><thead><tr><th>From</th><th>To</th><th>Protocol</th></tr></thead><tbody>{system.edges.map((edge, i) => <tr key={i}><td>{edge.from}</td><td>{edge.to}</td><td>{edge.protocol}</td></tr>)}</tbody></table></div><p className={styles.help}>Structural validation checks identifiers, references and cycles. It does not certify electrical compatibility, timing, firmware operation or circuit safety.</p></> : <div className={styles.blank}><span className={styles.blankGlyph} aria-hidden="true">{'{ }'}</span><h2>Architecture, made visible.</h2><p>Load the reference or enter a JSON system definition. Nothing you paste is executed.</p></div>}</section>
    </div>
    <SavedRecords kind="devtools" payload={source} onLoad={payload => { setSource(payload); validate(payload, 'account'); }}/>
  </>;
}
