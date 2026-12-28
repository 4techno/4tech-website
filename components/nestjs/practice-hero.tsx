import Link from 'next/link';
import NestNav from './nest-nav';
import ScrollWords from './scroll-words';
import styles from './practice.module.css';
import ReactiveSurface from './reactive-surface';

export default function PracticeHero() {
  return (
    <header className={styles.heroOuter}>
      <ReactiveSurface className={styles.hero}>
        <div className={styles.heroAtmosphere} data-reactive-layer aria-hidden="true" />
        <div className={styles.heroNav}><NestNav /></div>
        <div className={styles.heroBody}>
          <p className={styles.kicker}><span className={styles.signal} /> Independent engineering practice</p>
          <h1><ScrollWords staggerMs={65}>Engineering hardware that shapes tomorrow.</ScrollWords></h1>
          <p className={styles.heroDescription}>Embedded control, RF instrumentation and robotic systems. From the first schematic to a prototype you can inspect, measure and improve.</p>
          <div className={styles.actions}>
            <Link href="/projects" className={styles.primary}>Explore Work</Link>
            <Link href="/account" className={styles.secondary}>Client Space</Link>
          </div>
        </div>
        <div className={styles.heroFoot}>
          <a href="#capabilities" className={styles.scrollLink}>Explore the practice <span aria-hidden="true">↓</span></a>
          <div className={styles.specs}>
            <p>Illustrative project configuration</p>
            <dl>
              <div><dt>RF bandwidth</dt><dd>100 kHz - 6.0 GHz</dd></div>
              <div><dt>Firmware core</dt><dd>FreeRTOS / STM32H7</dd></div>
              <div><dt>PCB target</dt><dd>4-layer, 50 Ω controlled</dd></div>
            </dl>
            <small>Final specifications depend on the project and validation.</small>
          </div>
        </div>
      </ReactiveSurface>
    </header>
  );
}
