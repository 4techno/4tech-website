'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import Link from 'next/link';
import styles from './engineering-sections.module.css';
import { useScrollSequence } from './use-scroll-sequence';

const starterCommand = 'npx @nestjs/cli@latest new 4tech-api\ncd 4tech-api\nnpm run start:dev';

const snippets = [
  {
    label: 'Bootstrap', file: 'src/main.ts', code: `import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();`,
  },
  {
    label: 'Controller', file: 'src/measurement.controller.ts', code: `import { Controller, Get } from '@nestjs/common';

@Controller('measurements')
export class MeasurementController {
  @Get()
  read() {
    return {
      mode: 'simulation',
      unit: 'V',
      samples: [] as number[],
    };
  }
}`,
  },
  {
    label: 'Module', file: 'src/app.module.ts', code: `import { Module } from '@nestjs/common';
import { MeasurementController }
  from './measurement.controller.js';

@Module({
  controllers: [MeasurementController],
})
export class AppModule {}`,
  },
] as const;

/** Event-driven native scrolling; no continuous animation loop or scroll interception. */
function useScrollFill(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const lines = [...element.querySelectorAll<HTMLElement>('[data-scroll-fill]')];
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    let frame = 0;
    const paint = () => {
      frame = 0;
      if (document.hidden || (!inView && !media.matches)) return;
      const bounds = element.getBoundingClientRect();
      const range = Math.max(1, Math.min(bounds.height, window.innerHeight) + window.innerHeight * .28);
      const progress = media.matches ? 1 : Math.min(1, Math.max(0, (window.innerHeight * .9 - bounds.top) / range));
      element.style.setProperty('--scroll-shift', `${(1 - progress) * 24}px`);
      lines.forEach((line, index) => {
        const fill = Math.min(1, Math.max(0, progress * lines.length - index));
        line.style.setProperty('--text-fill', `${fill * 100}%`);
      });
    };
    const requestPaint = () => {
      if (!frame && !document.hidden && (inView || media.matches)) frame = requestAnimationFrame(paint);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) requestPaint();
      else { cancelAnimationFrame(frame); frame = 0; }
    }, { rootMargin: '0px 0px 10% 0px' });
    observer.observe(element);
    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', requestPaint, { passive: true });
    document.addEventListener('visibilitychange', requestPaint);
    media.addEventListener('change', requestPaint);
    requestPaint();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestPaint);
      window.removeEventListener('resize', requestPaint);
      document.removeEventListener('visibilitychange', requestPaint);
      media.removeEventListener('change', requestPaint);
      lines.forEach(line => line.style.removeProperty('--text-fill'));
      element.style.removeProperty('--scroll-shift');
    };
  }, [ref]);
}

function FillLine({ children }: { children: string }) {
  return <span className={styles.fillLine} data-scroll-fill><span>{children}</span><span className={styles.fillLight} aria-hidden="true">{children}</span></span>;
}

function useClipboard() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; if (timeout.current) clearTimeout(timeout.current); };
  }, []);
  async function copy(text: string) {
    if (timeout.current) clearTimeout(timeout.current);
    try {
      await navigator.clipboard.writeText(text);
      if (!active.current) return;
      setCopyState('copied');
    } catch {
      if (!active.current) return;
      setCopyState('error');
    }
    timeout.current = setTimeout(() => setCopyState('idle'), 2600);
  }
  return { copy, copyState };
}

function useCopyFollower(stageRef: RefObject<HTMLDivElement | null>, cursorRef: RefObject<HTMLSpanElement | null>) {
  useEffect(() => {
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!stage || !cursor) return;
    const enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let showing = false;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    const draw = () => {
      frame = 0;
      if (!showing || document.hidden || !enabled.matches) return;
      x += (targetX - x) * .22;
      y += (targetY - y) * .22;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .2) frame = requestAnimationFrame(draw);
    };
    const hide = () => {
      showing = false;
      cursor.dataset.visible = 'false';
      stage.removeAttribute('data-copy-cursor');
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== 'mouse') { hide(); return; }
      const rect = stage.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!showing) { x = targetX; y = targetY; }
      showing = true;
      cursor.dataset.visible = 'true';
      stage.dataset.copyCursor = 'true';
      if (!frame) frame = requestAnimationFrame(draw);
    };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerleave', hide);
    document.addEventListener('visibilitychange', hide);
    enabled.addEventListener('change', hide);
    return () => {
      hide();
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', hide);
      document.removeEventListener('visibilitychange', hide);
      enabled.removeEventListener('change', hide);
    };
  }, [stageRef, cursorRef]);
}

