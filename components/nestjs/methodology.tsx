import ScrollWords from './scroll-words';
import styles from './practice.module.css';
import ReactiveSurface from './reactive-surface';

const checks = [
  ['01 / Timing', 'Measure execution budgets', 'Record task timing, latency and the conditions of each test.'],
  ['02 / Faults', 'Design recovery paths', 'Review watchdogs, error handling and safe states before integration.'],
  ['03 / PCB', 'Document design rules', 'Agree the stackup, clearances and inspection criteria for each board.'],
];

export default function Methodology() {
  return (
    <section id="architecture" className={styles.section} aria-labelledby="architecture-title">
      <ReactiveSurface className={styles.method}>
        <div className={styles.torus} data-reactive-layer data-reactive-rotate="-10" aria-hidden="true"><svg viewBox="0 0 1000 1000" fill="none"><defs><linearGradient id="architecture-ring" x1="120" y1="40" x2="760" y2="900" gradientUnits="userSpaceOnUse"><stop stopColor="#680a21"/><stop offset=".38" stopColor="#fc4168"/><stop offset=".58" stopColor="#fff1f4"/><stop offset=".8" stopColor="#f14869"/><stop offset="1" stopColor="#2e0614"/></linearGradient></defs><path d="M240 170C405 28 472 17 654 120L821 252C872 294 888 352 900 464L914 602C922 681 876 735 789 799L615 927C472 1035 345 997 220 891L71 734C-28 631 26 540 86 420Z" pathLength="100"/><path d="M240 170C405 28 472 17 654 120L821 252C872 294 888 352 900 464L914 602C922 681 876 735 789 799L615 927C472 1035 345 997 220 891L71 734C-28 631 26 540 86 420Z" pathLength="100"/></svg></div>
        <div className={styles.methodCopy}>
          <p className={styles.kicker}>{'{ ARCHITECTURE _ }'}</p>
          <h2 id="architecture-title"><ScrollWords>Built for teams that can&apos;t afford mistakes</ScrollWords></h2>
          <span className={styles.quote} aria-hidden="true">“</span>
          <p>Define what a system must do. Make its interfaces explicit. Test the assumptions that matter. We bring firmware, electronics and mechanical design into one reviewable engineering process.</p>
        </div>
        <div className={styles.checks}>
          {checks.map(([tag, title, description]) => <article key={tag}><span>{tag}</span><h3>{title}</h3><p>{description}</p></article>)}
        </div>
        <p className={styles.methodNote}>Verification is specific to each build. Test reports and applicable standards are agreed in the project scope.</p>
      </ReactiveSurface>
    </section>
  );
}
