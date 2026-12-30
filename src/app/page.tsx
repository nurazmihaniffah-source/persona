'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  FileText,
  Lock,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SampleReportPreview } from '@/components/landing/SampleReportPreview';
import { useLocale } from '@/context/LocaleContext';
import { DEFAULT_PRICING_PACKAGES, formatIDR } from '@/lib/data/packages';
import type { PricingPackage } from '@/types/persona';

const SEASONAL_EXPLORER = [
  {
    season: 'Spring',
    subcategories: ['Light Spring', 'Warm Spring', 'Bright Spring'],
    swatches: ['#F6E7CB', '#EFA985', '#E87A5D', '#8FB996', '#D4A359'],
    vibe: 'Hangat, segar, jernih & bercahaya.',
  },
  {
    season: 'Summer',
    subcategories: ['Light Summer', 'Cool Summer', 'Soft Summer'],
    swatches: ['#E8E3E8', '#D6B8C1', '#99A8BC', '#7F919B', '#6A5D6E'],
    vibe: 'Sejuk, lembut, airy & elegan.',
  },
  {
    season: 'Autumn',
    subcategories: ['Soft Autumn', 'Warm Autumn', 'Deep Autumn'],
    swatches: ['#DDD1C0', '#C19A6B', '#B86B52', '#8A967E', '#493A34'],
    vibe: 'Hangat, bumi, kaya & tenang.',
  },
  {
    season: 'Winter',
    subcategories: ['Bright Winter', 'Cool Winter', 'Deep Winter'],
    swatches: ['#F4F6F9', '#C0325A', '#1E3F66', '#215B4C', '#1D1D22'],
    vibe: 'Sejuk, kontras tinggi, tegas & ikonik.',
  },
];

