'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Header from '@/components/common/Header.jsx';
import OfferStrip from '@/components/common/OfferStrip.jsx';
import Footer from '@/components/common/Footer.jsx';
import CookieConsentBanner from '@/components/common/CookieConsentBanner.jsx';
import { AuthHeader, AuthFooter } from '@/components/common/AuthChrome.jsx';
import { useAuthStore } from '@/store/authStore.js';

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const originalError = console.error;
  console.error = (...args) => {
    if (typeof args[0] === 'string' && args[0].includes('Encountered a script tag')) {
      return;
    }
    originalError.apply(console, args);
  };
}

export default function LayoutClientWrapper({ children }) {
  const pathname = usePathname();
  const isCustomizer = pathname.includes('/design');
  const isAuthPage =
    pathname.includes('/login') ||
    pathname.includes('/register') ||
    pathname.includes('/forgot-password') ||
    pathname.includes('/reset-password');

  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCustomizer) {
    return (
      <>
        <main className="flex-1 h-screen flex flex-col">{children}</main>
        <CookieConsentBanner />
      </>
    );
  }

  if (isAuthPage) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-subtle)]">
        <AuthHeader />
        <main className="flex-1 flex flex-col justify-center">{children}</main>
        <AuthFooter />
        <CookieConsentBanner />
      </div>
    );
  }

  return (
    <>
      <OfferStrip />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieConsentBanner />
    </>
  );
}
