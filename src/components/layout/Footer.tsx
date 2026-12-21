'use client';

import React from 'react';
import Link from 'next/link';
import { useLocale } from '@/context/LocaleContext';

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-espresso/10 bg-espresso-deep text-ivory/85 no-print">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-block">
              <span className="font-editorial text-3xl tracking-[0.22em] text-ivory">
                PERSONA
              </span>
            </Link>
            <p className="mt-2 font-editorial text-lg italic text-nude">
              {t.brand.tagline}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">
              {t.footer.description}
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.2em] text-nude uppercase">
              {t.footer.platform}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory/75">
              <li>
                <Link href="/#how-it-works" className="transition-colors hover:text-ivory">
                  {t.nav.howItWorks}
                </Link>
              </li>
              <li>
                <Link href="/#sample-report" className="transition-colors hover:text-ivory">
                  {t.nav.sampleReport}
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="transition-colors hover:text-ivory">
                  {t.nav.pricing}
                </Link>
              </li>
              <li>
                <Link href="/analyze" className="transition-colors hover:text-ivory">
                  {t.nav.startAnalysis}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="transition-colors hover:text-ivory">
                  {t.nav.dashboard}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Privacy */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-medium tracking-[0.2em] text-nude uppercase">
              {t.footer.legal}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory/75">
              <li>
                <Link href="/privacy" className="transition-colors hover:text-ivory">
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-ivory">
                  {t.footer.terms}
                </Link>
              </li>
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-ivory/55">
              {t.footer.disclaimer}
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-ivory/10 pt-8 text-xs text-ivory/50 sm:flex-row sm:items-center">
          <p>© 2026 PERSONA Atelier. {t.footer.copyright}</p>
          <p className="tracking-wider uppercase">Jakarta · Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
