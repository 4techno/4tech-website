'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { openCommandPalette } from '@/components/command-palette';
import styles from './nest-shell.module.css';
import Brand from './brand';

const navigation = [
  ['Capabilities', '/#capabilities'],
  ['Tools', '/#tools'],
  ['Projects', '/#projects'],
  ['Docs', '/#docs'],
  ['Contact', '/#contact'],
] as const;

export default function NestNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog?.showModal();
    const desktop = window.matchMedia('(min-width: 1100px)');
    const closeOnDesktop = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const close = () => setMobileOpen(false);

  return (
    <>
      <div className={styles.navWrap}>
        <div className={styles.navIsland}>
          <Link href="/" className={styles.brandLink} aria-label="4TECH home"><Brand /></Link>
          <nav className={styles.desktopNav} aria-label="Main navigation">
            {navigation.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
          </nav>
          <div className={styles.navActions}>
            <button type="button" className={styles.searchButton} onClick={openCommandPalette} aria-label="Search pages and projects">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg>
            </button>
            <Link href="/account" className={styles.clientButton}>Client Space</Link>
            <button type="button" className={styles.menuButton} aria-label="Open navigation menu" aria-expanded={mobileOpen} aria-controls="nest-mobile-navigation" onClick={() => setMobileOpen(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
            </button>
          </div>
        </div>
      </div>
      <dialog ref={dialogRef} id="nest-mobile-navigation" className={styles.mobileDialog} aria-labelledby="nest-navigation-title" onCancel={close} onClose={close}>
        <div className={styles.dialogHeader}>
          <Link href="/" aria-label="4TECH home" onClick={close}><Brand /></Link>
          <button type="button" className={styles.menuButton} onClick={close} aria-label="Close navigation menu" autoFocus>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg>
          </button>
        </div>
        <h2 className={styles.menuLabel} id="nest-navigation-title">Explore 4TECH</h2>
        <nav className={styles.mobileNav} aria-label="Mobile navigation">
          {navigation.map(([label, href], index) => <Link key={label} href={href} onClick={close}><span>{label}</span><span className={styles.menuIndex}>0{index + 1}</span></Link>)}
        </nav>
        <div className={styles.mobileSecondary}>
          <Link href="/account" className={styles.primaryButton} onClick={close}>Client Space</Link>
          <Link href="/ideas" onClick={close}>Idea Studio</Link>
          <Link href="/team" onClick={close}>Team</Link>
        </div>
        <p className={styles.dialogFootnote}>Hardware. Firmware. Systems.</p>
      </dialog>
    </>
  );
}
