'use client';

import React, { useEffect, useState, use, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  Check,
  ShieldCheck,
  CreditCard,
  Tag,
  AlertCircle,
  Loader2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { isDevDemoModeEnabled } from '@/lib/firebase/client';
import { DEFAULT_PRICING_PACKAGES, formatIDR } from '@/lib/data/packages';
import type { ConfidenceSummary, PricingPackage } from '@/types/persona';

interface PreviewState {
  analysisId: string;
  clientName?: string;
  previewTeaser?: {
    mainSeasonHint: string;
    undertoneDirection: string;
    bodyProportionReady: boolean;
    faceShapeReady: boolean;
    outfitCount: number;
    palettePreviewHexes: string[];
  };
  confidenceLevels?: ConfidenceSummary;
}

function CheckoutContent({ params }: { params: Promise<{ analysisId: string }> }) {
  const { analysisId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPkg = searchParams.get('package') || 'complete-style';
  const returningStatus = searchParams.get('status');
  const isDevSandbox = searchParams.get('dev_sandbox') === '1' && isDevDemoModeEnabled;
  const devOrderId = searchParams.get('order_id') || '';
  const devAmountParam = searchParams.get('amount');

  const { profile, isDemoMode, getIdToken } = useAuth();
  const [packages, setPackages] = useState<PricingPackage[]>(DEFAULT_PRICING_PACKAGES);
  const [selectedPkgId, setSelectedPkgId] = useState(initialPkg);
  const [promoCode, setPromoCode] = useState('');
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [simulatingDevPay, setSimulatingDevPay] = useState(false);
  const [verifyingWebhook, setVerifyingWebhook] = useState(returningStatus === 'checking');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load active packages from Firestore / API
    fetch('/api/packages')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.packages?.length) setPackages(d.packages);
      })
      .catch(() => {});

    // Load preview teaser from sessionStorage if present
    try {
      const raw = window.sessionStorage.getItem(`persona_preview_${analysisId}`);
      if (raw) {
        setPreview(JSON.parse(raw) as PreviewState);
      }
    } catch {
      // ignore
    }
  }, [analysisId]);

  // Check report status (never unlocks from URL query alone — strictly asks backend!)
  useEffect(() => {
    let cancelled = false;
    let attempts = 0;

    const checkUnlockStatus = async () => {
      const token = await getIdToken();
      if (!token && !isDemoMode) {
        setVerifyingWebhook(false);
        return;
      }

      try {
        const res = await fetch(`/api/reports/${analysisId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (cancelled) return;

        if (res.ok) {
          // Server confirmed verified payment unlocked this report!
          router.replace(`/report/${analysisId}`);
          return;
        }

        if (res.status === 402) {
          const lockedData = await res.json();
          if (lockedData.previewTeaser) {
            setPreview((prev) => ({
              analysisId,
              clientName: prev?.clientName || profile?.fullName,
              previewTeaser: lockedData.previewTeaser,
              confidenceLevels: lockedData.confidenceLevels,
            }));
          }
        }
      } catch {
        // ignore network hiccup during poll
      }

      if (returningStatus === 'checking' && attempts < 8 && !cancelled) {
        attempts += 1;
        setTimeout(checkUnlockStatus, 3000);
      } else {
        setVerifyingWebhook(false);
      }
    };

    checkUnlockStatus();
    return () => {
      cancelled = true;
    };
  }, [analysisId, getIdToken, isDemoMode, profile?.fullName, returningStatus, router]);

  const selectedPackage =
    packages.find((p) => p.packageId === selectedPkgId) || packages[1] || packages[0];

  const handleCheckout = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const token = await getIdToken();
      if (!token && !isDemoMode) {
        throw new Error('Silakan masuk ke akun Anda terlebih dahulu untuk melanjutkan pembayaran.');
      }

      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          analysisId,
          packageId: selectedPackage.packageId,
          promoCode: promoCode.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat sesi pembayaran.');
      }

      if (data.checkoutUrl) {
        if (data.devSimulated) {
          router.push(data.checkoutUrl);
        } else {
          window.location.href = data.checkoutUrl;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memulai pembayaran.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateDevWebhook = async (paymentMethod: string) => {
    if (!isDevDemoModeEnabled) return;
    setSimulatingDevPay(true);
    setError(null);
    try {
      const res = await fetch('/api/dev/simulate-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: devOrderId,
          analysisId,
          paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Simulasi webhook gagal.');
      router.push(`/report/${analysisId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulasi webhook gagal.');
    } finally {
      setSimulatingDevPay(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      {/* Verifying Webhook Banner */}
      {verifyingWebhook && (
        <div className="mb-8 flex items-center gap-3 rounded-2xl border border-espresso/20 bg-beige/70 p-5 text-sm text-espresso">
          <Loader2 className="h-5 w-5 animate-spin shrink-0" />
          <div>
            <p className="font-medium">Memverifikasi Pembayaran di Server...</p>
            <p className="text-xs text-muted">
              Laporan hanya dibuka setelah sistem kami menerima konfirmasi bertanda tangan dari
              gateway pembayaran. Mohon tunggu beberapa detik.
            </p>
          </div>
        </div>
      )}

      {/* Localhost Dev-Only Sandbox Payment Simulator (STRICTLY invisible in production) */}
      {isDevSandbox && (
        <div className="mb-8 rounded-3xl border-2 border-espresso/30 bg-[#FCFBF8] p-6 sm:p-8 shadow-lg">
          <p className="editorial-kicker">MODE LOCALHOST DEV · SIMULASI GATEWAY PEMBAYARAN</p>
          <h2 className="mt-2 font-editorial text-3xl text-espresso">
            Selesaikan Simulasi Pembayaran Lokal
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Order ID: <code className="font-mono text-espresso">{devOrderId}</code> · Nominal:{' '}
            <strong className="text-espresso">
              {formatIDR(Number(devAmountParam || selectedPackage.price))}
            </strong>
            . Karena Midtrans/Xendit belum diisi pada <code className="font-mono">.env.local</code>,
            pilih salah satu metode di bawah untuk menyimulasikan webhook terverifikasi di localhost.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {[
              { id: 'qris_dev_sandbox', label: 'Simulasi Bayar QRIS' },
              { id: 'bca_va_dev_sandbox', label: 'Simulasi BCA Virtual Account' },
              { id: 'gopay_dev_sandbox', label: 'Simulasi GoPay E-Wallet' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={simulatingDevPay}
                onClick={() => handleSimulateDevWebhook(m.id)}
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-3 text-xs font-medium text-ivory transition-colors hover:bg-espresso-deep disabled:opacity-50"
              >
                {simulatingDevPay ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Locked Report Preview Card */}
      <div className="surface-paper overflow-hidden rounded-[2rem]">
        <div className="bg-espresso-deep px-7 py-8 text-ivory sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] tracking-[0.22em] text-nude uppercase">
                ANALISIS AI SELESAI · PRATINJAU TERKUNCI
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-medium sm:text-4xl">
                Dossier Gaya Personal {preview?.clientName || profile?.fullName || 'Anda'} Siap
                Dibuka
              </h1>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-nude/40 bg-ivory/10 px-4 py-1.5 text-xs">
              <Lock className="h-3.5 w-3.5 text-nude" />
              Menunggu Pembayaran Terverifikasi
            </span>
          </div>
        </div>

        <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <p className="editorial-kicker">RINGKASAN TEMUAN AWAL</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-ivory p-4">
                <p className="text-[10px] tracking-widest text-muted uppercase">Arah Musim</p>
                <p className="mt-1 font-editorial text-2xl text-espresso">
                  {preview?.previewTeaser?.mainSeasonHint || 'Terkurasi'}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">Sub-musim detail terbuka di laporan</p>
              </div>
              <div className="rounded-2xl bg-ivory p-4">
                <p className="text-[10px] tracking-widest text-muted uppercase">Arah Undertone</p>
                <p className="mt-1 font-editorial text-2xl capitalize text-espresso">
                  {preview?.previewTeaser?.undertoneDirection || 'Terdeteksi'}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">Lengkap dengan 12 kode HEX</p>
              </div>
              <div className="rounded-2xl bg-ivory p-4">
                <p className="text-[10px] tracking-widest text-muted uppercase">Kombinasi Outfit</p>
                <p className="mt-1 font-editorial text-2xl text-espresso">
                  {preview?.previewTeaser?.outfitCount || 10}+ Look
                </p>
                <p className="mt-0.5 text-[11px] text-muted">Kerja, Kasual, Formal, Weekend</p>
              </div>
            </div>

            {preview?.confidenceLevels?.lightingNotes && (
              <div className="rounded-2xl border border-espresso/10 bg-ivory-deep p-4 text-xs leading-relaxed text-espresso">
                <strong className="uppercase tracking-wider">
                  Catatan Kualitas Foto ({preview.confidenceLevels.overall.toUpperCase()}):
                </strong>{' '}
                {preview.confidenceLevels.lightingNotes}
              </div>
            )}
          </div>

          {/* Blurred Teaser Swatches */}
          <div className="flex flex-col justify-between rounded-2xl border border-espresso/12 bg-ivory p-5 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-espresso">
                Cuplikan Palet Personal Anda (Terkunci)
              </p>
              <div className="relative mt-4 overflow-hidden rounded-xl p-2">
                <div className="grid grid-cols-3 gap-2 blur-[5px] select-none">
                  {(
                    preview?.previewTeaser?.palettePreviewHexes || [
                      '#D8B9AD',
                      '#B86B52',
                      '#8A967E',
                      '#C19A6B',
                      '#4F7778',
                      '#493A34',
                    ]
                  ).map((hex, i) => (
                    <div
                      key={`${hex}-${i}`}
                      className="h-14 rounded-lg"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-ivory/40">
                  <Lock className="h-5 w-5 text-espresso" />
                  <span className="mt-1 text-[11px] font-medium text-espresso">
                    12 Swatch + Kode HEX Terkunci
                  </span>
                </div>
              </div>
            </div>
            <Link
              href="/report/sample"
              className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-espresso underline underline-offset-4"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Lihat contoh laporan penuh terlebih dahulu
            </Link>
          </div>
        </div>
      </div>

      {/* Package Selection & Indonesian Payment Checkout */}
      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="editorial-kicker">PILIH PAKET LAPORAN</p>
          <h2 className="font-editorial text-3xl text-espresso">Buka Dossier Sesuai Kebutuhan</h2>

          <div className="mt-4 space-y-4">
            {packages
              .filter((p) => p.isActive)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((pkg) => {
                const isSelected = pkg.packageId === selectedPackage.packageId;
                return (
                  <button
                    key={pkg.packageId}
                    type="button"
                    id={`checkout-pkg-${pkg.slug}`}
                    onClick={() => setSelectedPkgId(pkg.packageId)}
                    className={`w-full rounded-3xl border p-6 text-left transition-all ${
                      isSelected
                        ? 'border-espresso bg-[#FCFBF8] ring-2 ring-espresso/15'
                        : 'border-espresso/12 bg-ivory hover:bg-[#FCFBF8]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-editorial text-2xl text-espresso">
                            {pkg.packageName}
                          </h3>
                          {pkg.badge && (
                            <span className="rounded-full bg-beige px-2.5 py-0.5 text-[10px] font-medium text-espresso">
                              {pkg.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-muted">{pkg.subtitle}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-editorial text-2xl font-semibold text-espresso">
                          {formatIDR(pkg.price)}
                        </p>
                        {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                          <p className="text-xs text-muted line-through">
                            {formatIDR(pkg.originalPrice)}
                          </p>
                        )}
                      </div>
                    </div>

                    <ul className="mt-4 grid gap-1.5 border-t border-espresso/10 pt-4 text-xs text-charcoal/85 sm:grid-cols-2">
                      {pkg.features.slice(0, 6).map((f) => (
                        <li key={f} className="flex items-start gap-1.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-espresso" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Summary & Payment Box */}
        <div className="lg:col-span-5">
          <div className="surface-paper sticky top-24 rounded-[2rem] p-7">
            <p className="editorial-kicker">RINGKASAN PEMBAYARAN</p>
            <h3 className="mt-2 font-editorial text-2xl text-espresso">
              {selectedPackage.packageName}
            </h3>

            {/* Promo Code */}
            <div className="mt-5">
              <label htmlFor="promo-code-input" className="block text-xs font-medium text-espresso">
                Kode Promo (Opsional)
              </label>
              <div className="relative mt-1.5">
                <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="promo-code-input"
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: PERSONA20"
                  className="w-full rounded-xl border border-espresso/15 bg-ivory py-2.5 pl-10 pr-4 font-mono text-xs uppercase text-charcoal focus:border-espresso focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Diskon diverifikasi otomatis di server saat checkout dibuat.
              </p>
            </div>

            <div className="mt-6 space-y-2.5 border-y border-espresso/10 py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Harga Paket</span>
                <span className="font-medium text-charcoal">{formatIDR(selectedPackage.price)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-espresso">
                <span>Total Estimasi</span>
                <span>{formatIDR(selectedPackage.price)}</span>
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="button"
              id="checkout-pay-btn"
              disabled={submitting}
              onClick={handleCheckout}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-4 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menghubungkan ke Gateway...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Bayar &amp; Buka Laporan
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {/* Supported Indonesian Payment Methods */}
            <div className="mt-6 rounded-2xl bg-ivory p-4">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-muted uppercase">
                METODE PEMBAYARAN INDONESIA
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-espresso">
                {['QRIS', 'BCA VA', 'Mandiri VA', 'BNI VA', 'BRI VA', 'GoPay', 'ShopeePay', 'OVO', 'Bank Transfer'].map(
                  (m) => (
                    <span
                      key={m}
                      className="rounded-md border border-espresso/12 bg-[#FCFBF8] px-2.5 py-1"
                    >
                      {m}
                    </span>
                  )
                )}
              </div>
              <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-espresso" />
                <span>
                  Verifikasi webhook bertanda tangan di server. Laporan terbuka otomatis segera
                  setelah transaksi terkonfirmasi lunas.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl px-5 py-24 text-center text-sm text-muted">
            Memuat pratinjau laporan...
          </div>
        }
      >
        <CheckoutContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
