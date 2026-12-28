'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import ScrollWords from './scroll-words';
import styles from './practice.module.css';
import deck from './learning-deck.module.css';

const courses = [
  { title: 'Fundamentals', color: '#e52320', dark: '#780f20', lessons: 80, hours: '5', index: '01', topics: 'Circuit reasoning, interfaces and firmware structure. Build the vocabulary to describe a complete system.' },
  { title: 'Microservices', color: '#0284c7', dark: '#073655', lessons: 64, hours: '6', index: '02', topics: 'Service boundaries, message contracts and telemetry ingestion for connected hardware.' },
  { title: 'Authentication & Authorization', color: '#7920cd', dark: '#3c1758', lessons: 42, hours: '4', index: '03', topics: 'Identity, role boundaries and access rules for device platforms and customer workspaces.' },
  { title: 'Advanced Architecture', color: '#991b1b', dark: '#450a0a', lessons: 56, hours: '5.5', index: '04', topics: 'Hardware and software interfaces, failure analysis and testable system boundaries.' },
  { title: 'System Security', color: '#475569', dark: '#1e293b', lessons: 38, hours: '3.5', index: '05', topics: 'Threat modelling, firmware update paths and a practical review of device and application security.' },
];

function MetaIcon({ clock = false }: { clock?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="12" cy="12" r="9" />{clock ? <path d="M12 6v6l4 2" /> : <path d="m10 8 6 4-6 4Z" />}</svg>;
}

export default function LearningDeck() {
  const [selected, setSelected] = useState(0);
  return <section id="capabilities" className={styles.section} aria-labelledby="learning-title">
    <p className={styles.kicker}>{'{ CAPABILITIES / LEARNING _ }'}</p>
    <div className={styles.sectionHeader}>
      <h2 id="learning-title"><ScrollWords>Understand the parts. Engineer the system.</ScrollWords></h2>
      <p>A proposed learning programme across software architecture and connected hardware. Explore each outline, then discuss the training your team needs.</p>
    </div>
    <div className={deck.stage} role="group" aria-label="Proposed course outlines">
      <div className={deck.glow} aria-hidden="true" />
      <div className={deck.cards}>
        {courses.map((course, index) => <button key={course.title} type="button" className={deck.card} onClick={() => setSelected(index)} aria-pressed={selected === index} aria-controls="course-outline" style={{ '--x': `${(2 - index) * 172}px`, '--y': `${-index * 6}px`, '--angle': `${4 - index * 3}deg`, '--layer': 6 - index, '--card-color': course.color, '--card-dark': course.dark } as CSSProperties}>
          <span className={deck.cover}><span className={deck.coverIndex}>{course.index} / 4TECH</span><svg className={deck.coverArt} viewBox="0 0 160 160" fill="none" stroke="currentColor" strokeWidth=".7" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <rect key={i} x={25 + i * 6} y={25 + i * 6} width={110 - i * 12} height={110 - i * 12} rx="3" transform={`rotate(${i * 7} 80 80)`} />)}</svg><span className={deck.courseTitle}>{course.title}</span></span>
          <span className={deck.metadata}><span><MetaIcon />{course.lessons} lessons</span><span><MetaIcon clock />{course.hours} hours</span><small>Proposed curriculum</small></span>
        </button>)}
      </div>
    </div>
    <div id="course-outline" className={deck.outline} aria-live="polite">
      <span className={deck.outlineNumber}>{courses[selected].index} / 05</span>
      <div><h3>{courses[selected].title}</h3><p>{courses[selected].topics}</p></div>
      <Link href="/account" className={styles.secondary}>Discuss training</Link>
    </div>
    <div className={styles.sectionFooter}><p>Lesson totals and durations are planning targets. Course delivery is subject to an agreed training scope.</p><Link href="/projects">Explore engineering projects</Link></div>
  </section>;
}
