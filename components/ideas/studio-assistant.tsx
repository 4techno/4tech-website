'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { askEngineeringAssistant, isEngineeringAiConfigured, type EngineeringReply } from '@/lib/engineering-assistant';
import { buildLocalEngineeringReply } from '@/lib/engineering-contract';
import { projects } from '@/lib/projects';
import { OPEN_COPILOT_EVENT } from '@/components/ai/ai-copilot-events';
import styles from './studio-assistant.module.css';

const starters = ['Explain the antenna measurement project', 'Plan a robotic arm and its acceptance tests', 'Calculate LC resonance for L=10 uH and C=100 nF'];
export default function StudioAssistant({ onDraft }: { onDraft: (question: string, notes: string) => void }) {
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [projectId, setProjectId] = useState('');
  const [reply, setReply] = useState<EngineeringReply | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const controller = useRef<AbortController | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const connected = isEngineeringAiConfigured();
  const project = projects.find(item => item.id === projectId);
  useEffect(() => {
    const open = (event: Event) => {
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (typeof prompt === 'string') setQuestion(prompt.slice(0, 2200));
      document.getElementById('engineering-assistant')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      inputRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener(OPEN_COPILOT_EVENT, open);
    return () => { window.removeEventListener(OPEN_COPILOT_EVENT, open); controller.current?.abort(); if (copyTimer.current) clearTimeout(copyTimer.current); };
  }, []);
  async function ask(event: FormEvent) {
    event.preventDefault();
    if (!question.trim() || busy) return;
    controller.current?.abort(); const request = new AbortController(); controller.current = request;
    setBusy(true); setError(''); setReply(null); setCopied(false); setAsked(question.trim());
    try {
      const context = project && connected ? `Public project record: ${project.name}. ${project.short} Validation: ${project.validation}\nQuestion: ` : '';
      const result = await askEngineeringAssistant({ message: (context + question.trim()).slice(0, 3000), signal: request.signal });
      if (!request.signal.aborted) setReply(result);
    } catch (failure) { if (!request.signal.aborted) setError(failure instanceof Error ? failure.message : 'The assistant could not answer. Try the local reference mode.'); }
    finally { if (!request.signal.aborted) setBusy(false); }
  }
  const formatted = reply ? [project ? `Project: ${project.name}\n${project.solution}\nValidation: ${project.validation}` : '', `Question: ${asked}`, reply.overview, ...reply.steps.map((step, i) => `${i + 1}. ${step}`), ...reply.calculations.map(calc => `${calc.expression}\n${calc.working}\n${calc.result} ${calc.units}`), ...reply.bom.map(item => `${item.item}: ${item.selectionCriteria}`), ...reply.questions, reply.disclaimer].filter(Boolean).join('\n\n') : '';
  async function copy() {
    try { await navigator.clipboard.writeText(formatted); setCopied(true); if (copyTimer.current) clearTimeout(copyTimer.current); copyTimer.current = setTimeout(() => setCopied(false), 2200); }
    catch { setError('Clipboard unavailable. Select the answer text to copy it.'); }
  }
  return <section id="engineering-assistant" className={styles.assistant} aria-labelledby="assistant-heading">
    <header className={styles.header}><div><p className={styles.kicker}>4TECH / ENGINEERING ASSISTANT</p><h2 id="assistant-heading">Ask. Understand. Plan.</h2><p>Explore our projects, work through engineering questions and turn an answer into a brief.</p></div><span className={styles.mode}>{connected ? 'CONNECTED AI' : 'LOCAL REFERENCE MODE'}</span></header>
    <div className={styles.columns}>
      <form onSubmit={ask} className={styles.form} aria-busy={busy}>
        <label>Project context<select value={projectId} disabled={busy} onChange={event => { setProjectId(event.target.value); setReply(null); setError(''); }}><option value="">General engineering question</option>{projects.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label>Your question<textarea ref={inputRef} rows={4} value={question} onChange={event => setQuestion(event.target.value)} maxLength={2200} placeholder="Describe the problem. Include component models, measurements and units when available." required /></label>
        <div className={styles.suggestions}>{starters.map((prompt, i) => <button key={prompt} type="button" disabled={busy} onClick={() => { setQuestion(prompt); setProjectId(i === 0 ? 'antenna' : i === 1 ? 'robot-arm' : ''); setReply(null); inputRef.current?.focus(); }}>{['Antenna system', 'Robotic arm', 'LC calculation'][i]}</button>)}</div>
        <div className={styles.actions}><button type="submit" disabled={busy || !question.trim()}>{busy ? 'Working on your question...' : 'Ask assistant'}</button>{busy && <button type="button" onClick={() => { controller.current?.abort(); setBusy(false); setError('Request cancelled.'); }}>Cancel</button>}</div>
        <p className={styles.note}>{connected ? 'Cloud AI requires a verified account. Your question and selected public project context are sent when you ask.' : 'Local mode uses project records, guided engineering checklists and supported calculations. It is not a live language model or web search.'}</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {error && connected && <div className={styles.actions}><Link href="/account">Sign in</Link><button type="button" onClick={() => { setAsked(question); setReply(buildLocalEngineeringReply(question)); setError(''); }}>Use local reference mode</button></div>}
      </form>
      <div className={styles.answer} aria-live="polite" aria-busy={busy}>
        {project && <article className={styles.project}><p className={styles.kicker}>FROM THE PROJECT RECORD</p><h3>{project.name}</h3><p>{project.solution}</p><details><summary>Evidence and limitations</summary><p>{project.validation}</p>{project.caseStudy?.evidence.map(item => <p key={item.subject}><strong>{item.subject} / {item.state}:</strong> {item.detail}</p>)}</details><Link href={`/projects/${project.id}`}>Read full case study</Link></article>}
        {reply ? <article><p className={styles.kicker}>{reply.source === 'ai' ? 'AI RESPONSE / REVIEW BEFORE USE' : 'LOCAL ENGINEERING GUIDANCE'}</p><h3>{asked}</h3><p>{reply.overview}</p><ol>{reply.steps.map(step => <li key={step}>{step}</li>)}</ol>
          {reply.calculations.map(calc => <div className={styles.calculation} key={calc.expression}><code>{calc.expression}</code><p>{calc.working}</p><strong>{calc.result} {calc.units}</strong><p>{calc.assumptions.join(' ')}</p></div>)}
          {!!reply.bom.length && <details><summary>Provisional components</summary>{reply.bom.map(item => <p key={item.item}><strong>{item.item}.</strong> {item.purpose} {item.selectionCriteria}</p>)}</details>}
          <details><summary>Assumptions and next questions</summary><ul>{[...reply.assumptions, ...reply.questions].map(item => <li key={item}>{item}</li>)}</ul></details>
          {!!reply.sources.length && <details><summary>Technical references</summary>{reply.sources.map(source => <p key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></p>)}</details>}
          <div className={styles.actions}><button type="button" onClick={() => onDraft(asked, [reply.overview, ...reply.calculations.map(calc => `${calc.expression}: ${calc.result} ${calc.units}. ${calc.assumptions.join(' ')}`), ...reply.questions].join('\n\n'))}>Use in project brief</button><button type="button" onClick={() => void copy()}>{copied ? 'Copied' : 'Copy answer'}</button></div><p className={styles.note}>{reply.disclaimer}</p>
        </article> : <div className={styles.empty}><span aria-hidden="true">[ ? ]</span><h3>{busy ? 'Preparing your answer.' : project ? 'What would you like to explore?' : 'Start with a project or a question.'}</h3><p>Get a practical next step, explicit assumptions and a route to the relevant project documentation.</p></div>}
      </div>
    </div>
  </section>;
}
