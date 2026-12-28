import styles from './nest-shell.module.css';

export default function Brand() {
  return <span className={styles.brand} aria-label="4TECH">
    <svg className={styles.brandMark} width="32" height="34" viewBox="0 0 34 36" fill="none" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d="M17 2h9v19h6v9h-6v4h-9v-4H2v-9L17 2Zm0 11-7 8h7v-8Z" clipRule="evenodd" />
    </svg>
    <span className={styles.brandWord} aria-hidden="true">TECH</span>
  </span>;
}
