'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface CodeSnippet {
  tab: string;
  lines: Array<{
    num: number;
    tokens: Array<{ text: string; color: string }>;
  }>;
}

const SNIPPETS: CodeSnippet[] = [
  {
    tab: 'Bootstrap',
    lines: [
      {
        num: 1,
        tokens: [
          { text: 'import', color: '#ff5370' },
          { text: ' { ', color: '#ffffff' },
          { text: 'FirmwareCore', color: '#82aaff' },
          { text: ' } ', color: '#ffffff' },
          { text: 'from', color: '#ff5370' },
          { text: " '4tech/rtos-kernel'", color: '#c3e88d' },
          { text: ';', color: '#ffffff' },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: 'import', color: '#ff5370' },
          { text: ' { ', color: '#ffffff' },
          { text: 'RfFrontendModule', color: '#82aaff' },
          { text: ' } ', color: '#ffffff' },
          { text: 'from', color: '#ff5370' },
          { text: " './rf-subsystem.module'", color: '#c3e88d' },
          { text: ';', color: '#ffffff' },
        ],
      },
      {
        num: 3,
        tokens: [{ text: '', color: '#ffffff' }],
      },
      {
        num: 4,
        tokens: [
          { text: 'async', color: '#ff5370' },
          { text: ' function ', color: '#ff5370' },
          { text: 'bootstrap', color: '#82aaff' },
          { text: '() {', color: '#ffffff' },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: '  const ', color: '#ff5370' },
          { text: 'hw = ', color: '#ffffff' },
          { text: 'await ', color: '#ff5370' },
          { text: 'FirmwareCore.', color: '#ffffff' },
          { text: 'initialize', color: '#82aaff' },
          { text: '(RfFrontendModule);', color: '#ffffff' },
        ],
      },
      {
        num: 6,
        tokens: [
          { text: '  await ', color: '#ff5370' },
          { text: 'hw.', color: '#ffffff' },
          { text: 'enableDmaSampling', color: '#82aaff' },
          { text: '({ rate: 100 /* Hz */ });', color: '#f78c6c' },
        ],
      },
      {
        num: 7,
        tokens: [{ text: '}', color: '#ffffff' }],
      },
      {
        num: 8,
        tokens: [
          { text: 'bootstrap', color: '#82aaff' },
          { text: '();', color: '#ffffff' },
        ],
      },
    ],
  },
  {
    tab: 'Controller',
    lines: [
      {
        num: 1,
        tokens: [
          { text: '@ImpedanceController', color: '#ffcb6b' },
          { text: "('sub6ghz/patch-array')", color: '#c3e88d' },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: 'export class ', color: '#ff5370' },
          { text: 'RfPatchController', color: '#82aaff' },
          { text: ' {', color: '#ffffff' },
        ],
      },
      {
        num: 3,
        tokens: [
          { text: '  constructor(', color: '#ffffff' },
          { text: 'private readonly ', color: '#ff5370' },
          { text: 'vna: VnaBridgeService', color: '#82aaff' },
          { text: ') {}', color: '#ffffff' },
        ],
      },
      {
        num: 4,
        tokens: [{ text: '', color: '#ffffff' }],
      },
      {
        num: 5,
        tokens: [
          { text: '  @GetSweep(', color: '#ffcb6b' },
          { text: "'s11-return-loss'", color: '#c3e88d' },
          { text: ')', color: '#ffcb6b' },
        ],
      },
      {
        num: 6,
        tokens: [
          { text: '  async ', color: '#ff5370' },
          { text: 'getReturnLoss', color: '#82aaff' },
          { text: '(): Promise<RfMetric> {', color: '#ffffff' },
        ],
      },
      {
        num: 7,
        tokens: [
          { text: '    return ', color: '#ff5370' },
          { text: 'this.vna.', color: '#ffffff' },
          { text: 'measureS11', color: '#82aaff' },
          { text: '(2.442e9); // -28.94 dB', color: '#546e7a' },
        ],
      },
      {
        num: 8,
        tokens: [
          { text: '  }', color: '#ffffff' },
        ],
      },
      {
        num: 9,
        tokens: [{ text: '}', color: '#ffffff' }],
      },
    ],
  },
  {
    tab: 'Module',
    lines: [
      {
        num: 1,
        tokens: [
          { text: 'import', color: '#ff5370' },
          { text: ' { Module } ', color: '#ffffff' },
          { text: 'from', color: '#ff5370' },
          { text: " '4tech/hardware-di'", color: '#c3e88d' },
          { text: ';', color: '#ffffff' },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: '@Module', color: '#ffcb6b' },
          { text: '({', color: '#ffffff' },
        ],
      },
      {
        num: 3,
        tokens: [
          { text: '  controllers: [', color: '#ffffff' },
          { text: 'RfPatchController', color: '#82aaff' },
          { text: '],', color: '#ffffff' },
        ],
      },
      {
        num: 4,
        tokens: [
          { text: '  providers: [', color: '#ffffff' },
          { text: 'VnaBridgeService', color: '#82aaff' },
          { text: ', ', color: '#ffffff' },
          { text: 'ImpedanceCalculator', color: '#82aaff' },
          { text: '],', color: '#ffffff' },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: '  exports: [', color: '#ffffff' },
          { text: 'VnaBridgeService', color: '#82aaff' },
          { text: '],', color: '#ffffff' },
        ],
      },
      {
        num: 6,
        tokens: [{ text: '})', color: '#ffffff' }],
      },
      {
        num: 7,
        tokens: [
          { text: 'export class ', color: '#ff5370' },
          { text: 'RfSubsystemModule', color: '#82aaff' },
          { text: ' {}', color: '#ffffff' },
        ],
      },
    ],
  },
];

