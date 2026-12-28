import React from 'react';

const SERVICES = [
  {
    num: '01',
    title: 'Providing technical guidance & architectural reviews',
    desc: 'Deep verification of power distribution trees, microstrip trace routing, and signal integrity prior to physical fabrication.',
    icon: (
      <svg className="w-8 h-8 text-white mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
        <path d="M6 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
        <path d="M6 18V8a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-4" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'Mentoring engineering teams & prototype support',
    desc: 'Fine-pitch 0402 SMD assembly procedures, controlled multi-zone reflow profiling, and optical solder joint inspections.',
    icon: (
      <svg className="w-8 h-8 text-white mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="7" r="4" />
        <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
        <circle cx="19" cy="11" r="2" />
        <circle cx="5" cy="11" r="2" />
      </svg>
    ),
  },
  {
    num: '03',
    title: 'Advising best hardware practices & standards',
    desc: 'VNA S-parameter verification, RF return loss measurement, and 200 MHz oscilloscope bus timing validation.',
    icon: (
      <svg className="w-8 h-8 text-white mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <path d="m3 14 2 2 4-4" />
      </svg>
    ),
  },
  {
    num: '04',
    title: 'Addressing security & hardware integrity',
    desc: 'Secure boot configuration, flash memory encryption keys, and hardware bus anti-tamper lines.',
    icon: (
      <svg className="w-8 h-8 text-white mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    num: '05',
    title: 'Performing in-depth schematic & code reviews',
    desc: 'Design rule checks against fabrication plant capabilities to prevent micro-shorting and drill misalignments.',
    icon: (
      <svg className="w-8 h-8 text-white mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m10 10-2 2 2 2" />
        <path d="m14 10 2 2-2 2" />
      </svg>
    ),
  },
  {
    num: '06',
    title: 'Long-term support & hardware lifecycle upgrades',
    desc: 'Pin-compatible component migration pathways and second-source procurement planning for industrial continuity.',
    icon: (
      <svg className="w-8 h-8 text-white mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </svg>
    ),
  },
];

export default function NestServices() {
  return (
    <section id="protocols" className="sm:p-10 p-4 py-20 relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 font-mono text-xs uppercase tracking-widest text-[#9B9A9A]">
          {'{ PROTOCOLS _ }'}
        </div>

        <div className="grid lg:grid-cols-2 grid-cols-1 gap-8 mb-16 items-start">
          <h2 className="lg:text-5xl md:text-4xl text-3xl font-medium tracking-tight text-white leading-tight">
            Scale your hardware development with verified laboratory protocols.
          </h2>
          <div className="bg-[#111113] p-6 rounded-[20px] border border-white/10 font-mono text-xs text-neutral-300 leading-relaxed font-light">
            &ldquo;Hardware development affords zero margin for untested assumptions. Every schematic, firmware loop, and impedance calculation undergoes systematic bench verification before entering field operations.&rdquo;
          </div>
        </div>

        {/* 3x2 Grid inside unified rounded chassis with divided borders (Matching Photo 1) */}
        <div className="border border-white/10 rounded-[28px] sm:rounded-[36px] bg-[#0c0c0e] overflow-hidden grid md:grid-cols-3 grid-cols-1 divide-y md:divide-y-0 divide-white/10">
          {SERVICES.map((s, idx) => (
            <div
              key={s.num}
              className={`p-8 sm:p-12 flex flex-col justify-between hover:bg-white/[0.02] transition-colors ${
                idx % 3 !== 2 ? 'md:border-r border-white/10' : ''
              } ${idx >= 3 ? 'md:border-t border-white/10' : ''}`}
            >
              <div>
                {s.icon}
                <h3 className="text-xl font-medium text-white mb-3 leading-snug">
                  {s.title}
                </h3>
              </div>
              <p className="font-mono text-xs text-neutral-400 leading-relaxed font-light mt-4">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
