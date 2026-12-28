'use client';

import React from 'react';
import ScrollWords from './scroll-words';

export default function NestMission() {
  return (
    <section className="sm:p-10 p-4 py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Large Rounded Wine-Red Card matching NestJS Reference Photo 6 */}
        <div className="relative rounded-[32px] sm:rounded-[44px] overflow-hidden border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.9)] bg-gradient-to-br from-[#800f1c] via-[#520911] to-[#1a0306] p-8 sm:p-14 lg:p-20">
          {/* Subtle noise/radial glow for depth */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_50%)] pointer-events-none" />
          <div className="absolute right-0 bottom-0 w-96 h-96 bg-[radial-gradient(ellipse_at_center,rgba(229,35,32,0.25),transparent_70%)] pointer-events-none" />

          <div className="relative z-10 grid lg:grid-cols-2 grid-cols-1 gap-12 lg:gap-16 items-center">
            {/* Left Headline with ScrollWords Reveal */}
            <div>
              <h2 className="text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-white leading-[1.05]">
                <ScrollWords>
                  Physical precision. Infinite reliability.
                </ScrollWords>
              </h2>
            </div>

            {/* Right Telemetry Numbers */}
            <div className="flex flex-col justify-between">
              {/* Top Big Number */}
              <div className="mb-10 sm:mb-14">
                <div className="text-6xl sm:text-7xl lg:text-8xl font-light tracking-tight text-white leading-none">
                  6.0 GHz
                </div>
                <div className="font-mono text-xs uppercase tracking-widest text-white/70 mt-3">
                  Measured RF Bandwidth
                </div>
              </div>

              {/* Bottom 2-Column Telemetry Stats */}
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/15">
                <div>
                  <div className="text-4xl sm:text-5xl font-normal text-white tracking-tight">
                    50 Ω
                  </div>
                  <div className="font-mono text-xs uppercase tracking-widest text-white/70 mt-2">
                    Controlled Impedance
                  </div>
                </div>

                <div>
                  <div className="text-4xl sm:text-5xl font-normal text-white tracking-tight">
                    4-Layer
                  </div>
                  <div className="font-mono text-xs uppercase tracking-widest text-white/70 mt-2">
                    FR408HR Stackup
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