export default function LandingPage() {
  const { locale, t } = useLocale();
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState(2); // Soft Autumn default
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [packages, setPackages] = useState<PricingPackage[]>(DEFAULT_PRICING_PACKAGES);

  useEffect(() => {
    fetch('/api/packages')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.packages?.length) {
          setPackages(data.packages);
        }
      })
      .catch(() => {
        // Fallback silently to default catalog
      });
  }, []);

  const activeSeason = SEASONAL_EXPLORER[selectedSeasonIdx];

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />

      <main>
        {/* ================= HERO SECTION ================= */}
        <section className="relative overflow-hidden border-b border-espresso/10">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:py-24">
            <div className="animate-fade-up lg:col-span-6">
              <p className="editorial-kicker">{t.hero.kicker}</p>
              <h1 className="mt-5 font-editorial text-5xl font-medium leading-[1.06] text-charcoal sm:text-6xl lg:text-[4.1rem]">
                {t.hero.headline}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                {t.hero.subheadline}
              </p>

              <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  href="/cek-warna"
                  id="hero-primary-cta"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-espresso px-7 py-4 text-sm font-medium tracking-wide text-ivory transition-all duration-300 hover:bg-espresso-deep"
                >
                  Cek Warna Gratis (1 Foto)
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/daftar-member"
                  id="hero-secondary-cta"
                  className="inline-flex items-center justify-center rounded-full border border-espresso/25 px-7 py-4 text-sm font-medium tracking-wide text-espresso transition-colors hover:bg-beige"
                >
                  Daftar Member Lengkap
                </Link>
              </div>

              <div className="mt-10 grid gap-3 border-t border-espresso/10 pt-7 sm:grid-cols-3">
                {t.hero.trustItems.map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs leading-snug text-muted">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-espresso" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Editorial Portrait Composition */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="overflow-hidden rounded-[2rem] border border-espresso/10 bg-beige shadow-2xl shadow-espresso/10">
                  <Image
                    src="/images/hero-editorial.jpg"
                    alt="PERSONA editorial beauty portrait in warm natural daylight"
                    width={900}
                    height={1200}
                    priority
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>

                {/* Floating Editorial Swatch Card */}
                <div className="surface-paper absolute -bottom-6 -left-4 hidden max-w-[260px] rounded-2xl p-4 sm:block lg:-left-10">
                  <p className="text-[10px] font-medium tracking-[0.22em] text-muted uppercase">
                    CURATED PALETTE · SOFT AUTUMN
                  </p>
                  <div className="mt-3 flex gap-1.5">
                    {['#F8F5F0', '#E9DFD2', '#D8B9AD', '#B86B52', '#493A34'].map((hex) => (
                      <span
                        key={hex}
                        className="h-8 flex-1 rounded-lg border border-black/10"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs text-espresso">
                    Harmoni hangat lembut dengan kontras natural.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 1. HOW IT WORKS ================= */}
        <section id="how-it-works" className="py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="editorial-kicker">{t.howItWorks.kicker}</p>
              <h2 className="mt-3 font-editorial text-4xl font-medium text-charcoal sm:text-5xl">
                {t.howItWorks.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                {t.howItWorks.subtitle}
              </p>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {t.howItWorks.steps.map((step) => (
                <div
                  key={step.number}
                  className="surface-paper flex flex-col justify-between rounded-3xl p-7 transition-all duration-300 hover:-translate-y-1"
                >
                  <div>
                    <span className="font-editorial text-4xl italic text-nude-deep">
                      {step.number}
                    </span>
                    <h3 className="mt-5 font-editorial text-2xl font-medium text-espresso">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
                  </div>
                  <div className="mt-6 h-px w-10 bg-nude" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 2. WHAT YOU WILL DISCOVER ================= */}
        <section id="discover" className="border-y border-espresso/10 bg-ivory-deep py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="editorial-kicker">{t.discover.kicker}</p>
              <h2 className="mt-3 font-editorial text-4xl font-medium text-charcoal sm:text-5xl">
                {t.discover.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">{t.discover.subtitle}</p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {t.discover.pillars.map((pillar) => (
                <article
                  key={pillar.tag}
                  className="surface-paper rounded-3xl p-7 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <p className="text-[11px] font-medium tracking-[0.2em] text-nude-deep uppercase">
                    {pillar.tag}
                  </p>
                  <h3 className="mt-3 font-editorial text-2xl font-medium text-espresso">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.description}</p>
                  <ul className="mt-5 space-y-2 border-t border-espresso/10 pt-4 text-xs text-charcoal/85">
                    {pillar.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-nude-deep" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 3. PERSONAL COLOR ANALYSIS PREVIEW ================= */}
        <section className="py-24 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[2rem] border border-espresso/10 bg-beige">
                <Image
                  src="/images/color-draping.jpg"
                  alt="Silk personal color draping swatches on warm travertine stone"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="editorial-kicker">{t.previews.colorKicker}</p>
              <h2 className="mt-3 font-editorial text-4xl font-medium text-charcoal sm:text-[2.8rem] sm:leading-[1.12]">
                {t.previews.colorTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted">{t.previews.colorBody}</p>

              {/* Interactive 4-Season / 12-Subcategory Explorer */}
              <div className="mt-8 rounded-3xl border border-espresso/12 bg-[#FCFBF8] p-6">
                <div className="flex flex-wrap gap-2">
                  {SEASONAL_EXPLORER.map((item, idx) => (
                    <button
                      key={item.season}
                      type="button"
                      id={`season-btn-${item.season.toLowerCase()}`}
                      onClick={() => setSelectedSeasonIdx(idx)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-all ${
                        selectedSeasonIdx === idx
                          ? 'bg-espresso text-ivory'
                          : 'bg-ivory-deep text-muted hover:text-espresso'
                      }`}
                    >
                      {item.season}
                    </button>
                  ))}
                </div>

                <div className="mt-5">
                  <p className="text-xs text-muted">{activeSeason.vibe}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeSeason.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="rounded-full border border-espresso/15 bg-ivory px-3 py-1 text-xs font-medium text-espresso"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-5 gap-2">
                    {activeSeason.swatches.map((hex) => (
                      <div key={hex} className="space-y-1 text-center">
                        <div
                          className="h-12 w-full rounded-xl border border-black/10"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="block font-mono text-[10px] text-muted">{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4. MODEST WARDROBE GUIDE & 7. FASHION RECOMMENDATIONS ================= */}
        <section className="border-t border-espresso/10 bg-beige/45 py-24 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <p className="editorial-kicker">{t.previews.modestKicker}</p>
              <h2 className="mt-3 font-editorial text-4xl font-medium text-charcoal sm:text-[2.8rem] sm:leading-[1.12]">
                {t.previews.modestTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted">{t.previews.modestBody}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {['Modest Tailored', 'Flowy Syar’i', 'Column Layering', 'Abaya & Tunik', 'Palazzo & A-Line'].map((styleTag) => (
                  <span
                    key={styleTag}
                    className="rounded-full border border-espresso/15 bg-ivory px-3.5 py-1.5 text-xs font-medium text-espresso"
                  >
                    {styleTag}
                  </span>
                ))}
              </div>

              <div className="mt-10 border-t border-espresso/10 pt-8">
                <p className="editorial-kicker">{t.previews.fashionKicker}</p>
                <h3 className="mt-2 font-editorial text-2xl font-medium text-espresso">
                  {t.previews.fashionTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {t.previews.fashionBody}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-charcoal/85 sm:grid-cols-4">
                  {['Workwear Modest', 'Smart Casual', 'Kondangan / Formal', 'Weekend Edit'].map((occ) => (
                    <div
                      key={occ}
                      className="rounded-xl border border-espresso/10 bg-ivory px-3 py-2.5 text-center font-medium text-espresso"
                    >
                      {occ}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="overflow-hidden rounded-[2rem] border border-espresso/10 bg-beige">
                <Image
                  src="/images/fashion-editorial.jpg"
                  alt="Minimalist luxury modest hijab fashion editorial lookbook"
                  width={900}
                  height={1200}
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ================= 5. FACE SHAPE & HIJAB STYLING + 6. MAKEUP ================= */}
        <section className="py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-2">
              {/* Face & Hijab Styling Card */}
              <div className="surface-paper overflow-hidden rounded-[2rem]">
                <Image
                  src="/images/face-styling.jpg"
                  alt="Curated silk voal hijab scarves, tortoiseshell eyewear, and pearl brooch"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-8 sm:p-10">
                  <p className="editorial-kicker">{t.previews.faceKicker}</p>
                  <h2 className="mt-3 font-editorial text-3xl font-medium text-charcoal sm:text-4xl">
                    {t.previews.faceTitle}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-muted">{t.previews.faceBody}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {['Oval', 'Round', 'Square', 'Heart', 'Diamond', 'Oblong'].map((face) => (
                      <span
                        key={face}
                        className="rounded-full bg-ivory-deep px-3 py-1 text-xs text-espresso"
                      >
                        {face}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Makeup Recommendations Card */}
              <div className="surface-paper overflow-hidden rounded-[2rem]">
                <Image
                  src="/images/makeup-palette.jpg"
                  alt="Luxury lipstick and blush pigment swatches on warm cotton paper"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-8 sm:p-10">
                  <p className="editorial-kicker">{t.previews.makeupKicker}</p>
                  <h2 className="mt-3 font-editorial text-3xl font-medium text-charcoal sm:text-4xl">
                    {t.previews.makeupTitle}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {t.previews.makeupBody}
                  </p>
                  <div className="mt-6 flex items-center gap-3">
                    {[
                      { label: 'Rosewood', hex: '#A76661' },
                      { label: 'Terracotta', hex: '#D08B73' },
                      { label: 'Nude Blush', hex: '#D8B9AD' },
                      { label: 'Berry Fig', hex: '#7D4249' },
                    ].map((s) => (
                      <div key={s.hex} className="flex items-center gap-1.5">
                        <span
                          className="h-5 w-5 rounded-full border border-black/10"
                          style={{ backgroundColor: s.hex }}
                        />
                        <span className="hidden text-xs text-muted sm:inline">{s.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 8. SAMPLE PERSONAL REPORT ================= */}
        <SampleReportPreview />

        {/* ================= 9. PRICING PLANS ================= */}
        <section id="pricing" className="py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="editorial-kicker">{t.pricing.kicker}</p>
              <h2 className="mt-3 font-editorial text-4xl font-medium text-charcoal sm:text-5xl">
                {t.pricing.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">{t.pricing.subtitle}</p>
            </div>

            <div className="mt-14 grid gap-7 lg:grid-cols-3">
              {packages
                .filter((p) => p.isActive)
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map((pkg) => {
                  const isHighlight = Boolean(pkg.highlighted);
                  const pkgName = locale === 'en' ? pkg.packageNameEn : pkg.packageName;
                  const pkgSubtitle = locale === 'en' ? pkg.subtitleEn : pkg.subtitle;
                  const pkgBadge = locale === 'en' ? pkg.badgeEn : pkg.badge;
                  const pkgFeatures = locale === 'en' ? pkg.featuresEn : pkg.features;

                  return (
                    <div
                      key={pkg.packageId}
                      className={`relative flex flex-col justify-between rounded-[2rem] p-8 transition-all duration-300 ${
                        isHighlight
                          ? 'bg-espresso-deep text-ivory shadow-2xl shadow-espresso/20'
                          : 'surface-paper text-charcoal'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-medium tracking-[0.2em] uppercase ${
                              isHighlight ? 'text-nude' : 'text-muted'
                            }`}
                          >
                            {pkg.slug}
                          </span>
                          {pkgBadge && (
                            <span
                              className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                                isHighlight
                                  ? 'bg-nude text-espresso-deep'
                                  : 'bg-beige text-espresso'
                              }`}
                            >
                              {pkgBadge}
                            </span>
                          )}
                        </div>

                        <h3
                          className={`mt-4 font-editorial text-3xl font-medium ${
                            isHighlight ? 'text-ivory' : 'text-espresso'
                          }`}
                        >
                          {pkgName}
                        </h3>
                        <p
                          className={`mt-2 text-sm leading-relaxed ${
                            isHighlight ? 'text-ivory/75' : 'text-muted'
                          }`}
                        >
                          {pkgSubtitle}
                        </p>

                        <div className="mt-7 flex items-baseline gap-2.5">
                          <span className="font-editorial text-4xl font-semibold">
                            {formatIDR(pkg.price)}
                          </span>
                          {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                            <span
                              className={`text-sm line-through ${
                                isHighlight ? 'text-ivory/45' : 'text-muted/60'
                              }`}
                            >
                              {formatIDR(pkg.originalPrice)}
                            </span>
                          )}
                        </div>
                        <p
                          className={`mt-1 text-xs ${
                            isHighlight ? 'text-ivory/60' : 'text-muted'
                          }`}
                        >
                          Sekali bayar · Akses permanen
                        </p>

                        <ul className="mt-7 space-y-3 border-t border-current/10 pt-6 text-sm">
                          {pkgFeatures.map((feat) => (
                            <li key={feat} className="flex items-start gap-2.5">
                              <Check
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  isHighlight ? 'text-nude' : 'text-espresso'
                                }`}
                              />
                              <span className={isHighlight ? 'text-ivory/90' : 'text-charcoal/85'}>
                                {feat}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Link
                        href={`/daftar-member?package=${pkg.packageId}`}
                        id={`pricing-cta-${pkg.slug}`}
                        className={`mt-9 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium tracking-wide transition-all ${
                          isHighlight
                            ? 'bg-nude text-espresso-deep hover:bg-ivory'
                            : 'bg-espresso text-ivory hover:bg-espresso-deep'
                        }`}
                      >
                        {t.pricing.cta}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  );
                })}
            </div>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 text-center text-xs text-muted sm:flex-row">
              <Lock className="h-4 w-4 text-espresso" />
              <p>{t.pricing.paymentNote}</p>
            </div>
          </div>
        </section>

        {/* ================= PRIVACY PROMISE BANNER ================= */}
        <section className="border-y border-espresso/10 bg-beige/60 py-14">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 md:grid-cols-3">
            <div className="flex items-start gap-4">
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-espresso" />
              <div>
                <h3 className="font-editorial text-xl font-medium text-espresso">
                  Foto Pribadi Anda Tetap Privat
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Tersimpan aman di Firebase Storage privat, tidak pernah digunakan untuk pelatihan AI tanpa persetujuan terpisah, dan dapat dihapus kapan saja.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-espresso" />
              <div>
                <h3 className="font-editorial text-xl font-medium text-espresso">
                  Transparansi &amp; Tingkat Keyakinan
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  AI kami menjelaskan secara jujur pengaruh pencahayaan foto, memisahkan observasi visual dari kuesioner, dan menyarankan foto ulang bila perlu.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <FileText className="mt-0.5 h-6 w-6 shrink-0 text-espresso" />
              <div>
                <h3 className="font-editorial text-xl font-medium text-espresso">
                  PDF Editorial &amp; Akses Seumur Hidup
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Akses laporan online interaktif kapan saja dan simpan panduan palet PDF siap cetak di perangkat Anda.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 10. FAQ ================= */}
        <section id="faq" className="py-24 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <div className="text-center">
              <p className="editorial-kicker">{t.faq.kicker}</p>
              <h2 className="mt-3 font-editorial text-4xl font-medium text-charcoal sm:text-5xl">
                {t.faq.title}
              </h2>
            </div>

            <div className="mt-12 divide-y divide-espresso/12 border-y border-espresso/12">
              {t.faq.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      id={`faq-item-${idx}`}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="font-editorial text-xl font-medium text-espresso sm:text-2xl">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-espresso transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 pr-8 text-sm leading-relaxed text-muted">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
