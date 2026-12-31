'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Upload,
  Sparkles,
  Lock,
  ArrowRight,
  Sun,
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
  LogIn,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ColorSwatchCard } from '@/components/ui/ColorSwatchCard';
import { compressImageFile } from '@/lib/utils/compress-image';
import { parseJsonResponse, buildResponseError } from '@/lib/utils/safe-json';
import type { QuickColorTeaserResult } from '@/types/persona';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const LOCKED_MEMBER_FEATURES = [
  {
    title: 'Palet 12 Warna Personal & Warna Hijab Terbaik (HEX)',
    desc: 'Daftar lengkap warna hijab paling mencerahkan, netral andalan, warna dihindari, dan warna bros.',
  },
  {
    title: 'Analisis Bentuk Wajah & Gaya Lipatan Hijab',
    desc: 'Rekomendasi draping voal & pashmina, bahan hijab, ciput/inner, bingkai kacamata, dan bentuk alis.',
  },
  {
    title: 'Panduan Busana Modest & Siluet Personal',
    desc: 'Kurasi tunik, kulot/palazzo, rok A-line, gamis, dan outer panjang berdasarkan kuesioner Anda.',
  },
  {
    title: 'Rekomendasi Makeup Harian & Formal + Swatch HEX',
    desc: 'Undertone foundation, warna lipstik anti-transfer hijab, blush, eyeshadow, dan highlighter.',
  },
  {
    title: '10+ Kombinasi Outfit Modest & Hijab + PDF Editorial',
    desc: 'Padu padan siap pakai untuk kerja, kasual, kondangan, dan akhir pekan beserta unduhan PDF.',
  },
];

