import Link from 'next/link';
import Image from 'next/image';
import { featuredProjects } from '@/lib/projects';
import { getProjectMedia } from '@/lib/project-media';
import { siteConfig } from '@/config';
import ScrollWords from './scroll-words';
import styles from './practice.module.css';

const support = [
  { title: 'Technical guidance & architectural reviews', href: '/docs', label: 'Read our process', path: 'M5 19V7a3 3 0 0 1 6 0v10a3 3 0 0 0 6 0V5m-3 3 3-3 3 3M5 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z' },
  { title: 'Practical engineering mentorship', href: '/ideas', label: 'Develop an idea', path: 'M8 11a4 4 0 1 0 8 0 4 4 0 0 0-8 0Zm-4 9c0-5 16-5 16 0M3 6a12 12 0 0 1 18 0M3 14H1m22 0h-2' },
  { title: 'Design rules & implementation practices', href: '/docs', label: 'Explore documentation', path: 'M3 3h5v5H3zM13 5h8M3 16l2 2 4-5m4 2h8m-8 6h8' },
  { title: 'Security & performance reviews', href: '/tools/devtools', label: 'Validate a system', path: 'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4m-4 4v3' },
  { title: 'Firmware & interface documentation', href: '/tools/devtools', label: 'Open Devtools', path: 'M2 4h20v16H2zM8 9l-3 3 3 3m8-6 3 3-3 3m-3-8-2 10' },
  { title: 'Validation, release & handover support', href: '/tools/deploy', label: 'Plan a release', path: 'M4 13V9a8 8 0 0 1 16 0v4M2 12h4v7H2zM18 12h4v7h-4zM20 19c0 3-4 3-7 3' },
];

export default function PracticeIndex() {
  return <>
    <section id="projects" className={styles.section} aria-labelledby="practice-projects-title">
      <p className={styles.kicker}>{'{ SELECTED WORK _ }'}</p>
      <div className={styles.sectionHeader}><h2 id="practice-projects-title"><ScrollWords>From system questions to engineering work.</ScrollWords></h2><p>Explore the design decisions, project scope and available evidence behind RF instrumentation, robotics and embedded platforms.</p></div>
      <div className={styles.projectGrid}>{featuredProjects.slice(0, 3).map(project => {
        const media = getProjectMedia(project.id);
        return <article key={project.id} className={styles.project}>
          <Link className={styles.projectImage} href={`/projects/${project.id}`} aria-label={`View ${project.name}`}>{media && <Image src={media.src} alt={media.alt} fill sizes="(max-width:700px) 90vw, 30vw" />}</Link>
          <p>{project.category}</p><h3><Link href={`/projects/${project.id}`}>{project.name}</Link></h3><small>{project.short}</small><Link className={styles.textLink} href={`/projects/${project.id}`}>View project</Link>
        </article>;
      })}</div>
      <p className={styles.imageNote}>Representative photographs, not images of these 4TECH builds. Credits and evidence are available in each project.</p>
    </section>
    <section id="docs" className={`${styles.section} ${styles.supportSection}`} aria-labelledby="docs-title">
      <p className={styles.kicker}>{'{ DOCUMENTATION _ }'}</p>
      <h2 id="docs-title" className={styles.supportTitle}><ScrollWords>Engineering support, at every stage.</ScrollWords></h2>
      <div className={styles.supportGrid}>{support.map((item, index) => <Link href={item.href} key={item.title} className={styles.supportCell}>
        <svg width="30" height="30" viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.path}/></svg>
        <h3>{item.title}</h3><span>{item.label}<small>0{index + 1}</small></span>
      </Link>)}</div>
    </section>
    <section id="contact" className={styles.contact} aria-labelledby="contact-title"><div><p className={styles.kicker}>{'{ START A CONVERSATION _ }'}</p><h2 id="contact-title"><ScrollWords>What should your next system do?</ScrollWords></h2><p>Share the requirement, constraints and the outcome you need. We can define the scope and the questions to test together.</p></div><div className={styles.contactActions}><Link href="/account" className={styles.primary}>Start a project brief</Link><a href={`mailto:${siteConfig.contacts.email}`} className={styles.secondary}>Email the studio</a><a href={siteConfig.contacts.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.textLink}>Discuss on WhatsApp</a><p>Your account keeps project enquiries and their updates in one place.</p></div></section>
  </>;
}
