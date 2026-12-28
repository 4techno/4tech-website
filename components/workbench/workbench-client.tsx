'use client';

import dynamic from 'next/dynamic';
import styles from './workbench.module.css';

const loading = () => <p className={styles.notice} role="status">Preparing the workspace...</p>;
const Observe = dynamic(() => import('./observe-workspace'), { ssr: false, loading });
const Devtools = dynamic(() => import('./devtools-workspace'), { ssr: false, loading });
const Deploy = dynamic(() => import('./deploy-workspace'), { ssr: false, loading });

export default function WorkbenchClient({ kind }: { kind: 'observe' | 'devtools' | 'deploy' }) {
  return kind === 'observe' ? <Observe/> : kind === 'devtools' ? <Devtools/> : <Deploy/>;
}
