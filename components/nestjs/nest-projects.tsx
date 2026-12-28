import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

const FEATURED_PROJECTS = [
  {
    id: 'antenna',
    title: 'Automated Antenna Radiation Pattern Measurement System',
    category: 'RF INSTRUMENTATION',
    image: '/assets/projects/antenna.webp',
    summary: 'Motorized angular scanning and AD8317 logarithmic detector data acquisition for RF pattern reconstruction.',
    specs: ['100 kHz - 6.0 GHz AD8317', 'NEMA17 / A4988 1.8° Steps', 'Polar Pattern CSV Export'],
  },
  {
    id: 'rf-direction-finder',
    title: 'Passive Sub-6 GHz RF Direction Finding Array',
    category: 'MICROWAVE & SDR',
    image: '/assets/projects/rf-direction-finder.webp',
    summary: 'Helical antenna array triangulation for passive signal acquisition and angular bearing calculation.',
    specs: ['Phase-Difference Triangulation', 'Quadrifilar Helical Elements', 'Deterministic RSSI Processing'],
  },
  {
    id: 'passive-rf-drone',
    title: 'Counter-UAS Passive RF Spectrum Surveillance',
    category: 'SIGNAL PROCESSING',
    image: '/assets/projects/passive-rf-drone.webp',
    summary: 'Continuous ISM band frequency monitoring and signal classification without active radio emissions.',
    specs: ['Zero Active Transmission (Silent)', 'Sub-6 GHz ISM Sweep', 'Real-Time Alert Logging'],
  },
  {
    id: 'robot-arm',
    title: 'Multi-Axis Kinematic Robotic Manipulator',
    category: 'KINEMATICS & CONTROL',
    image: '/assets/projects/robot-arm.webp',
    summary: 'Closed-loop brushless actuation, cycloidal planetary gearboxes, and deterministic CAN-FD bus motion control.',
    specs: ['FOC Brushless Actuation', 'Cycloidal Reduction', 'CAN-FD 5 Mbps Bus'],
  },
];

export default function NestProjects() {
  return (
    <section id="projects" className="sm:p-10 p-4 py-20 relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 font-mono text-xs uppercase tracking-widest text-[#9B9A9A]">
          {'{ HARDWARE _ }'}
        </div>

        <div className="grid lg:grid-cols-2 grid-cols-1 gap-8 mb-16 items-start">
          <h2 className="lg:text-5xl md:text-4xl text-3xl font-medium tracking-tight text-white leading-tight">
            Selected hardware deployments engineered for physical environments.
          </h2>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 lg:pt-2">
            <p className="font-mono text-sm leading-relaxed text-neutral-400 font-light">
              Real hardware prototypes constructed with controlled impedance, precision kinematics, and validated bench datasets.
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[16px] bg-white/10 hover:bg-white/15 text-xs font-mono text-white border border-white/15 transition-all shrink-0"
            >
              <span>All Projects &rarr;</span>
            </Link>
          </div>
        </div>

        {/* 2x2 Squircle Cards Grid */}
        <div className="grid md:grid-cols-2 grid-cols-1 gap-8">
          {FEATURED_PROJECTS.map((proj, idx) => (
            <div
              key={proj.id}
              className="bg-[#101013] rounded-[24px] sm:rounded-[32px] border border-white/10 overflow-hidden group hover:border-white/20 transition-all duration-200 flex flex-col justify-between"
            >
              {/* Image Frame */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/40">
                <Image
                  src={proj.image}
                  alt={proj.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101013] via-transparent to-transparent" />
                <div className="absolute top-4 left-4 font-mono text-[11px] px-3 py-1.5 rounded-[12px] bg-black/75 backdrop-blur-md text-white border border-white/15">
                  {proj.category}
                </div>
              </div>

              {/* Content Body */}
              <div className="p-8 sm:p-10 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-[#e52320] mb-3">
                    <span>HARDWARE 0{idx + 1}</span>
                    <span className="text-neutral-500 font-light">BENCH TESTED</span>
                  </div>

                  <h3 className="text-2xl font-medium text-white mb-3 leading-snug">
                    {proj.title}
                  </h3>

                  <p className="font-mono text-sm text-neutral-400 leading-relaxed font-light mb-6">
                    {proj.summary}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {proj.specs.map((spec) => (
                      <span
                        key={spec}
                        className="px-3 py-1.5 rounded-[10px] bg-white/5 border border-white/10 font-mono text-xs text-neutral-300"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
