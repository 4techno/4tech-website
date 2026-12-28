import React from 'react';

const STANDARDS = [
  { name: 'Altium Designer', label: 'ALTIUM DESIGNER' },
  { name: 'KiCad EDA', label: 'KICAD EDA' },
  { name: 'STMicroelectronics', label: 'STMICROELECTRONICS' },
  { name: 'Espressif Systems', label: 'ESPRESSIF' },
  { name: 'Texas Instruments', label: 'TEXAS INSTRUMENTS' },
  { name: 'Rohde & Schwarz', label: 'ROHDE & SCHWARZ' },
];

export default function NestPartners() {
  return (
    <section className="sm:px-10 px-4 py-12 border-b border-white/10">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6 opacity-60">
        {STANDARDS.map((s) => (
          <div
            key={s.name}
            className="flex items-center gap-2 font-mono text-xs tracking-wider text-neutral-400 hover:text-white transition-colors duration-200"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#e52320]" aria-hidden="true" />
            <span className="font-semibold">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
