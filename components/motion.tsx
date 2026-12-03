'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import '../source/design/web/motion.js';

declare global {
  interface Window {
    HubMotion?: { mount: (options?: { interactive?: boolean }) => () => void };
  }
}

export function MotionRuntime() {
  const pathname = usePathname();
  useEffect(() => window.HubMotion?.mount(), [pathname]);
  return null;
}
