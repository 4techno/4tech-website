'use client';

import React from 'react';
import Link from 'next/link';
import NestNav from './nest-nav';
import ScrollWords from './scroll-words';

export default function NestHero() {
  return (
    <header className="sm:p-10 p-4">
      <div className="flex justify-center overflow-hidden relative pb-12 sm:pb-16 sm:rounded-[32px] rounded-[16px] xl:h-[91vh] min-h-[780px] xl:max-h-[920px] border border-white/10 shadow-2xl">
        {/* Background gradient from NestJS */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050303] via-[#780f20] to-[#050303]" />
        
        {/* Subtle radial illumination */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(229,35,32,0.22),transparent_75%)] pointer-events-none" />

        {/* Subtle engineering grid texture */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {/* Content Container */}
        <div className="container relative z-10 2xl:px-0 md:px-8 px-4 flex flex-col justify-between h-full">
          {/* Floating Island Navigation */}
          <NestNav />

          {/* Centered Hero Body */}
          <div className="centered text-center pt-8 sm:pt-14 flex flex-col items-center my-auto">
            <h1 className="lg:text-[6.5rem] lg:leading-[0.96] md:text-6xl text-4xl leading-[1.08] font-medium max-w-4xl self-center px-2 sm:px-0 text-white tracking-tight">
              <ScrollWords staggerMs={45}>
                Engineering hardware that shapes tomorrow.
              </ScrollWords>
            </h1>

            <p className="mt-6 sm:text-sm text-[0.82rem] font-light font-mono opacity-85 max-w-2xl sm:leading-[26px] leading-[22px] px-4 text-neutral-300">
              4TECH: Independent hardware practice developing high-frequency RF systems, embedded silicon, and robotics.
            </p>

            {/* Squircle Action Buttons (Zero pill buttons) */}
            <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/projects"
                className="btn bg-white rounded text-black font-bold pt-4 pb-4 px-8 sm:text-base text-[0.95rem] rounded-[20px] hover:scale-[0.98] transition-transform duration-100 active:scale-[0.95] shadow-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Explore Work</span>
              </Link>
              <Link
                href="/account"
                className="btn bg-white/10 rounded text-white font-bold pt-4 pb-4 px-8 sm:text-base text-[0.95rem] rounded-[20px] hover:scale-[0.98] hover:bg-white/15 transition-all duration-100 active:scale-[0.95] border border-white/15 inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Client Space</span>
              </Link>
            </div>
          </div>

          {/* Bottom Right Hardware Telemetry (Tabular, zero fake counters) */}
          <div className="w-full flex sm:justify-end justify-center pt-4 sm:pr-24">
            <div className="font-mono text-xs sm:text-sm text-neutral-400 space-y-1 sm:text-right text-center">
              <div>
                <span className="opacity-60">RF Bandwidth:</span>{' '}
                <span className="text-white font-medium">100 kHz - 6.0 GHz</span>
              </div>
              <div>
                <span className="opacity-60">Firmware Core:</span>{' '}
                <span className="text-white font-medium">FreeRTOS / STM32H7</span>
              </div>
              <div>
                <span className="opacity-60">PCB Standard:</span>{' '}
                <span className="text-white font-medium">4-Layer 50Ω Controlled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
