'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function PixelPageView() {
  const pathname = usePathname();
  const lastTrackedRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    if (typeof window.fbq === 'function') {
      if (window.__mpvPageViewFiredPath === pathname) {
        window.__mpvPageViewFiredPath = null;
      } else {
        window.fbq('track', 'PageView');
      }
    }

    if (typeof window.gtag === 'function' && process.env.NEXT_PUBLIC_GA_ID) {
      if (window.__mpvGaConfiguredPath === pathname) {
        window.__mpvGaConfiguredPath = null;
      } else {
        window.gtag('config', process.env.NEXT_PUBLIC_GA_ID, { page_path: pathname });
      }
    }
  }, [pathname]);

  return null;
}
