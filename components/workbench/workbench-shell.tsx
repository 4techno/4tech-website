import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './workbench.module.css';

const tools = [
  { slug: 'observe', name: 'Observe', label: 'MEASUREMENT ANALYSIS' },
  { slug: 'devtools', name: 'Devtools', label: 'SYSTEM ARCHITECTURE' },
  { slug: 'deploy', name: 'Deploy, mau!', label: 'RELEASE HANDOVER' },
];

export function WorkbenchShell({ current, title, description, children }: { current?: string; title: string; description: string; children: ReactNode }) {
  return <main id="main" className={`nest-home ${styles.page}`}>
    <header className={styles.heading}><Link className={styles.breadcrumb} href="/tools">4TECH / ENGINEERING WORKSPACE</Link><h1>{title}</h1><p>{description}</p></header>
    <nav className={styles.toolNav} aria-label="Engineering tools">{tools.map(tool => <Link href={`/tools/${tool.slug}`} key={tool.slug} aria-current={current === tool.slug ? 'page' : undefined}><span>{tool.label}</span>{tool.name}</Link>)}</nav>
    {children}
  </main>;
}

export function ToolsIndex() {
  return <WorkbenchShell title="From a measurement to a release." description="Three focused workspaces for inspecting test data, describing connected systems and preparing a documented handover.">
    <section className={styles.toolCards} aria-label="Available tools">
      <article><span className={styles.kicker}>01 / OBSERVE</span><h2>Read the signal.</h2><p>Import a measurement CSV, inspect the trace and calculate real summary statistics. Your file stays in the browser unless you choose to save it.</p><Link className={styles.primary} href="/tools/observe">Open Observe</Link></article>
      <article><span className={styles.kicker}>02 / DEVTOOLS</span><h2>Connect the system.</h2><p>Describe components and communication paths in JSON. Validate the graph, inspect the diagram and export a typed system contract.</p><Link className={styles.primary} href="/tools/devtools">Open Devtools</Link></article>
      <article><span className={styles.kicker}>03 / DEPLOY, MAU!</span><h2>Prepare the handover.</h2><p>Record scope, validation, security and delivery checks. Export a release manifest after reviewing the required gates.</p><Link className={styles.primary} href="/tools/deploy">Open release workspace</Link></article>
    </section>
    <aside className={styles.notice}>These tools run locally in your browser. Optional account storage uses your verified 4TECH account. The release workspace documents readiness; it does not provision servers or publish a website.</aside>
    <Link className={styles.textLink} href="/docs">Read the tool documentation</Link>
  </WorkbenchShell>;
}
