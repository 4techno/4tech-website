'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ScrollWords from './scroll-words';

interface CourseDeckCard {
  id: string;
  title: string;
  gradient: string;
  borderGlow: string;
  lessons: string;
  duration: string;
  rotateDeg: number;
  translateX: number;
  translateY: number;
  zIndex: number;
}

const DECK_CARDS: CourseDeckCard[] = [
  {
    id: 'fundamentals',
    title: 'Fundamentals',
    gradient: 'linear-gradient(200deg, #e52320 0%, #780f20 40%, #050303 75%)',
    borderGlow: 'rgba(229, 35, 32, 0.4)',
    lessons: '80 lessons',
    duration: '5 hours',
    rotateDeg: 4,
    translateX: 320,
    translateY: 0,
    zIndex: 25,
  },
  {
    id: 'microservices',
    title: 'Microservices',
    gradient: 'linear-gradient(200deg, #0284c7 0%, #0369a1 40%, #050303 75%)',
    borderGlow: 'rgba(2, 132, 199, 0.4)',
    lessons: '64 lessons',
    duration: '6 hours',
    rotateDeg: 1,
    translateX: 160,
    translateY: -8,
    zIndex: 20,
  },
  {
    id: 'auth',
    title: 'Authentication & Authorization',
    gradient: 'linear-gradient(200deg, #7920cd 0%, #4c1d95 40%, #050303 75%)',
    borderGlow: 'rgba(121, 32, 205, 0.4)',
    lessons: '42 lessons',
    duration: '4 hours',
    rotateDeg: -2,
    translateX: 0,
    translateY: -16,
    zIndex: 15,
  },
  {
    id: 'architecture',
    title: 'Advanced Architecture',
    gradient: 'linear-gradient(200deg, #991b1b 0%, #450a0a 40%, #050303 75%)',
    borderGlow: 'rgba(153, 27, 27, 0.4)',
    lessons: '56 lessons',
    duration: '5.5 hours',
    rotateDeg: -5,
    translateX: -160,
    translateY: -22,
    zIndex: 10,
  },
  {
    id: 'security',
    title: 'System Security',
    gradient: 'linear-gradient(200deg, #475569 0%, #1e293b 40%, #050303 75%)',
    borderGlow: 'rgba(71, 85, 105, 0.4)',
    lessons: '38 lessons',
    duration: '3.5 hours',
    rotateDeg: -8,
    translateX: -320,
    translateY: -26,
    zIndex: 5,
  },
];

