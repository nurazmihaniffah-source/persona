'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  QrCode,
  Building2,
  Upload,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Mail,
  ArrowRight,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { DEFAULT_REGISTRATION_CONFIG } from '@/lib/data/registration-config';
import { formatIDR } from '@/lib/data/packages';
import { compressImageFile } from '@/lib/utils/compress-image';
import { parseJsonResponse, buildResponseError } from '@/lib/utils/safe-json';
import type { RegistrationPaymentConfig } from '@/types/persona';

function DaftarMemberContent() {
  const searchParams = useSearchParams();
  const quickSeason = searchParams.get('season') || '';

  const [config, setConfig] = useState<RegistrationPaymentConfig>(DEFAULT_REGISTRATION_CONFIG);
  const [paymentMethod, setPaymentMethod] = useState<'qris' | 'bank_transfer'>('qris');
  const [selectedBank, setSelectedBank] = useState<string>('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [proofDataUrl, setProofDataUrl] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderId: string;
    amount: number;
    confirmationMessage: string;
    devSimulated?: boolean;
  } | null>(null);

  useEffect(() => {
    fetch('/api/registration-config')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.config) {
          const cfg = json.config as RegistrationPaymentConfig;
          setConfig(cfg);
          if (!cfg.enableQris && cfg.enableBankTransfer) {
            setPaymentMethod('bank_transfer');
          }
          if (cfg.bankAccounts?.length) {
            setSelectedBank(`${cfg.bankAccounts[0].bankName} - ${cfg.bankAccounts[0].accountNumber}`);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleProofUpload = async (file: File | null) => {
    if (!file) return;
    setError(null);
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Bukti pembayaran harus berupa gambar JPG, PNG, atau WEBP.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran gambar bukti pembayaran maksimal 10 MB.');
      return;
    }
    try {
      const compressed = await compressImageFile(file, { maxDimension: 900, quality: 0.72 });
      setProofFileName(file.name);
      setProofDataUrl(compressed.dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca bukti pembayaran.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!proofDataUrl) {
      setError('Mohon unggah foto / screenshot bukti pembayaran QRIS atau Transfer Bank.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/memberships/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          paymentMethod,
          selectedBank:
            paymentMethod === 'bank_transfer'
              ? selectedBank || config.bankAccounts[0]?.bankName
              : config.qrisMerchantName,
          proofImageDataUrl: proofDataUrl,
          quickAnalysisSeason: quickSeason || undefined,
        }),
      });
      const { data: json, rawText } = await parseJsonResponse<{
        orderId: string;
        amount: number;
        confirmationMessage: string;
        devSimulated?: boolean;
        error?: string;
      }>(res);
      if (!res.ok || !json) {
        throw new Error(
          buildResponseError(res, json, rawText, 'Gagal mengirim pendaftaran member.')
        );
      }
      setSubmittedOrder({
        orderId: json.orderId,
        amount: json.amount,
        confirmationMessage: json.confirmationMessage,
        devSimulated: json.devSimulated,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pendaftaran.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedOrder) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
        <div className="surface-paper rounded-[2rem] p-8 text-center sm:p-12">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
          <p className="editorial-kicker mt-5">KONFIRMASI PEMBAYARAN DITERIMA</p>
          <h1 className="mt-2 font-editorial text-4xl text-espresso">
            Terima Kasih, {fullName}!
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Nomor pendaftaran Anda:{' '}
            <strong className="font-mono text-espresso">{submittedOrder.orderId}</strong> (Nominal:{' '}
            <strong className="text-espresso">{formatIDR(submittedOrder.amount)}</strong>).
          </p>

          <div className="mt-6 rounded-2xl border border-espresso/12 bg-ivory p-5 text-left text-xs leading-relaxed text-charcoal/90">
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-espresso" />
              <div>
                <p className="font-semibold text-espresso">Tahap Berikutnya via Email ({email})</p>
                <p className="mt-1">{submittedOrder.confirmationMessage}</p>
                <ol className="mt-3 list-decimal space-y-1 pl-4 text-muted">
                  <li>Email konfirmasi bukti pembayaran telah dicatat untuk alamat email Anda.</li>
                  <li>Admin memverifikasi pembayaran QRIS / Transfer Anda.</li>
                  <li>
                    Anda menerima email balasan berisi <strong>Username &amp; Password Sementara</strong>.
                  </li>
                  <li>
                    Login di website PERSONA → lakukan <strong>Analisis Ulang Lengkap</strong> →
                    dapatkan seluruh 12 bagian laporan &amp; PDF!
                  </li>
                </ol>
              </div>
            </div>
          </div>

          {submittedOrder.devSimulated && (
            <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-left text-xs text-amber-950">
              <strong>Mode Localhost Dev:</strong> Anda bisa langsung membuka{' '}
              <Link href="/admin" className="font-semibold underline">
                Admin Dashboard (/admin)
              </Link>{' '}
              (login sebagai Admin Dev) → tab <strong>Pendaftaran Member</strong> → klik{' '}
              <strong>Verifikasi &amp; Buat Akun</strong> untuk langsung melihat Username &amp;
              Password sementara yang dihasilkan!
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-sm font-medium text-ivory"
            >
              Ke Halaman Login Member
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="rounded-full border border-espresso/25 px-6 py-3.5 text-sm font-medium text-espresso"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="editorial-kicker">PENDAFTARAN MEMBER PERSONA</p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-espresso sm:text-5xl">
          {config.pageTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{config.pageSubtitle}</p>
        {quickSeason && (
          <p className="mt-3 inline-block rounded-full bg-beige px-4 py-1.5 text-xs font-medium text-espresso">
            Hasil Cek Cepat Anda: <strong>{quickSeason}</strong> — lanjutkan daftar untuk membuka
            dossier lengkap
          </p>
        )}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: MEMBERSHIP BENEFITS & PAYMENT DETAILS (ADMIN-CONFIGURABLE) */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[2rem] bg-espresso-deep p-7 text-ivory sm:p-8">
            <p className="text-[11px] tracking-[0.22em] text-nude uppercase">KEANGGOTAAN PENUH</p>
            <h2 className="mt-2 font-editorial text-3xl font-medium">{config.membershipName}</h2>

            <div className="mt-5 flex items-baseline gap-2.5">
              <span className="font-editorial text-4xl font-semibold">
                {formatIDR(config.membershipPrice)}
              </span>
              {config.originalPrice && config.originalPrice > config.membershipPrice && (
                <span className="text-sm text-ivory/50 line-through">
                  {formatIDR(config.originalPrice)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-ivory/65">
              Sekali bayar · Termasuk akun member &amp; analisis ulang lengkap + PDF
            </p>

            <ul className="mt-6 space-y-2.5 border-t border-ivory/15 pt-5 text-xs leading-relaxed text-ivory/90">
              {config.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-nude" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-paper rounded-3xl p-6 text-xs leading-relaxed text-muted">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-espresso" />
              <div>
                <p className="font-semibold text-espresso">Alur Aktivasi Akun Member</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-4">
                  <li>Lakukan pembayaran lewat QRIS atau Transfer Bank di samping.</li>
                  <li>Isi data diri &amp; unggah bukti pembayaran.</li>
                  <li>Email konfirmasi pembayaran dikirim ke alamat email Anda.</li>
                  <li>
                    Setelah diverifikasi, Anda mendapat email balasan berisi{' '}
                    <strong>Username &amp; Password Sementara</strong>.
                  </li>
                  <li>
                    Login → lakukan <strong>Analisis Ulang Lengkap</strong> → hasil lengkap &amp;
                    PDF langsung terbuka!
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PAYMENT METHOD (QRIS / TRANSFER) + REGISTRATION FORM */}
        <div className="surface-paper rounded-[2rem] p-7 sm:p-9 lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="editorial-kicker">LANGKAH 1 · PILIH METODE PEMBAYARAN</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {config.enableQris && (
                  <button
                    type="button"
                    id="pay-method-qris"
                    onClick={() => setPaymentMethod('qris')}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                      paymentMethod === 'qris'
                        ? 'border-espresso bg-ivory-deep ring-2 ring-espresso/15'
                        : 'border-espresso/15 bg-ivory hover:bg-ivory-deep'
                    }`}
                  >
                    <QrCode className="h-5 w-5 text-espresso" />
                    <div>
                      <p className="text-sm font-semibold text-espresso">QRIS</p>
                      <p className="text-[11px] text-muted">Scan dari m-Banking / e-Wallet</p>
                    </div>
                  </button>
                )}

                {config.enableBankTransfer && (
                  <button
                    type="button"
                    id="pay-method-transfer"
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-espresso bg-ivory-deep ring-2 ring-espresso/15'
                        : 'border-espresso/15 bg-ivory hover:bg-ivory-deep'
                    }`}
                  >
                    <Building2 className="h-5 w-5 text-espresso" />
                    <div>
                      <p className="text-sm font-semibold text-espresso">Transfer Bank</p>
                      <p className="text-[11px] text-muted">Rekening resmi PERSONA</p>
                    </div>
                  </button>
                )}
              </div>
            </div>

            {/* PAYMENT INSTRUCTION BOX */}
            {paymentMethod === 'qris' && config.enableQris && (
              <div className="rounded-2xl border border-espresso/12 bg-ivory p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                  QRIS · {config.qrisMerchantName}
                </p>
                <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
                  {config.qrisImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={config.qrisImageUrl}
                      alt="Kode QRIS PERSONA"
                      className="h-44 w-44 rounded-xl border border-espresso/15 bg-white object-contain p-2"
                    />
                  ) : (
                    <div className="flex h-44 w-44 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-espresso/25 bg-[#FCFBF8] p-4 text-center">
                      <QrCode className="h-14 w-14 text-espresso/75" />
                      <p className="mt-2 text-[10px] font-medium text-espresso">
                        QRIS {config.qrisMerchantName}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        (Admin dapat unggah gambar QRIS di /admin)
                      </p>
                    </div>
                  )}
                  <div className="text-xs leading-relaxed text-muted">
                    <p className="font-medium text-espresso">
                      Nominal Transfer: {formatIDR(config.membershipPrice)}
                    </p>
                    <p className="mt-2">{config.qrisInstructions}</p>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'bank_transfer' && config.enableBankTransfer && (
              <div className="rounded-2xl border border-espresso/12 bg-ivory p-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                  Rekening Transfer Bank · Nominal {formatIDR(config.membershipPrice)}
                </p>
                <div className="space-y-2.5">
                  {config.bankAccounts.map((bank) => {
                    const label = `${bank.bankName} - ${bank.accountNumber}`;
                    const isSelected = selectedBank === label;
                    return (
                      <div
                        key={bank.id}
                        onClick={() => setSelectedBank(label)}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                          isSelected
                            ? 'border-espresso bg-[#FCFBF8]'
                            : 'border-espresso/12 bg-[#FCFBF8]/60 hover:bg-[#FCFBF8]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-espresso">{bank.bankName}</p>
                          <p className="font-mono text-sm font-medium text-charcoal">
                            {bank.accountNumber}
                          </p>
                          <p className="text-[11px] text-muted">a.n. {bank.accountHolder}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(bank.id, bank.accountNumber.replace(/\s+/g, ''));
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-espresso/20 px-3 py-1.5 text-[11px] text-espresso hover:bg-beige"
                        >
                          {copiedId === bank.id ? (
                            <>
                              <Check className="h-3 w-3" /> Disalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Salin
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs leading-relaxed text-muted">
                  {config.bankTransferInstructions}
                </p>
              </div>
            )}

            {/* REGISTRANT INFO */}
            <div className="border-t border-espresso/10 pt-5">
              <p className="editorial-kicker">LANGKAH 2 · DATA DIRI &amp; BUKTI PEMBAYARAN</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-espresso">Nama Lengkap *</label>
                  <input
                    id="member-reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Alya Kirana"
                    className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-espresso">
                    Email Aktif (Untuk Username &amp; Password) *
                  </label>
                  <input
                    id="member-reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-espresso">
                    Nomor WhatsApp (Opsional)
                  </label>
                  <input
                    id="member-reg-wa"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* PAYMENT PROOF UPLOAD */}
            <div>
              <label className="block text-xs font-medium text-espresso">
                Unggah Bukti Pembayaran (Screenshot QRIS / Struk Transfer) *
              </label>
              <label
                htmlFor="member-proof-upload"
                className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-espresso/20 bg-ivory px-5 py-6 text-center transition-colors hover:bg-ivory-deep"
              >
                {proofDataUrl ? (
                  <div className="w-full space-y-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proofDataUrl}
                      alt="Bukti pembayaran"
                      className="mx-auto max-h-44 rounded-xl object-contain"
                    />
                    <p className="text-xs font-medium text-emerald-800">
                      ✓ {proofFileName || 'Bukti bayar siap dikirim'} (klik untuk ganti)
                    </p>
                  </div>
                ) : (
                  <>
                    <Upload className="h-6 w-6 text-espresso/70" />
                    <p className="mt-2 text-xs font-medium text-espresso">
                      Klik untuk unggah bukti pembayaran
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">JPG, PNG, WEBP · Maks. 4 MB</p>
                  </>
                )}
                <input
                  id="member-proof-upload"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleProofUpload(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              id="member-reg-submit-btn"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-7 py-4 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengirim Konfirmasi Pembayaran...
                </>
              ) : (
                <>
                  Kirim Konfirmasi Pembayaran &amp; Daftar Member
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-muted">
              Sudah menerima Username &amp; Password Sementara?{' '}
              <Link href="/auth/login" className="font-medium text-espresso underline">
                Login di sini
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function DaftarMemberPage() {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl px-5 py-24 text-center text-sm text-muted">
            Memuat halaman pendaftaran member...
          </div>
        }
      >
        <DaftarMemberContent />
      </Suspense>
      <Footer />
    </div>
  );
}
