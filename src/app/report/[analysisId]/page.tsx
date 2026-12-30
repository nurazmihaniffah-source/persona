'use client';

import React, { useEffect, useState, use, Suspense } from 'react';
import Link from 'next/link';
import {
  Download,
  Mail,
  Printer,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Lock,
  Info,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ColorSwatchCard } from '@/components/ui/ColorSwatchCard';
import { useAuth } from '@/context/AuthContext';
import type { AIAnalysisResult, ConfidenceSummary } from '@/types/persona';

interface LoadedReport {
  isSample: boolean;
  analysisId: string;
  clientName: string;
  analysisDate: string;
  packageName?: string;
  packageId?: string;
  isUnlocked: boolean;
  aiAnalysis: AIAnalysisResult;
  confidenceLevels?: ConfidenceSummary;
}

function PersonalReportContent({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  const { analysisId } = use(params);
  const { getIdToken, loading: authLoading } = useAuth();
  const [report, setReport] = useState<LoadedReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [lockedError, setLockedError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [occasionFilter, setOccasionFilter] = useState<string>('ALL');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    const loadReport = async () => {
      try {
        const token = await getIdToken();
        const res = await fetch(`/api/reports/${analysisId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (cancelled) return;

        if (res.status === 402) {
          setLockedError(true);
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Gagal memuat laporan.');
        }
        setReport(data as LoadedReport);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Gagal memuat laporan.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadReport();
    return () => {
      cancelled = true;
    };
  }, [analysisId, authLoading, getIdToken]);

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    setToast(null);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/reports/${analysisId}/pdf`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Gagal membuat PDF.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `PERSONA-Style-Dossier-${analysisId.slice(0, 8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setToast('Laporan PDF editorial berhasil diunduh.');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Gagal mengunduh PDF.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSendEmail = async () => {
    if (report?.isSample) {
      setToast('Pengiriman email tersedia untuk laporan personal milik akun Anda.');
      return;
    }
    setSendingEmail(true);
    setToast(null);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/reports/${analysisId}/pdf`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal mengirim email.');
      setToast(`Salinan laporan PDF telah dikirim ke ${json.to}.`);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Gagal mengirim email.');
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory">
        <Navbar />
        <div className="mx-auto max-w-5xl px-5 py-24 text-center text-sm text-muted">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-espresso" />
          <p className="mt-4">Menyiapkan dossier editorial Anda...</p>
        </div>
      </div>
    );
  }

  if (lockedError) {
    return (
      <div className="min-h-screen bg-ivory text-charcoal">
        <Navbar />
        <main className="mx-auto max-w-xl px-5 py-24 text-center">
          <Lock className="mx-auto h-10 w-10 text-espresso" />
          <h1 className="mt-4 font-editorial text-4xl text-espresso">Laporan Masih Terkunci</h1>
          <p className="mt-3 text-sm text-muted">
            Selesaikan pembayaran terverifikasi untuk membuka seluruh 12 bagian analisis warna,
            warna &amp; gaya hijab, wajah, makeup, 10+ kombinasi outfit modest, dan unduhan PDF.
          </p>
          <Link
            href={`/checkout/${analysisId}`}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-sm font-medium text-ivory"
          >
            Buka Laporan Sekarang
            <ArrowRight className="h-4 w-4" />
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !report?.aiAnalysis) {
    return (
      <div className="min-h-screen bg-ivory text-charcoal">
        <Navbar />
        <main className="mx-auto max-w-xl px-5 py-24 text-center">
          <h1 className="font-editorial text-4xl text-espresso">Laporan Tidak Tersedia</h1>
          <p className="mt-3 text-sm text-muted">{error || 'Dokumen analisis tidak ditemukan.'}</p>
          <Link
            href="/dashboard"
            className="mt-7 inline-flex rounded-full bg-espresso px-6 py-3 text-sm font-medium text-ivory"
          >
            Kembali ke Dasbor
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const ai = report.aiAnalysis;
  const filteredOutfits =
    occasionFilter === 'ALL'
      ? ai.fashion.outfitCombinations
      : ai.fashion.outfitCombinations.filter((o) => o.occasion === occasionFilter);

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
        {report.isSample && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nude-deep/40 bg-beige/70 px-5 py-3.5 text-xs text-espresso no-print">
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0" />
              Ini adalah <strong>Edisi Contoh (Sample Dossier)</strong> agar Anda dapat mencoba
              pengalaman laporan penuh dan unduhan PDF PERSONA.
            </span>
            <Link
              href="/analyze"
              className="rounded-full bg-espresso px-4 py-1.5 text-[11px] font-medium text-ivory"
            >
              Buat Dossier Saya Sendiri
            </Link>
          </div>
        )}

        {/* ================= EDITORIAL COVER HEADER ================= */}
        <section className="overflow-hidden rounded-[2.2rem] bg-espresso-deep text-ivory shadow-2xl shadow-espresso/15">
          <div className="p-8 sm:p-12 lg:p-14">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-[11px] tracking-[0.26em] text-nude uppercase">
                  PERSONA ATELIER · PERSONAL COLOR &amp; STYLE DOSSIER
                </p>
                <h1 className="mt-4 font-editorial text-4xl font-medium sm:text-6xl">
                  {report.clientName}
                </h1>
                <p className="mt-2 font-editorial text-2xl italic text-nude sm:text-3xl">
                  {ai.personalColor.subcategory} · {ai.personalStyleProfile.archetypeTitle}
                </p>
                <p className="mt-3 text-xs text-ivory/65">
                  Tanggal Analisis: {report.analysisDate} · Keyakinan AI:{' '}
                  {(report.confidenceLevels?.overall || 'moderate').toUpperCase()}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 no-print">
                <button
                  type="button"
                  id="report-download-pdf-btn"
                  disabled={downloadingPdf}
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 rounded-full bg-nude px-5 py-3 text-xs font-semibold text-espresso-deep transition-colors hover:bg-ivory disabled:opacity-50"
                >
                  {downloadingPdf ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Unduh PDF Editorial
                </button>
                <button
                  type="button"
                  id="report-send-email-btn"
                  disabled={sendingEmail}
                  onClick={handleSendEmail}
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-5 py-3 text-xs font-medium text-ivory transition-colors hover:bg-ivory/10 disabled:opacity-50"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {sendingEmail ? 'Mengirim...' : 'Kirim via Email'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-4 py-3 text-xs font-medium text-ivory transition-colors hover:bg-ivory/10"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Cetak
                </button>
              </div>
            </div>

            {/* Signature Palette Ribbon */}
            <div className="mt-10 grid grid-cols-6 gap-2 sm:grid-cols-12">
              {ai.personalColor.fullPalette.slice(0, 12).map((sw) => (
                <div key={sw.hex} className="space-y-1 text-center">
                  <div
                    className="h-10 w-full rounded-lg border border-white/15"
                    style={{ backgroundColor: sw.hex }}
                    title={`${sw.name} (${sw.hex})`}
                  />
                  <span className="hidden font-mono text-[9px] text-ivory/55 sm:block">
                    {sw.hex}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {toast && (
          <div className="mt-5 rounded-2xl border border-espresso/15 bg-beige/80 px-5 py-3 text-xs font-medium text-espresso no-print">
            {toast}
          </div>
        )}

        {/* ================= 1. PERSONAL INTRODUCTION & METHODOLOGY ================= */}
        <section className="surface-paper mt-10 rounded-[2rem] p-8 sm:p-10">
          <p className="editorial-kicker">01 · PENGANTAR PERSONAL</p>
          <h2 className="mt-2 font-editorial text-3xl text-espresso sm:text-4xl">
            Esensi Kecantikan Alami Anda
          </h2>
          <p className="mt-4 text-base leading-relaxed text-charcoal/90">
            {ai.personalIntroduction}
          </p>

          <div className="mt-8 grid gap-6 border-t border-espresso/10 pt-7 md:grid-cols-2">
            <div className="rounded-2xl bg-ivory p-5">
              <p className="text-xs font-semibold tracking-wider text-espresso uppercase">
                Observasi Visual dari Foto
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
                {ai.visualVsQuestionnaireDistinction.visualObservations.map((obs) => (
                  <li key={obs}>• {obs}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-ivory p-5">
              <p className="text-xs font-semibold tracking-wider text-espresso uppercase">
                Informasi dari Kuesioner Anda
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
                {ai.visualVsQuestionnaireDistinction.questionnaireInputs.map((inp) => (
                  <li key={inp}>• {inp}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-beige/55 p-4 text-xs leading-relaxed text-espresso/85">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-espresso" />
            <div>
              <strong>Catatan Metodologi &amp; Tingkat Keyakinan:</strong> {ai.methodologyNote}{' '}
              {report.confidenceLevels?.lightingNotes}
            </div>
          </div>
        </section>

        {/* ================= 2, 3, 4, 5. PERSONAL COLOR & PALETTE ================= */}
        <section className="surface-paper mt-10 rounded-[2rem] p-8 sm:p-10">
          <p className="editorial-kicker">02 – 05 · PERSONAL COLOR &amp; PALET HEX</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-editorial text-3xl text-espresso sm:text-4xl">
              {ai.personalColor.subcategory}{' '}
              <span className="text-xl italic text-muted">({ai.personalColor.mainSeason})</span>
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-ivory-deep px-3.5 py-1.5 font-medium text-espresso capitalize">
                Undertone: {ai.personalColor.undertone}
              </span>
              <span className="rounded-full bg-ivory-deep px-3.5 py-1.5 font-medium text-espresso capitalize">
                Depth: {ai.personalColor.skinDepth}
              </span>
              <span className="rounded-full bg-ivory-deep px-3.5 py-1.5 font-medium text-espresso capitalize">
                Contrast: {ai.personalColor.contrastLevel}
              </span>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">{ai.personalColor.explanation}</p>

          {/* 3. Full Palette */}
          <div className="mt-8">
            <h3 className="editorial-kicker mb-4">Palet 12 Warna Utama (Klik untuk Salin HEX)</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {ai.personalColor.fullPalette.map((sw) => (
                <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} compact />
              ))}
            </div>
          </div>

          {/* 4. Best Colors */}
          <div className="mt-10 border-t border-espresso/10 pt-8">
            <h3 className="editorial-kicker mb-4">Warna Terbaik untuk Busana Dekat Wajah</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {ai.personalColor.bestColors.map((sw) => (
                <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} />
              ))}
            </div>
          </div>

          {/* 5. Neutrals & Colors to Avoid */}
          <div className="mt-10 grid gap-8 border-t border-espresso/10 pt-8 lg:grid-cols-2">
            <div>
              <h3 className="editorial-kicker mb-4">Warna Netral Andalan</h3>
              <div className="grid grid-cols-2 gap-3">
                {ai.personalColor.recommendedNeutrals.map((sw) => (
                  <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} />
                ))}
              </div>
            </div>
            <div>
              <h3 className="editorial-kicker mb-4">Warna yang Perlu Dihindari / Digunakan Hati-Hati</h3>
              <div className="grid grid-cols-2 gap-3">
                {ai.personalColor.colorsToAvoid.map((sw) => (
                  <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} />
                ))}
              </div>
            </div>
          </div>

          {/* Jewelry & Hijab Colors */}
          <div className="mt-10 grid gap-8 border-t border-espresso/10 pt-8 lg:grid-cols-2">
            <div className="rounded-2xl bg-ivory p-6">
              <h3 className="font-editorial text-2xl text-espresso">Bros Hijab &amp; Perhiasan Terbaik</h3>
              <ul className="mt-3 space-y-2 text-sm text-charcoal/85">
                {ai.personalColor.bestJewelryColors.map((j) => (
                  <li key={j} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-nude-deep" />
                    <span>{j}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-editorial text-2xl text-espresso mb-3">Rekomendasi Warna Hijab Terbaik</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ai.personalColor.suggestedHijabColors.map((sw) => (
                  <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 6 & 7. MODEST WARDROBE GUIDE & FASHION DIRECTION ================= */}
        <section className="surface-paper mt-10 rounded-[2rem] p-8 sm:p-10">
          <p className="editorial-kicker">06 – 07 · PANDUAN BUSANA MODEST &amp; SILUET (TANPA FOTO TUBUH)</p>
          <h2 className="mt-2 font-editorial text-3xl text-espresso sm:text-4xl">
            {ai.modestWardrobeGuide.styleDirectionTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {ai.modestWardrobeGuide.proportionExplanation}
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {[
              { title: 'Rekomendasi Tunik & Blus Modest', items: ai.modestWardrobeGuide.recommendedTopsAndTunics },
              { title: 'Rekomendasi Celana & Rok Longgar', items: ai.modestWardrobeGuide.recommendedBottomsAndSkirts },
              { title: 'Rekomendasi Gamis & Dress Modest', items: ai.modestWardrobeGuide.recommendedModestDresses },
              { title: 'Rekomendasi Long Blazer & Outer', items: ai.modestWardrobeGuide.recommendedOuterwear },
            ].map((block) => (
              <div key={block.title} className="rounded-2xl border border-espresso/10 bg-ivory p-6">
                <h3 className="font-editorial text-2xl text-espresso">{block.title}</h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-charcoal/85">
                  {block.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-5 border-t border-espresso/10 pt-8 md:grid-cols-3">
            <div className="rounded-2xl bg-ivory p-5">
              <h3 className="font-editorial text-xl text-espresso">Karakter Bahan Kain &amp; Hijab</h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-muted">
                {ai.fashion.fabricCharacteristics.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-ivory p-5">
              <h3 className="font-editorial text-xl text-espresso">Motif &amp; Pola</h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-muted">
                {ai.fashion.recommendedPatterns.map((p) => (
                  <li key={p}>• {p}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-ivory p-5">
              <h3 className="font-editorial text-xl text-espresso">Aksesori &amp; Styling</h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-muted">
                {[...ai.fashion.recommendedAccessories, ...ai.modestWardrobeGuide.stylingSuggestions.slice(0, 1)].map(
                  (a) => (
                    <li key={a}>• {a}</li>
                  )
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* ================= 8 & 9. FACE SHAPE & HIJAB STYLING ================= */}
        <section className="surface-paper mt-10 rounded-[2rem] p-8 sm:p-10">
          <p className="editorial-kicker">08 – 09 · BENTUK WAJAH &amp; PANDUAN GAYA HIJAB</p>
          <h2 className="mt-2 font-editorial text-3xl text-espresso sm:text-4xl">
            Estimasi Wajah: {ai.faceAndHijab.estimatedCategory}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">{ai.faceAndHijab.explanation}</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'Gaya Lipatan & Draping Hijab', items: ai.faceAndHijab.recommendedHijabStyles },
              { title: 'Bahan Hijab Terbaik', items: ai.faceAndHijab.recommendedHijabFabrics },
              { title: 'Ciput / Inner Hijab', items: ai.faceAndHijab.recommendedInnerCaps },
              { title: 'Bingkai Kacamata', items: ai.faceAndHijab.recommendedGlasses },
              { title: 'Bros & Aksesori Hijab', items: ai.faceAndHijab.recommendedHijabAccessories },
              { title: 'Bentuk Alis', items: ai.faceAndHijab.eyebrowRecommendations },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl border border-espresso/10 bg-ivory p-5">
                <h3 className="font-editorial text-xl text-espresso">{card.title}</h3>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-charcoal/85">
                  {card.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ================= 10. MAKEUP RECOMMENDATIONS ================= */}
        <section className="surface-paper mt-10 rounded-[2rem] p-8 sm:p-10">
          <p className="editorial-kicker">10 · REKOMENDASI MAKEUP PERSONAL</p>
          <h2 className="mt-2 font-editorial text-3xl text-espresso sm:text-4xl">
            Harmoni Warna Riasan Harian &amp; Malam
          </h2>
          <p className="mt-3 text-sm text-charcoal/90">
            <strong className="text-espresso">Undertone Foundation:</strong>{' '}
            {ai.makeup.foundationUndertone}
          </p>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl bg-ivory p-6">
              <p className="editorial-kicker">Daily Makeup Look</p>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/85">
                {ai.makeup.dailyMakeupLook}
              </p>
            </div>
            <div className="rounded-2xl bg-ivory p-6">
              <p className="editorial-kicker">Evening Makeup Look</p>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/85">
                {ai.makeup.eveningMakeupLook}
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-7">
            <div>
              <h3 className="editorial-kicker mb-3">Lipstick Shades</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ai.makeup.lipstickColors.map((sw) => (
                  <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} />
                ))}
              </div>
            </div>

            <div className="grid gap-7 lg:grid-cols-2">
              <div>
                <h3 className="editorial-kicker mb-3">Blush Shades</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {ai.makeup.blushColors.map((sw) => (
                    <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} />
                  ))}
                </div>
              </div>
              <div>
                <h3 className="editorial-kicker mb-3">Eyeshadow &amp; Highlighter</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[...ai.makeup.eyeshadowColors.slice(0, 2), ...ai.makeup.highlighterShades.slice(0, 1)].map(
                    (sw) => (
                      <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} />
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-5 border-t border-espresso/10 pt-6 md:grid-cols-2">
              <div className="rounded-2xl bg-ivory p-5 text-xs leading-relaxed text-charcoal/85">
                <p className="font-semibold text-espresso uppercase tracking-wider">Kontur &amp; Bronzer</p>
                <p className="mt-2">{ai.makeup.contourRecommendations}</p>
              </div>
              <div className="rounded-2xl bg-ivory p-5 text-xs leading-relaxed text-charcoal/85">
                <p className="font-semibold text-espresso uppercase tracking-wider">Saran Eyeliner</p>
                <ul className="mt-2 space-y-1">
                  {ai.makeup.eyelinerSuggestions.map((e) => (
                    <li key={e}>• {e}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 11. OUTFIT COMBINATIONS (10+) ================= */}
        <section className="surface-paper mt-10 rounded-[2rem] p-8 sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-kicker">11 · LOOKBOOK OUTFIT MODEST &amp; HIJAB</p>
              <h2 className="mt-2 font-editorial text-3xl text-espresso sm:text-4xl">
                {ai.fashion.outfitCombinations.length} Kombinasi Outfit Hijab Siap Pakai
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5 no-print">
              {['ALL', 'Work', 'Casual', 'Formal', 'Weekend'].map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasionFilter(occ)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    occasionFilter === occ
                      ? 'bg-espresso text-ivory'
                      : 'bg-ivory-deep text-muted hover:text-espresso'
                  }`}
                >
                  {occ === 'ALL' ? 'Semua' : occ}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {filteredOutfits.map((outfit, idx) => (
              <article
                key={`${outfit.title}-${idx}`}
                className="rounded-2xl border border-espresso/12 bg-ivory p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-nude-deep uppercase">
                    #{String(idx + 1).padStart(2, '0')} · {outfit.occasion}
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
                <h3 className="mt-2 font-editorial text-2xl text-espresso">{outfit.title}</h3>
                <ul className="mt-3 space-y-1.5 text-xs text-charcoal/85">
                  <li>
                    <strong className="text-espresso">Hijab:</strong> {outfit.hijab}
                  </li>
                  <li>
                    <strong className="text-espresso">Atasan / Tunik:</strong> {outfit.top}
                  </li>
                  <li>
                    <strong className="text-espresso">Bawahan / Gamis:</strong>{' '}
                    {outfit.bottomOrDress}
                  </li>
                  {outfit.outerwear && (
                    <li>
                      <strong className="text-espresso">Outerwear:</strong> {outfit.outerwear}
                    </li>
                  )}
                  <li>
                    <strong className="text-espresso">Sepatu:</strong> {outfit.footwear}
                  </li>
                  <li>
                    <strong className="text-espresso">Aksesori:</strong> {outfit.accessories}
                  </li>
                </ul>
                <p className="mt-3 border-t border-espresso/10 pt-3 text-xs italic text-muted">
                  {outfit.stylingNote}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ================= 12. PERSONAL STYLE SUMMARY ================= */}
        <section className="mt-10 rounded-[2.2rem] bg-beige/70 p-8 sm:p-12">
          <p className="editorial-kicker">12 · RINGKASAN IDENTITAS GAYA PERSONAL</p>
          <h2 className="mt-2 font-editorial text-4xl text-espresso">
            {ai.personalStyleProfile.archetypeTitle}
          </h2>
          <p className="mt-2 font-editorial text-xl italic text-muted">
            &ldquo;{ai.personalStyleProfile.tagline}&rdquo;
          </p>
          <p className="mt-5 text-sm leading-relaxed text-charcoal/90">
            {ai.personalStyleProfile.summary}
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-[#FCFBF8] p-6">
              <h3 className="flex items-center gap-2 font-editorial text-2xl text-espresso">
                <Sparkles className="h-4 w-4 text-nude-deep" />
                Pilar Lemari Pakaian Anda
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-charcoal/85">
                {ai.personalStyleProfile.keyWardrobePillars.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-espresso" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#FCFBF8] p-6">
              <h3 className="font-editorial text-2xl text-espresso">Langkah Aksi Selanjutnya</h3>
              <ol className="mt-3 list-decimal space-y-2.5 pl-4 text-xs leading-relaxed text-charcoal/85">
                {ai.personalStyleProfile.actionableNextSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function PersonalReportPage({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-ivory">
          <Navbar />
          <div className="mx-auto max-w-5xl px-5 py-24 text-center text-sm text-muted">
            Memuat laporan gaya personal...
          </div>
          <Footer />
        </div>
      }
    >
      <PersonalReportContent params={params} />
    </Suspense>
  );
}

