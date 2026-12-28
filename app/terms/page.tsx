import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/config';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Terms of service, engineering scope engagement, deliverables, and customer account usage for 4TECH Engineering.',
  alternates: { canonical: '/terms' },
};

const termsSections = [
  {
    title: '1. Engineering Scopes & Engagements',
    text: 'All hardware engineering, firmware development, PCB schematic design, and RF prototyping scopes conducted by 4TECH Engineering are governed by confirmed technical requirements. Submitting an inquiry, project brief, or idea studio worksheet initiates a technical review and does not constitute a binding contract, quotation, or delivery commitment until formally approved in writing.',
  },
  {
    title: '2. Prototyping, Schematics & Physical Assemblies',
    text: 'Hardware designs and firmware prototypes are supplied for validation, developmental evaluation, and laboratory testing. Real-world physical performance metrics, including RF radiation patterns, impedance matching, thermal dissipation, and battery life, are subject to component manufacturing tolerances, PCB substrate properties, and environmental conditions.',
  },
  {
    title: '3. Intellectual Property Rights',
    text: 'Client commissioned work retains client ownership of custom hardware schematics, PCB layouts, and project-specific firmware upon settlement of agreed project milestones. 4TECH Engineering retains all rights to its pre-existing core firmware libraries, internal test benches, hardware development tooling, and reusable architecture modules.',
  },
  {
    title: '4. Client Account Space & Data Integrity',
    text: 'Authorized clients are responsible for maintaining confidentiality of their account credentials. Technical briefs, test documentation, and quotation attachments stored within the client workspace must not contain unlawful material, malicious code, or unreviewed third-party trade secrets.',
  },
  {
    title: '5. Limitation of Liability',
    text: '4TECH Engineering delivers engineering services and prototypes adhering to high industry craftsmanship and laboratory standards. Prototypes, developmental boards, and experimental firmware are not certified for life-critical, medical life-support, or aerospace mission applications unless an explicit qualification protocol is specified and certified.',
  },
  {
    title: '6. Modifications & Governing Law',
    text: 'These terms are governed by the applicable laws of India. 4TECH Engineering reserves the right to update these terms to reflect evolving technical capabilities, regulatory requirements, and security enhancements.',
  },
];

export default function TermsPage() {
  return (
    <main id="main" className="container-shell pb-24 pt-32 sm:pb-32 sm:pt-40">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-neutral-400 transition-colors hover:text-white">
          <span aria-hidden="true">&larr; </span>Back to 4TECH
        </Link>
        <p className="section-kicker mb-5 mt-10">Engineering Engagement Framework</p>
        <h1 className="text-4xl font-medium tracking-tight sm:text-6xl text-white">Terms and conditions.</h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-400">
          The legal framework governing engineering scopes, hardware prototyping, and customer workspace access.
        </p>
        <p className="mt-4 text-xs font-mono text-neutral-500">Effective date: 10 October 2026</p>

        <div className="mt-12 space-y-9 border-t border-white/10 pt-10">
          {termsSections.map((section, index) => (
            <section key={section.title} aria-labelledby={`term-${index}`}>
              <h2 id={`term-${index}`} className="text-xl font-medium tracking-tight text-white">
                {section.title}
              </h2>
              <p className="mt-3 text-base leading-8 text-neutral-400">{section.text}</p>
            </section>
          ))}

          <section aria-labelledby="terms-contact" className="border-t border-white/10 pt-8">
            <h2 id="terms-contact" className="text-xl font-medium tracking-tight text-white">
              Legal and Engineering Contact
            </h2>
            <p className="mt-3 text-base leading-8 text-neutral-400">
              4TECH Engineering Practice<br />
              {siteConfig.contacts.location}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a className="button-secondary" href={`mailto:${siteConfig.contacts.email}`}>
                Email 4TECH
              </a>
              <a
                className="button-secondary"
                href={siteConfig.contacts.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp Direct
              </a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
