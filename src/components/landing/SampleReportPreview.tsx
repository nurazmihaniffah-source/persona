'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { useLocale } from '@/context/LocaleContext';
import {
  SAMPLE_EDITORIAL_ANALYSIS,
  SAMPLE_EDITORIAL_CLIENT,
  SAMPLE_EDITORIAL_CONFIDENCE,
} from '@/lib/data/sample-report';
import { ColorSwatchCard } from '@/components/ui/ColorSwatchCard';

type TabKey = 'color' | 'body' | 'face' | 'makeup' | 'outfits';

export function SampleReportPreview() {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<TabKey>('color');

  const data = SAMPLE_EDITORIAL_ANALYSIS;

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'color', label: t.sampleSection.tabs.color },
    { key: 'body', label: t.sampleSection.tabs.body },
    { key: 'face', label: t.sampleSection.tabs.face },
    { key: 'makeup', label: t.sampleSection.tabs.makeup },
    { key: 'outfits', label: t.sampleSection.tabs.outfits },
  ];

  return (
    <section id="sample-report" className="bg-ivory-deep py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-kicker">{t.sampleSection.kicker}</p>
          <h2 className="mt-3 font-editorial text-4xl font-medium text-charcoal sm:text-5xl">
            {t.sampleSection.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            {t.sampleSection.subtitle}
          </p>
        </div>

        {/* Dossier Frame */}
        <div className="surface-paper mt-14 overflow-hidden rounded-3xl">
          {/* Editorial Dossier Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-espresso/10 bg-espresso-deep px-6 py-7 text-ivory sm:flex-row sm:items-end sm:px-10">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-nude uppercase">
                PERSONA EDITORIAL DOSSIER · SAMPLE EDITION
              </p>
              <h3 className="mt-2 font-editorial text-3xl font-medium sm:text-4xl">
                {SAMPLE_EDITORIAL_CLIENT.fullName} —{' '}
                <span className="italic text-nude">{data.personalColor.subcategory}</span>
              </h3>
              <p className="mt-1.5 text-xs text-ivory/70">
                Arketipe: {data.personalStyleProfile.archetypeTitle} ·{' '}
                {SAMPLE_EDITORIAL_CLIENT.analysisDate}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-nude/35 bg-ivory/10 px-3.5 py-1.5 text-xs text-ivory">
                Undertone: Warm-Neutral
              </span>
              <span className="rounded-full border border-nude/35 bg-ivory/10 px-3.5 py-1.5 text-xs text-ivory">
                Confidence: Tinggi ({SAMPLE_EDITORIAL_CONFIDENCE.overall.toUpperCase()})
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto border-b border-espresso/10 bg-ivory px-6 py-3 sm:px-10">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                id={`sample-tab-${tab.key}`}
                onClick={() => setActiveTab(tab.key)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-all ${
                  activeTab === tab.key
                    ? 'bg-espresso text-ivory'
                    : 'text-muted hover:bg-beige hover:text-espresso'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Active Tab Content */}
          <div className="p-6 sm:p-10">
            {activeTab === 'color' && (
              <div className="space-y-8">
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <p className="editorial-kicker">Musim Utama</p>
                    <h4 className="mt-2 font-editorial text-3xl text-espresso">
                      {data.personalColor.subcategory}
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {data.personalColor.explanation}
                    </p>
                    <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-ivory p-4 text-center">
                      <div>
                        <p className="text-[10px] tracking-widest text-muted uppercase">Undertone</p>
                        <p className="mt-1 text-sm font-medium capitalize text-espresso">
                          {data.personalColor.undertone}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] tracking-widest text-muted uppercase">Depth</p>
                        <p className="mt-1 text-sm font-medium capitalize text-espresso">
                          {data.personalColor.skinDepth}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] tracking-widest text-muted uppercase">Contrast</p>
                        <p className="mt-1 text-sm font-medium capitalize text-espresso">
                          {data.personalColor.contrastLevel}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-7">
                    <p className="editorial-kicker mb-3">
                      Palet 12 Warna Personal (Klik untuk salin kode HEX)
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {data.personalColor.fullPalette.map((swatch) => (
                        <ColorSwatchCard key={swatch.hex} swatch={swatch} compact />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-6 border-t border-espresso/10 pt-6 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-espresso uppercase">
                      Rekomendasi Perhiasan
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-charcoal/85">
                      {data.personalColor.bestJewelryColors.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-nude-deep" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-espresso uppercase">
                      Warna yang Sebaiknya Dihindari Dekat Wajah
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      {data.personalColor.colorsToAvoid.map((swatch) => (
                        <div
                          key={swatch.hex}
                          className="flex items-center gap-2.5 rounded-xl border border-espresso/10 bg-ivory p-2.5"
                        >
                          <span
                            className="h-7 w-7 shrink-0 rounded-lg border border-black/10"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-charcoal">
                              {swatch.name}
                            </p>
                            <p className="font-mono text-[10px] text-muted">{swatch.hex}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'body' && (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="editorial-kicker">Estimasi Proporsi Tubuh</p>
                  <h4 className="mt-2 font-editorial text-3xl text-espresso">
                    {data.bodyShape.estimatedCategory}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {data.bodyShape.proportionsExplanation}
                  </p>
                  <div className="mt-6 rounded-2xl bg-ivory p-5">
                    <p className="text-xs font-semibold tracking-wider text-espresso uppercase">
                      Siluet Utama
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-charcoal/85">
                      {data.bodyShape.recommendedSilhouettes.map((s) => (
                        <li key={s} className="flex items-start gap-2">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-nude-deep" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  {[
                    { title: 'Atasan Terbaik', items: data.bodyShape.recommendedTops },
                    { title: 'Bawahan & Rok', items: data.bodyShape.recommendedBottoms },
                    { title: 'Dress & Terusan', items: data.bodyShape.recommendedDresses },
                    { title: 'Blazer & Outer', items: data.bodyShape.recommendedJackets },
                  ].map((group) => (
                    <div key={group.title} className="rounded-2xl border border-espresso/10 bg-ivory p-5">
                      <h5 className="font-editorial text-xl text-espresso">{group.title}</h5>
                      <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
                        {group.items.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'face' && (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="editorial-kicker">Estimasi Bentuk Wajah</p>
                  <h4 className="mt-2 font-editorial text-3xl text-espresso">
                    {data.faceShape.estimatedCategory}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {data.faceShape.explanation}
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  {[
                    { title: 'Gaya & Potongan Rambut', items: data.faceShape.recommendedHairstyles },
                    { title: 'Rekomendasi Poni', items: data.faceShape.recommendedBangs },
                    { title: 'Bingkai Kacamata', items: data.faceShape.recommendedGlasses },
                    { title: 'Anting & Bentuk Alis', items: [...data.faceShape.recommendedEarrings.slice(0, 2), ...data.faceShape.eyebrowRecommendations.slice(0, 1)] },
                  ].map((group) => (
                    <div key={group.title} className="rounded-2xl border border-espresso/10 bg-ivory p-5">
                      <h5 className="font-editorial text-xl text-espresso">{group.title}</h5>
                      <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
                        {group.items.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'makeup' && (
              <div className="space-y-8">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-2xl bg-ivory p-5">
                    <p className="editorial-kicker">Daily Makeup Look</p>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal/85">
                      {data.makeup.dailyMakeupLook}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-ivory p-5">
                    <p className="editorial-kicker">Evening Makeup Look</p>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal/85">
                      {data.makeup.eveningMakeupLook}
                    </p>
                  </div>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <p className="editorial-kicker mb-3">Lipstick Swatches</p>
                    <div className="grid grid-cols-2 gap-3">
                      {data.makeup.lipstickColors.map((swatch) => (
                        <ColorSwatchCard key={swatch.hex} swatch={swatch} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="editorial-kicker mb-3">Blush &amp; Eyeshadow Swatches</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[...data.makeup.blushColors.slice(0, 2), ...data.makeup.eyeshadowColors.slice(0, 2)].map(
                        (swatch) => (
                          <ColorSwatchCard key={swatch.hex} swatch={swatch} />
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'outfits' && (
              <div className="grid gap-5 md:grid-cols-2">
                {data.fashion.outfitCombinations.slice(0, 4).map((outfit) => (
                  <div
                    key={outfit.title}
                    className="rounded-2xl border border-espresso/10 bg-ivory p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold tracking-[0.2em] text-nude-deep uppercase">
                        {outfit.occasion}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {outfit.paletteHexes.map((hex) => (
                          <span
                            key={hex}
                            className="h-4 w-4 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                    <h5 className="mt-2 font-editorial text-2xl text-espresso">{outfit.title}</h5>
                    <ul className="mt-3 space-y-1.5 text-xs text-charcoal/85">
                      <li>
                        <strong className="text-espresso">Atasan:</strong> {outfit.top}
                      </li>
                      <li>
                        <strong className="text-espresso">Bawahan / Dress:</strong>{' '}
                        {outfit.bottomOrDress}
                      </li>
                      {outfit.outerwear && (
                        <li>
                          <strong className="text-espresso">Outer:</strong> {outfit.outerwear}
                        </li>
                      )}
                      <li>
                        <strong className="text-espresso">Sepatu &amp; Aksesori:</strong>{' '}
                        {outfit.footwear} · {outfit.accessories}
                      </li>
                    </ul>
                    <p className="mt-3 border-t border-espresso/10 pt-3 text-xs italic text-muted">
                      {outfit.stylingNote}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Bar inside Sample */}
          <div className="flex flex-col items-start justify-between gap-4 border-t border-espresso/10 bg-beige/60 px-6 py-5 sm:flex-row sm:items-center sm:px-10">
            <div className="flex items-start gap-2.5 text-xs text-espresso/85">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-espresso" />
              <p>{t.sampleSection.disclaimer}</p>
            </div>
            <Link
              href="/analyze"
              id="sample-cta-start"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-medium tracking-wide text-ivory transition-colors hover:bg-espresso-deep"
            >
              Buat Laporan Saya
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
