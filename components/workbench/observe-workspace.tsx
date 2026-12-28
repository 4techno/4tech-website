'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { readWorkbenchSession, saveWorkbenchSession, clearWorkbenchSession, type WorkbenchSession } from '@/lib/workbench-session';
import { parseMeasurementCsv, summarizeMeasurements, WORKBENCH_PAYLOAD_LIMIT, type MeasurementRow } from '@/lib/workbench-contract';
import SavedRecords from './saved-records';
import { downloadText, errorMessage, formatNumber } from './workbench-utils';
import styles from './workbench.module.css';

const example = 'time,value\n0,0.18\n0.1,0.35\n0.2,0.72\n0.3,1.09\n0.4,1.23\n0.5,1.1\n0.6,0.84\n0.7,0.67\n0.8,0.8\n0.9,1.01\n1,1.08\n1.1,1.03\n1.2,1.0';

function MeasurementChart({ rows }: { rows: MeasurementRow[] }) {
  const id = useId().replaceAll(':', '');
  const [point, setPoint] = useState(0);
  const index = Math.min(point, rows.length - 1);
  const stats = summarizeMeasurements(rows);
  const low = stats.min, high = stats.max;
  const span = high - low || Math.max(Math.abs(high) * .1, 1);
  const x = (time: number) => 64 + (time - rows[0].time) / (rows[rows.length - 1].time - rows[0].time) * 792;
  const y = (value: number) => 272 - (value - low) / span * 212;
  const path = rows.map((row, i) => `${i ? 'L' : 'M'} ${x(row.time).toFixed(2)} ${y(row.value).toFixed(2)}`).join(' ');
  const current = rows[index];
  return <div className={styles.chartWrap}>
    <div className={styles.panelHeading}><h2>Measurement trace</h2><span className={styles.badge}>{rows.length} SAMPLES</span></div>
    <svg className={styles.chart} viewBox="0 0 900 320" role="img" aria-label={`Measurement trace of ${rows.length} samples. Minimum ${formatNumber(stats.min)}, maximum ${formatNumber(stats.max)}.`} onPointerMove={event => {
      const rect = event.currentTarget.getBoundingClientRect();
      const time = rows[0].time + Math.max(0, Math.min(1, ((event.clientX - rect.left) / rect.width * 900 - 64) / 792)) * (rows[rows.length - 1].time - rows[0].time);
      let nearest = 0;
      for (let i = 1; i < rows.length; i++) if (Math.abs(rows[i].time - time) < Math.abs(rows[nearest].time - time)) nearest = i;
      setPoint(nearest);
    }}>
      <defs><linearGradient id={`trace-${id}`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#e52320" stopOpacity=".2"/><stop offset="1" stopColor="#e52320" stopOpacity="0"/></linearGradient></defs>
      {[0, 1, 2, 3, 4].map(i => <g key={i}><line x1="64" x2="856" y1={60 + i * 53} y2={60 + i * 53} stroke="#ffffff12"/><text x="54" y={64 + i * 53} textAnchor="end" fill="#a9a3a3" fontSize="11">{formatNumber(low + span * (1 - i / 4))}</text></g>)}
      <path d={`${path} L 856 272 L 64 272 Z`} fill={`url(#trace-${id})`}/><path d={path} fill="none" stroke="#f24f4b" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
      <line x1={x(current.time)} x2={x(current.time)} y1="45" y2="280" stroke="#ffffff45" strokeDasharray="4 5"/><circle cx={x(current.time)} cy={y(current.value)} r="4" fill="#fff"/>
      <text x="64" y="306" fill="#aaa" fontSize="12">{formatNumber(rows[0].time)} s</text><text x="856" y="306" textAnchor="end" fill="#aaa" fontSize="12">{formatNumber(rows[rows.length - 1].time)} s</text>
    </svg>
    <label className={styles.sliderLabel}>Inspect sample<input type="range" min="0" max={rows.length - 1} value={index} onChange={event => setPoint(Number(event.target.value))}/></label>
    <output className={styles.sampleReadout}>Sample {index + 1} / {rows.length} <span>Time {formatNumber(current.time)} s</span><span>Value {formatNumber(current.value)}</span></output>
  </div>;
}

export default function ObserveWorkspace() {
  const [csv, setCsv] = useState('');
  const [rows, setRows] = useState<MeasurementRow[]>([]);
  const [analysedText, setAnalysedText] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const stats = rows.length ? summarizeMeasurements(rows) : null;
  useEffect(() => { const saved = readWorkbenchSession('observe'); if (saved) { const text = JSON.parse(saved.payload).csv; setCsv(text); analyse(text, saved.source); } }, []);
  function analyse(text = csv, source: WorkbenchSession['source'] = 'editor') {
    setError(''); setMessage('');
    try { const data = parseMeasurementCsv(text); setRows(data); setAnalysedText(text); const saved = saveWorkbenchSession('observe', JSON.stringify({ csv: text }), source); setMessage(`${data.length} valid measurements analysed.${source === 'example' ? ' Synthetic example, not a device measurement.' : ''}${saved ? ' Available in this tab.' : ' Tab storage unavailable; download your work before leaving.'}`); }
    catch (failure) { setRows([]); setAnalysedText(''); setError(errorMessage(failure)); }
  }
  async function importFile(file?: File) {
    if (!file) return;
    setError('');
    try {
      if (file.size > WORKBENCH_PAYLOAD_LIMIT) throw new Error('Choose a CSV file of at most 48 KB.');
      const text = await file.text(); setCsv(text); analyse(text, 'import');
    } catch (failure) { setError(errorMessage(failure)); }
    finally { if (input.current) input.current.value = ''; }
  }
  function exportCsv() {
    setError('');
    try { const validated = parseMeasurementCsv(csv); downloadText('4tech-measurements.csv', `time,value\n${validated.map(row => `${row.time},${row.value}`).join('\n')}`, 'text/csv'); setMessage('CSV downloaded.'); }
    catch (failure) { setError(errorMessage(failure)); }
  }
  return <>
    <div className={styles.workspaceGrid}>
      <section className={styles.panel}><p className={styles.kicker}>INPUT / CSV</p><h2>Your test data.</h2><p className={styles.help}>Use two columns: <code>time,value</code>. Time is numeric seconds in strictly increasing order. Import between 2 and 2,000 measurements, up to 48 KB.</p>
        <label>Measurement CSV<textarea className={styles.codeInput} spellCheck={false} value={csv} onChange={event => setCsv(event.target.value)} maxLength={WORKBENCH_PAYLOAD_LIMIT} placeholder={'time,value\n0,0.12\n0.1,0.24'}/></label>
        <input ref={input} type="file" accept=".csv,text/csv" className={styles.fileInput} aria-label="Import measurement CSV" onChange={event => importFile(event.target.files?.[0])}/>
        <div className={styles.actions}><button className={styles.primary} onClick={() => analyse()} disabled={!csv.trim()}>Analyse data</button><button className={styles.secondary} onClick={() => input.current?.click()}>Import CSV</button><button className={styles.secondary} onClick={exportCsv} disabled={!csv.trim()}>Download CSV</button></div>
        <div className={styles.actions}><button className={styles.textButton} onClick={() => { setCsv(example); analyse(example, 'example'); setMessage('Synthetic example loaded. These are demonstration measurements.'); }}>Load synthetic example</button><button className={styles.textButton} onClick={() => { clearWorkbenchSession('observe'); setCsv(''); setRows([]); setAnalysedText(''); setError(''); setMessage('Workspace cleared.'); }} disabled={!csv && !rows.length}>Clear</button></div>
        {error && <p role="alert" className={styles.error}>{error}</p>}{message && <p role="status" className={styles.success}>{message}</p>}
      </section>
      <section className={styles.panel} aria-label="Measurement analysis">{stats ? <><div className={styles.stats}>{[['Samples', stats.count], ['Minimum', stats.min], ['Maximum', stats.max], ['Mean', stats.mean], ['RMS', stats.rms], ['Peak to peak', stats.peakToPeak]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{formatNumber(Number(value))}</strong></div>)}</div>{analysedText !== csv && <p className={styles.notice}>Input changed. Select Analyse data to update this result.</p>}<MeasurementChart rows={rows}/><p className={styles.help}>Values keep the units of your source data. RMS is the root mean square of all samples. This tool does not determine calibration or measurement uncertainty.</p></> : <div className={styles.blank}><span className={styles.blankGlyph} aria-hidden="true">∿</span><h2>Start with a measurement.</h2><p>Import your CSV or load the labelled synthetic example to inspect a trace.</p></div>}</section>
    </div>
    <SavedRecords kind="observe" payload={csv ? JSON.stringify({ csv }) : ''} onLoad={payload => { try { const saved = JSON.parse(payload); setCsv(saved.csv); analyse(saved.csv, 'account'); } catch (failure) { setError(errorMessage(failure)); } }}/>
  </>;
}
