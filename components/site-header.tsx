'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import NestNav from './nestjs/nest-nav';

export default function SiteHeader() {
  const pathname = usePathname();

  // On the homepage, the NestHero component embeds NestNav inside its machine chassis card
  if (pathname === '/') {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-10 pointer-events-auto">
      <div className="max-w-7xl mx-auto">
        <NestNav />
      </div>
    </div>
  );
}