export default function NestWorkbench() {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  const snippet = SNIPPETS[activeTab];

  const handleCopy = () => {
    const rawText = snippet.lines
      .map((l) => l.tokens.map((t) => t.text).join(''))
      .join('\n');
    navigator.clipboard.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="workbench" className="sm:p-10 p-4 py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Split Grid matching NestJS Reference Photo 5 */}
        <div className="grid lg:grid-cols-2 grid-cols-1 gap-12 lg:gap-16 items-center">
          {/* Left Column: Kicker, Big Headline, and Squircle CTA */}
          <div>
            <div className="mb-4 font-mono text-xs uppercase tracking-widest text-[#9B9A9A]">
              {'{ SYNTAX } _'}
            </div>

            <h2 className="lg:text-6xl md:text-5xl text-3xl font-medium tracking-tight text-white mb-6 leading-[1.1]">
              Build your hardware with most elegant and intuitive engineering.
            </h2>

            <p className="font-mono text-sm leading-relaxed text-neutral-400 font-light mb-10 max-w-lg">
              Deterministic RTOS execution, 50-ohm microstrip impedance guarantees, and hardware dependency injection. Designed to make high-reliability physical systems robust and maintainable.
            </p>

            <div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-[16px] bg-[#141416] hover:bg-[#1f1f23] text-white font-semibold text-sm border border-white/10 hover:border-white/20 transition-all cursor-pointer shadow-lg active:scale-[0.98]"
              >
                <span>Official documentation</span>
                <svg className="w-4 h-4 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right Column: Code Editor with Ambient Red Glow */}
          <div className="relative">
            {/* Ambient Red Glow behind editor matching NestJS */}
            <div className="absolute -inset-4 bg-[radial-gradient(ellipse_at_center,rgba(229,35,32,0.18),transparent_70%)] pointer-events-none" />

            {/* Dark Bezel Card */}
            <div className="relative z-10 bg-[#0d0d10] rounded-[24px] sm:rounded-[30px] border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden">
              {/* Header Tabs */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#121216]">
                <div className="flex gap-2">
                  {SNIPPETS.map((item, idx) => (
                    <button
                      key={item.tab}
                      type="button"
                      onClick={() => setActiveTab(idx)}
                      className={`px-4 py-2 rounded-[12px] font-mono text-xs cursor-pointer transition-colors ${
                        activeTab === idx
                          ? 'bg-white/15 text-white font-semibold'
                          : 'text-neutral-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {item.tab}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-[10px] bg-white/5 hover:bg-white/15 text-xs font-mono text-neutral-300 border border-white/10 flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Code Body with Line Numbers */}
              <div className="p-6 sm:p-8 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed bg-[#09090b]">
                <div className="table w-full">
                  {snippet.lines.map((line) => (
                    <div key={line.num} className="table-row">
                      <span className="table-cell select-none pr-6 text-neutral-600 text-right w-6 font-mono text-xs">
                        {line.num}
                      </span>
                      <span className="table-cell whitespace-pre font-mono text-xs sm:text-sm">
                        {line.tokens.map((token, tIdx) => (
                          <span key={tIdx} style={{ color: token.color }}>
                            {token.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