function CodeText({ source }: { source: string }) {
  return <>{source.split('\n').map((line, index) => <span className={styles.codeLine} key={index}><span className={styles.lineNumber} aria-hidden="true">{index + 1}</span><span>{line.split(/('[^']*'|\b(?:import|from|async|function|const|await|void|export|class|return|as|number)\b|@\w+)/g).map((token, part) => <span key={part} className={token.startsWith("'") ? styles.codeString : /^(import|from|async|function|const|await|void|export|class|return|as|number|@\w+)$/.test(token) ? styles.codeKeyword : undefined}>{token}</span>) || ' '}</span></span>)}</>;
}

export function ToolStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollSequence(sectionRef, (progress, enabled) => {
    const words = sectionRef.current?.querySelectorAll<HTMLElement>('[data-reveal-word]');
    words?.forEach((word, index) => { word.style.opacity = String(enabled ? .17 + .83 * Math.max(0, Math.min(1, progress / .82 * words.length - index)) : 1); });
    sectionRef.current?.style.setProperty('--sequence-progress', String(progress));
  });
  return <section className={styles.statementTrack} data-sequence="active" ref={sectionRef} aria-labelledby="tools-statement-title">
    <div className={styles.statement}>
      <div className={styles.starField} aria-hidden="true" />
      <p className={styles.kicker}>{'{ OUR INSTRUMENTS _ }'}</p>
      <h2 id="tools-statement-title">{['When standard tools fall short,', 'we build our own instruments.'].map(line => <span className={styles.wordLine} key={line}>{line.split(' ').map((word, index) => <span data-reveal-word key={index}>{word}{' '}</span>)}</span>)}</h2>
      <div className={styles.sequenceFoot}><span>SCROLL TO REVEAL</span><a href="#tools">Skip to tools</a></div>
      <div className={styles.sequenceProgress} aria-hidden="true"><span /></div>
    </div>
  </section>;
}

export function SyntaxShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollFill(sectionRef);
  const [selected, setSelected] = useState(0);
  const { copy, copyState } = useClipboard();
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  useCopyFollower(stageRef, cursorRef);
  const snippet = snippets[selected];
  function changeTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % snippets.length : event.key === 'ArrowLeft' ? (index + snippets.length - 1) % snippets.length : event.key === 'Home' ? 0 : event.key === 'End' ? snippets.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setSelected(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }
  return <section id="syntax" className={styles.syntax} ref={sectionRef} aria-labelledby="syntax-title">
    <div className={styles.syntaxCopy}>
      <p className={styles.kicker}>{'{ SYNTAX _ }'}</p>
      <h2 id="syntax-title">A clear contract.<br />A measurable system.</h2>
      <p>Small modules. Explicit routes. Testable interfaces. Explore a minimal NestJS measurement API, from application startup to a structured response.</p>
      <Link href="/docs" className={styles.docsButton}>Read documentation</Link>
      <p className={styles.contextNote}>Optional starter example. The current 4TECH client platform uses Firebase. This code does not connect to a live instrument.</p>
    </div>
    <div className={styles.codePanel}>
      <div className={styles.codeTopline}><span>4TECH / API EXAMPLE</span><button className={styles.copyButton} onClick={() => void copy(snippet.code)} type="button">{copyState === 'copied' ? 'Copied' : 'Copy code'}</button></div>
      <div className={styles.codeTabs} role="tablist" aria-label="API example files" ref={tabsRef}>{snippets.map((item, index) => <button key={item.label} type="button" role="tab" id={`syntax-tab-${index}`} aria-controls={`syntax-panel-${index}`} aria-selected={selected === index} tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => changeTab(event, index)}>{item.label}</button>)}</div>
      <div id={`syntax-panel-${selected}`} role="tabpanel" aria-labelledby={`syntax-tab-${selected}`} tabIndex={0}>
        <p className={styles.filename}>{snippet.file}</p>
        <div className={styles.codeStage} ref={stageRef} data-cursor-surface>
          <pre onClick={() => void copy(snippet.code)}><code><CodeText source={snippet.code} /></code></pre>
          <span className={styles.copyCursor} ref={cursorRef} aria-hidden="true">{copyState === 'copied' ? 'Copied' : 'Copy'}</span>
        </div>
      </div>
      <div className={styles.codeStatus}><span>NestJS / TypeScript</span><span role="status" aria-live="polite">{copyState === 'copied' ? 'Code copied to clipboard.' : copyState === 'error' ? 'Copy unavailable. Select the code to copy it manually.' : 'Example only. No code runs in this preview.'}</span></div>
    </div>
  </section>;
}

export function QuickStart({ compact = false }: { compact?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  useScrollFill(sectionRef);
  useCopyFollower(stageRef, cursorRef);
  const { copy, copyState } = useClipboard();
  return <section className={`${styles.quickStart} ${compact ? styles.compact : ''}`} ref={sectionRef} aria-labelledby="quick-start-title">
    <div className={styles.quickHeading}><p className={styles.kicker}>{'{ QUICK START _ }'}</p><h2 id="quick-start-title">Start with a working foundation.</h2><p>Create a separate NestJS API starter in a new directory.</p></div>
    <div className={styles.commandStage} ref={stageRef} data-cursor-surface>
    <button type="button" className={styles.commandPanel} onClick={() => void copy(starterCommand)} aria-label="Copy the three NestJS starter commands">
      <span className={styles.commandChrome}><span>TERMINAL / NPM</span><span>{copyState === 'copied' ? 'COPIED' : 'CLICK TO COPY'}</span></span>
      <span className={styles.commands}>{starterCommand.split('\n').map(command => <span className={styles.commandRow} key={command}><span className={styles.commandPrompt} aria-hidden="true">$</span><FillLine>{command}</FillLine></span>)}</span>
      <span className={styles.commandCaption}>{'{ CREATE. RUN. INSPECT. } _'}</span>
    </button>
    <span className={styles.copyCursor} ref={cursorRef} aria-hidden="true">{copyState === 'copied' ? 'Copied' : 'Copy'}</span>
    </div>
    {compact && <p className={styles.compactNote}>Optional local NestJS starter. These commands do not change the current Firebase backend.</p>}
    <div className={styles.quickNotes}><p>Requires Node.js and npm. Choose the CLI options appropriate for your project. These commands create an optional local starter and do not change the 4TECH backend.</p><a href="https://docs.nestjs.com/first-steps" target="_blank" rel="noopener noreferrer">NestJS setup guide<span className={styles.srOnly}> (opens in a new tab)</span></a></div>
    <p className={styles.clipboardStatus} role="status" aria-live="polite">{copyState === 'copied' ? 'Three commands copied to clipboard.' : copyState === 'error' ? 'Copy unavailable. Select the displayed commands and copy them manually.' : ''}</p>
  </section>;
}
