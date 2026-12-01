'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

/**
 * Provides a subtle entrance transition when switching App Router views.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="flex-1 flex flex-col animate-slide-up">
      {children}
    </div>
  );
}