export default function NestFeatures() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <section id="capabilities" className="sm:p-10 p-4 py-24 relative overflow-hidden bg-[#050303]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="mb-6 font-mono text-xs uppercase tracking-widest text-[#9B9A9A]">
          {'{ COURSES _ }'}
        </div>

        <div className="grid lg:grid-cols-2 grid-cols-1 gap-8 mb-20 items-start">
          <h2 className="lg:text-5xl md:text-4xl text-3xl font-medium tracking-tight text-white leading-tight">
            <ScrollWords>
              4TECH is an independent engineering practice designed to build mission-critical systems.
            </ScrollWords>
          </h2>
          <p className="font-mono text-sm leading-relaxed text-neutral-400 font-light lg:pt-2">
            Built on high-speed silicon, microwave RF, and precision mechanics, 4TECH integrates physical modeling with rapid laboratory prototyping.
          </p>
        </div>

        {/* =========================================================================
            FANNED 5-CARD DECK (MATCHING NESTJS COURSES EXACT REFERENCE)
            ========================================================================= */}
        <div className="mb-32 relative">
          {/* Desktop Cascading Fanned Cards Deck (md and up) */}
          <div className="hidden md:flex justify-center items-center py-16 relative min-h-[460px] overflow-visible">
            {/* Ambient Radial Backlight Glow */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-80 bg-[radial-gradient(ellipse_at_center,rgba(229,35,32,0.14),transparent_65%)] pointer-events-none" />

            <div className="relative w-[880px] h-[340px] flex items-center justify-center">
              {DECK_CARDS.map((card) => {
                const isHovered = hoveredCard === card.id;

                return (
                  <div
                    key={card.id}
                    onMouseEnter={() => setHoveredCard(card.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                    style={{
                      transform: isHovered
                        ? `translateX(${card.translateX}px) translateY(${card.translateY - 24}px) rotate(0deg) scale(1.05)`
                        : `translateX(${card.translateX}px) translateY(${card.translateY}px) rotate(${card.rotateDeg}deg)`,
                      zIndex: isHovered ? 40 : card.zIndex,
                      transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease',
                    }}
                    className="absolute w-[240px] min-h-[320px] rounded-[24px] border border-white/20 bg-[#0c0c0e] p-2 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.85)] cursor-pointer hover:border-white/40 group overflow-hidden"
                  >
                    {/* Top Segment: Gradient Pill with Centered Bold Title */}
                    <div
                      className="p-5 rounded-[20px] text-white min-h-[190px] border border-white/20 relative overflow-hidden flex flex-col items-center justify-center text-center shadow-inner"
                      style={{ background: card.gradient }}
                    >
                      {/* Noise Texture Overlay */}
                      <div
                        className="absolute inset-0 pointer-events-none opacity-20"
                        style={{
                          backgroundImage:
                            'radial-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 0)',
                          backgroundSize: '12px 12px',
                        }}
                      />

                      <h3 className="text-[22px] font-medium leading-[1.3] text-center tracking-tight text-white relative z-10 px-2">
                        {card.title}
                      </h3>
                    </div>

                    {/* Bottom Segment: Monospace Metadata with Play & Clock SVG Icons */}
                    <div
                      className="my-3 font-mono text-[#9B9A9A] text-xs px-5 py-2 leading-7 relative overflow-hidden rounded-[16px]"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
                        backgroundSize: '30px 30px',
                      }}
                    >
                      {/* Row 1: Play circle + lesson count */}
                      <div className="flex items-center gap-2.5">
                        <svg
                          className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-colors"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
                        </svg>
                        <span>{card.lessons}</span>
                      </div>

                      {/* Row 2: Clock circle + duration */}
                      <div className="flex items-center gap-2.5">
                        <svg
                          className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-colors"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>{card.duration}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Horizontal Snap Deck (sm and down) */}
          <div className="md:hidden flex gap-4 overflow-x-auto pb-6 px-4 snap-x snap-mandatory scrollbar-none">
            {DECK_CARDS.map((card) => (
              <div
                key={card.id}
                className="snap-center flex-shrink-0 w-[240px] min-h-[310px] rounded-[24px] border border-white/20 bg-[#0c0c0e] p-2 flex flex-col justify-between shadow-xl"
              >
                <div
                  className="p-5 rounded-[20px] text-white min-h-[180px] border border-white/20 relative overflow-hidden flex flex-col items-center justify-center text-center"
                  style={{ background: card.gradient }}
                >
                  <h3 className="text-xl font-medium leading-[1.3] text-center text-white">
                    {card.title}
                  </h3>
                </div>
                <div className="my-2 font-mono text-[#9B9A9A] text-xs px-4 py-2 leading-6">
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
                    </svg>
                    <span>{card.lessons}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>{card.duration}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================================================
            METHODOLOGY / ARCHITECTURE SHOWCASE (MATCHING NESTJS REFERENCE EXACTLY)
            Replaces the 4 domain cards with the exact quote layout + glowing red ring
            ========================================================================= */}
        <div className="relative rounded-[36px] bg-[#0b0b0b] border border-white/10 p-8 sm:p-14 lg:p-20 overflow-hidden">
          {/* Glowing Red Torus / Smoke Light Ring on the Right Side (Matching Reference) */}
          <div className="absolute right-[-100px] lg:right-[-60px] top-1/2 -translate-y-1/2 w-[340px] lg:w-[480px] h-[340px] lg:h-[480px] pointer-events-none z-0">
            {/* Outer blur glow */}
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(229,35,32,0.45)_0%,rgba(120,15,32,0.25)_45%,transparent_70%)] blur-3xl opacity-80" />
            {/* Glowing red torus ring */}
            <div className="absolute inset-8 rounded-full border-[28px] border-[#e52320]/30 blur-xl animate-pulse" style={{ animationDuration: '6s' }} />
            <div className="absolute inset-16 rounded-full border-[12px] border-[#e52320]/50 blur-md" />
          </div>

          <div className="relative z-10 max-w-4xl">
            {/* Kicker */}
            <div className="mb-8 font-mono text-xs uppercase tracking-widest text-[#9B9A9A]">
              {'{ ARCHITECTURE _ }'}
            </div>

            {/* Giant Headline */}
            <h2 className="lg:text-7xl md:text-6xl text-4xl font-medium tracking-tight text-white leading-[1.05] mb-12">
              <ScrollWords>
                Built for teams that can&apos;t afford mistakes
              </ScrollWords>
            </h2>

            {/* Giant Decorative Quote Mark */}
            <div className="text-6xl lg:text-7xl font-serif text-[#e52320] leading-none mb-6 opacity-90 select-none">
              &ldquo;
            </div>

            {/* Rich Engineering Body Copy */}
            <p className="font-mono text-base sm:text-lg text-neutral-300 font-light leading-relaxed mb-10 max-w-3xl">
              When developing mission-critical hardware, it is crucial to build on top of deterministic, testable, and verified physical architectures. 4TECH provides an uncompromising laboratory standard across high-speed silicon, microwave RF, and precision mechanics.
            </p>

            {/* Architectural Verification Badges */}
            <div className="pt-8 border-t border-white/10 grid sm:grid-cols-3 grid-cols-1 gap-6 font-mono text-xs text-neutral-400">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#e52320]" />
                <span className="text-white font-medium">100% Deterministic Timing</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#e52320]" />
                <span className="text-white font-medium">Zero HardFault Guarantee</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#e52320]" />
                <span className="text-white font-medium">IPC-2221 Class 3 Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
