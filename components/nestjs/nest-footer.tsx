'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/config';
import styles from './nest-shell.module.css';
import Brand from './brand';
import { QuickStart } from './engineering-sections';
import SocialLinks from '@/components/social-links';

// A subscription service must persist the address before acknowledging it.
// The static site never treats a generic HTTP 200 response as a subscription.
const newsletterEndpoint = process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT?.trim();

export default function NestFooter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newsletterEndpoint || loading) return;
    setLoading(true);
    setError('');
    setStatus('');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(newsletterEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
        signal: controller.signal,
      });
      const result: unknown = await response.json();
      if (!response.ok || !result || typeof result !== 'object' || !('status' in result)) {
        throw new Error('Newsletter signup is unavailable. Please try again later.');
      }
      if (result.status === 'confirmation_required') {
        setStatus('Check your inbox to confirm your subscription.');
      } else if (result.status === 'subscribed') {
        setStatus('You are subscribed to 4TECH engineering updates.');
      } else {
        throw new Error('Your subscription could not be confirmed. Please try again later.');
      }
      setEmail('');
    } catch {
      setError('We could not confirm your subscription. Please try again later or contact the studio.');
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.footerFrame}>
        <QuickStart compact />
        <div className={styles.footerGrid}>
          {newsletterEndpoint ? <section className={styles.newsletter} aria-labelledby="newsletter-title">
            <h3 id="newsletter-title">Lab notes, in your inbox.</h3>
            <p>Subscribe to technical updates. Unsubscribe at any time.</p>
            <form className={styles.newsletterForm} onSubmit={subscribe}>
              <label htmlFor="nest-newsletter-email">Email address</label>
              <div className={styles.newsletterControls}>
                <input id="nest-newsletter-email" type="email" name="email" autoComplete="email" inputMode="email" placeholder="you@company.com" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} disabled={loading || !newsletterEndpoint} aria-describedby="nest-newsletter-note" />
                <button className={styles.primaryButton} type="submit" disabled={loading || !newsletterEndpoint}>{loading ? 'Submitting...' : 'Subscribe'}</button>
              </div>
              <p id="nest-newsletter-note" className={styles.smallPrint}>{newsletterEndpoint ? <>By subscribing, you agree to our <Link href="/privacy">Privacy Policy</Link>.</> : <>Newsletter signup is not open yet. <a href={'mailto:' + siteConfig.contacts.email}>Contact the studio</a> for project enquiries.</>}</p>
              {status && <p className={styles.formStatus} role="status">{status}</p>}
              {error && <p className={styles.formError} role="alert">{error}</p>}
            </form>
          </section> : <section className={styles.footerContact} aria-labelledby="footer-contact-title"><p className={styles.kicker}>WORK WITH 4TECH</p><h3 id="footer-contact-title">Start with a clear brief.</h3><p>Define the system, the constraints and the result you need.</p><Link href="/ideas#engineering-assistant">Plan with Idea Studio</Link><a href={'mailto:' + siteConfig.contacts.email}>Email the studio</a></section>}
          <nav className={styles.footerLinks} aria-label="Footer navigation">
            <div><h3>Practice</h3><Link href="/#capabilities">Capabilities</Link><Link href="/projects">Projects</Link><Link href="/team">Team</Link><Link href="/#contact">Contact</Link></div>
            <div><h3>Resources</h3><Link href="/ideas">Idea Studio</Link><Link href="/docs">Documentation</Link><Link href="/account">Client Space</Link><Link href="/owner">Owner workspace</Link></div>
            <div><h3>Tools</h3><Link href="/tools/observe">Observe</Link><Link href="/tools/devtools">Devtools</Link><Link href="/tools/deploy">Deploy, mau!</Link><Link href="/tools">All tools</Link></div>
          </nav>
        </div>
        <div className={styles.footerConnect}><span>Connect with the studio</span><SocialLinks label="4TECH contact and social profiles" /></div>
        <div className={styles.footerBottom}>
          <Link href="/" className={styles.brandLink} aria-label="4TECH home"><Brand /></Link>
          <p>© {new Date().getFullYear()} 4TECH. All rights reserved.</p>
          <div><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms &amp; Conditions</Link></div>
        </div>
      </div>
    </footer>
  );
}
