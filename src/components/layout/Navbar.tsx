'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, User, ShieldCheck, LogOut } from 'lucide-react';
import { useLocale } from '@/context/LocaleContext';
import { useAuth } from '@/context/AuthContext';

function NavbarInner() {
  const { locale, setLocale, t } = useLocale();
  const { profile, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLanding = pathname === '/';

  const navLinks = isLanding
    ? [
        { href: '#how-it-works', label: t.nav.howItWorks },
        { href: '#discover', label: t.nav.discover },
        { href: '#sample-report', label: t.nav.sampleReport },
        { href: '#pricing', label: t.nav.pricing },
        { href: '#faq', label: t.nav.faq },
      ]
    : [
        { href: '/', label: 'Beranda' },
        { href: '/dashboard', label: t.nav.dashboard },
        { href: '/analyze', label: t.nav.startAnalysis },
      ];

  return (
    <header className="sticky top-0 z-50 border-b border-espresso/10 bg-ivory/90 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        {/* Brand Wordmark */}
        <Link
          href="/"
          id="nav-brand-logo"
          className="group flex flex-col leading-none focus:outline-none"
        >
          <span className="font-editorial text-2xl font-medium tracking-[0.22em] text-espresso sm:text-[1.7rem]">
            PERSONA
          </span>
          <span className="mt-0.5 text-[0.6rem] tracking-[0.26em] text-muted uppercase">
            Color &amp; Style Atelier
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary Navigation">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-normal tracking-wide text-charcoal/80 transition-colors hover:text-espresso"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-4 lg:flex">
          {/* ID / EN Toggle */}
          <div
            className="flex items-center rounded-full border border-espresso/15 bg-ivory-deep p-0.5 text-xs"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              id="lang-toggle-id"
              onClick={() => setLocale('id')}
              className={`rounded-full px-2.5 py-1 transition-all ${
                locale === 'id'
                  ? 'bg-espresso text-ivory font-medium'
                  : 'text-muted hover:text-espresso'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              id="lang-toggle-en"
              onClick={() => setLocale('en')}
              className={`rounded-full px-2.5 py-1 transition-all ${
                locale === 'en'
                  ? 'bg-espresso text-ivory font-medium'
                  : 'text-muted hover:text-espresso'
              }`}
            >
              EN
            </button>
          </div>

          {profile ? (
            <div className="flex items-center gap-3">
              {profile.role === 'admin' && (
                <Link
                  href="/admin"
                  id="nav-admin-link"
                  className="inline-flex items-center gap-1.5 rounded-full border border-espresso/20 px-3.5 py-2 text-xs font-medium text-espresso transition-colors hover:bg-beige"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.nav.admin}
                </Link>
              )}
              <Link
                href="/dashboard"
                id="nav-dashboard-link"
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-ivory-deep px-4 py-2 text-xs font-medium text-espresso transition-colors hover:bg-beige"
              >
                <User className="h-3.5 w-3.5" />
                <span className="max-w-[120px] truncate">{profile.fullName}</span>
              </Link>
              <button
                type="button"
                id="nav-logout-btn"
                onClick={() => logout()}
                aria-label={t.nav.logout}
                className="rounded-full p-2 text-muted transition-colors hover:bg-beige hover:text-espresso"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/auth/login"
                id="nav-login-link"
                className="px-3 py-2 text-sm font-medium text-espresso/85 transition-colors hover:text-espresso"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/daftar-member"
                id="nav-daftar-member-link"
                className="rounded-full border border-espresso/25 px-4 py-2 text-xs font-medium tracking-wide text-espresso transition-colors hover:bg-beige"
              >
                Daftar Member
              </Link>
              <Link
                href="/cek-warna"
                id="nav-start-analysis-btn"
                className="rounded-full bg-espresso px-5 py-2.5 text-xs font-medium tracking-wide text-ivory transition-all hover:bg-espresso-deep"
              >
                Cek Warna Gratis
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          id="nav-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-full border border-espresso/15 p-2 text-espresso lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-espresso/10 bg-ivory px-5 pb-6 pt-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base text-charcoal transition-colors hover:text-espresso"
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 h-px bg-espresso/10" />

            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-muted">Bahasa</span>
              <div className="flex items-center gap-1 rounded-full border border-espresso/15 bg-ivory-deep p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setLocale('id')}
                  className={`rounded-full px-3 py-1 ${
                    locale === 'id' ? 'bg-espresso text-ivory' : 'text-muted'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`rounded-full px-3 py-1 ${
                    locale === 'en' ? 'bg-espresso text-ivory' : 'text-muted'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {profile ? (
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-espresso px-5 py-3 text-center text-sm font-medium text-ivory"
                >
                  {t.nav.dashboard} ({profile.fullName})
                </Link>
                {profile.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-espresso/25 px-5 py-2.5 text-center text-sm font-medium text-espresso"
                  >
                    {t.nav.admin}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="py-2 text-sm text-muted"
                >
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-2.5">
                <Link
                  href="/cek-warna"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-espresso px-5 py-3 text-center text-sm font-medium text-ivory"
                >
                  Cek Warna Gratis (1 Foto)
                </Link>
                <Link
                  href="/daftar-member"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-espresso/25 px-5 py-3 text-center text-sm font-medium text-espresso"
                >
                  Daftar Member (QRIS / Transfer)
                </Link>
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-center text-sm text-espresso/80 underline"
                >
                  {t.nav.login}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-50 h-[73px] border-b border-espresso/10 bg-ivory/90 backdrop-blur-md no-print" />
      }
    >
      <NavbarInner />
    </Suspense>
  );
}