export default function QuickPersonalColorPage() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ mimeType: string; base64Data: string } | null>(
    null
  );
  const [consentChecked, setConsentChecked] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuickColorTeaserResult | null>(null);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setResult(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Format foto harus JPG, JPEG, PNG, atau WEBP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran foto maksimal 10 MB.');
      return;
    }

    try {
      const compressed = await compressImageFile(file, { maxDimension: 1024, quality: 0.84 });
      setPreviewUrl(compressed.dataUrl);
      setImagePayload({ mimeType: compressed.mimeType, base64Data: compressed.base64Data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca foto.');
    }
  };

  const handleCheckColor = async () => {
    setError(null);
    if (!imagePayload) {
      setError('Silakan unggah 1 foto wajah berhijab terlebih dahulu.');
      return;
    }
    if (!consentChecked) {
      setError('Mohon centang persetujuan pemrosesan foto terlebih dahulu.');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch('/api/analyses/quick-color', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(imagePayload),
      });
      const { data: json, rawText } = await parseJsonResponse<{
        result?: QuickColorTeaserResult;
        error?: string;
      }>(res);
      if (!res.ok || !json?.result) {
        throw new Error(buildResponseError(res, json, rawText, 'Gagal membaca warna personal.'));
      }
      setResult(json.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menganalisis foto.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-kicker">CEK WARNA PERSONAL GRATIS · TANPA LOGIN</p>
          <h1 className="mt-3 font-editorial text-4xl font-medium text-espresso sm:text-5xl">
            Cukup Unggah 1 Foto Wajah Berhijab
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Lihat hasil estimasi <strong>Personal Color</strong> Anda dalam hitungan detik. Untuk
            membuka palet warna hijab lengkap, gaya lipatan hijab sesuai wajah, makeup, 10+ outfit
            modest, dan laporan PDF, silakan lanjutkan daftar menjadi Member PERSONA.
          </p>
        </div>

        {/* Upload Box */}
        {!result ? (
          <div className="surface-paper mx-auto mt-10 max-w-2xl rounded-[2rem] p-7 sm:p-10">
            <div className="flex items-start gap-3 rounded-2xl bg-beige/60 p-4 text-xs leading-relaxed text-espresso">
              <Sun className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>Tips foto terbaik:</strong> gunakan pencahayaan alami dekat jendela, tanpa
                filter kecantikan, minimal makeup, dan pakai kerudung warna netral (ivory/krem/abu
                muda).
              </p>
            </div>

            <div className="mt-6">
              {previewUrl ? (
                <div className="overflow-hidden rounded-2xl border border-espresso/12 bg-ivory">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Pratinjau foto wajah berhijab"
                    className="mx-auto aspect-[4/3] max-h-80 w-full object-cover"
                  />
                  <div className="flex items-center justify-between bg-[#FCFBF8] px-4 py-3 text-xs">
                    <span className="text-emerald-800 font-medium">Foto siap dicek</span>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-espresso/20 px-3 py-1 text-espresso hover:bg-beige">
                      <RefreshCw className="h-3 w-3" />
                      Ganti Foto
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="quick-color-upload"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-espresso/20 bg-ivory px-6 py-14 text-center transition-colors hover:border-espresso/45 hover:bg-ivory-deep"
                >
                  <Upload className="h-8 w-8 text-espresso/75" />
                  <p className="mt-3 text-sm font-medium text-espresso">
                    Klik untuk unggah 1 Foto Wajah Berhijab
                  </p>
                  <p className="mt-1 text-xs text-muted">JPG, JPEG, PNG, WEBP · Maks. 10 MB</p>
                  <input
                    id="quick-color-upload"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>

            <label className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-muted">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 rounded border-espresso/30 text-espresso"
              />
              <span>
                Saya menyetujui foto wajah ini diproses secara privat oleh AI PERSONA hanya untuk
                menampilkan estimasi Personal Color saya (tidak disimpan publik dan tidak digunakan
                untuk pelatihan AI).
              </span>
            </label>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="button"
              id="quick-color-submit-btn"
              disabled={analyzing}
              onClick={handleCheckColor}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-7 py-4 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menganalisis Personal Color Anda...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Cek Personal Color Saya Sekarang
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs text-muted">
              Sudah punya akun Member?{' '}
              <Link href="/auth/login" className="font-medium text-espresso underline">
                Login untuk analisis lengkap
              </Link>
            </p>
          </div>
        ) : (
          /* ================= RESULT: PERSONAL COLOR ONLY + LOCKED MEMBER SECTIONS ================= */
          <div className="mt-10 space-y-8">
            {result.needsBetterPhoto ? (
              <div className="surface-paper rounded-3xl p-8 text-center">
                <h2 className="font-editorial text-3xl text-espresso">
                  Foto Perlu Pencahayaan Lebih Jelas
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
                  {result.betterPhotoGuidance ||
                    'Pencahayaan foto kurang merata atau terkena filter. Mohon unggah ulang foto di dekat jendela.'}
                </p>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="mt-6 rounded-full bg-espresso px-6 py-3 text-xs font-medium text-ivory"
                >
                  Unggah Foto Ulang
                </button>
              </div>
            ) : (
              <>
                {/* UNLOCKED TEASER: PERSONAL COLOR ONLY */}
                <div className="surface-paper overflow-hidden rounded-[2rem]">
                  <div className="bg-espresso-deep px-7 py-8 text-ivory sm:px-10">
                    <p className="text-[11px] tracking-[0.24em] text-nude uppercase">
                      HASIL CEK CEPAT · PERSONAL COLOR ANDA
                    </p>
                    <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h2 className="font-editorial text-4xl font-medium sm:text-5xl">
                          {result.subcategory}
                        </h2>
                        <p className="mt-1 text-xs text-ivory/70">
                          Musim Utama: {result.mainSeason} · Keyakinan AI:{' '}
                          {result.confidence.toUpperCase()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setResult(null)}
                        className="rounded-full border border-ivory/25 px-4 py-2 text-xs text-ivory hover:bg-ivory/10"
                      >
                        Cek Foto Lain
                      </button>
                    </div>
                  </div>

                  <div className="p-7 sm:p-10">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl bg-ivory p-4 text-center">
                        <p className="text-[10px] tracking-widest text-muted uppercase">Undertone</p>
                        <p className="mt-1 font-editorial text-2xl capitalize text-espresso">
                          {result.undertone}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-ivory p-4 text-center">
                        <p className="text-[10px] tracking-widest text-muted uppercase">
                          Kedalaman Kulit
                        </p>
                        <p className="mt-1 font-editorial text-2xl capitalize text-espresso">
                          {result.skinDepth}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-ivory p-4 text-center">
                        <p className="text-[10px] tracking-widest text-muted uppercase">
                          Tingkat Kontras
                        </p>
                        <p className="mt-1 font-editorial text-2xl capitalize text-espresso">
                          {result.contrastLevel}
                        </p>
                      </div>
                    </div>

                    <p className="mt-6 text-sm leading-relaxed text-charcoal/90">
                      {result.shortSummary}
                    </p>

                    {result.previewSwatches?.length > 0 && (
                      <div className="mt-6">
                        <p className="editorial-kicker mb-3">
                          Cuplikan 4 Warna Awal Anda (8+ Warna Lain &amp; Warna Hijab Terkunci)
                        </p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {result.previewSwatches.slice(0, 4).map((sw) => (
                            <ColorSwatchCard key={`${sw.name}-${sw.hex}`} swatch={sw} compact />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-ivory-deep p-4 text-xs text-muted">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-espresso" />
                      <p>{result.lightingNotes}</p>
                    </div>
                  </div>
                </div>

                {/* LOCKED FULL ANALYSIS CTA FOR MEMBERS */}
                <div className="rounded-[2rem] border border-espresso/15 bg-beige/65 p-7 sm:p-10">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="editorial-kicker flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5" />
                        KHUSUS MEMBER PERSONA
                      </p>
                      <h3 className="mt-2 font-editorial text-3xl text-espresso sm:text-4xl">
                        Buka Panduan Lengkap Hijab, Makeup &amp; 10+ Outfit Modest
                      </h3>
                      <p className="mt-2 max-w-2xl text-sm text-muted">
                        Daftar menjadi Member melalui <strong>QRIS atau Transfer Bank</strong>.
                        Setelah konfirmasi pembayaran diverifikasi, Anda akan menerima{' '}
                        <strong>Username &amp; Password sementara</strong> via email untuk login,
                        melakukan analisis ulang secara lengkap, dan mengunduh PDF editorial Anda.
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {LOCKED_MEMBER_FEATURES.map((feat) => (
                      <div
                        key={feat.title}
                        className="rounded-2xl border border-espresso/10 bg-[#FCFBF8]/80 p-5"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-espresso">
                          <Lock className="h-3.5 w-3.5 shrink-0 text-nude-deep" />
                          <span>{feat.title}</span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-muted">{feat.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Link
                      href={`/daftar-member?season=${encodeURIComponent(result.subcategory)}`}
                      id="quick-result-register-member-btn"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-8 py-4 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep"
                    >
                      Daftar Member (QRIS / Transfer Bank)
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/auth/login"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/25 bg-ivory px-7 py-4 text-sm font-medium text-espresso transition-colors hover:bg-beige"
                    >
                      <LogIn className="h-4 w-4" />
                      Sudah Member? Login di Sini
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
