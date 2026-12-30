'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  Sparkles,
  CreditCard,
  AlertTriangle,
  Package,
  Tag,
  FileEdit,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { formatIDR } from '@/lib/data/packages';
import type {
  AILogEntry,
  PaymentDocument,
  PricingPackage,
  PromoCode,
  UserProfile,
} from '@/types/persona';

interface AdminAnalysisRow {
  analysisId: string;
  userId: string;
  clientName: string;
  analysisStatus: string;
  isUnlocked: boolean;
  season: string;
  errorMessage: string | null;
  createdAt: string;
}

interface AdminOverviewData {
  metrics: {
    totalUsers: number;
    totalAnalyses: number;
    totalRevenue: number;
    paidTransactions: number;
    failedAiRuns: number;
  };
  users: UserProfile[];
  analyses: AdminAnalysisRow[];
  payments: PaymentDocument[];
  packages: PricingPackage[];
  promoCodes: PromoCode[];
  aiLogs: AILogEntry[];
  siteContent: {
    heroHeadlineId?: string;
    heroSubheadlineId?: string;
    announcementBanner?: string;
  } | null;
}

type AdminTab =
  | 'transactions'
  | 'analyses'
  | 'packages'
  | 'promos'
  | 'users'
  | 'content'
  | 'ai_logs';

export default function AdminDashboardPage() {
  const { profile, loading: authLoading, isDemoMode, getIdToken } = useAuth();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<AdminTab>('transactions');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Promo form
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<'percentage' | 'fixed'>('percentage');
  const [promoValue, setPromoValue] = useState('20');
  const [promoMaxUses, setPromoMaxUses] = useState('100');

  // CMS Content form
  const [heroHeadlineId, setHeroHeadlineId] = useState('Discover the Colors That Make You Shine.');
  const [heroSubheadlineId, setHeroSubheadlineId] = useState(
    'Dirancang khusus untuk wanita berhijab — analisis personal color, warna & gaya hijab sesuai bentuk wajah, makeup, dan panduan modest fashion berbasis AI.'
  );
  const [announcementBanner, setAnnouncementBanner] = useState('');

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token && !isDemoMode) {
        throw new Error('Silakan masuk menggunakan akun Administrator PERSONA.');
      }
      const res = await fetch('/api/admin/overview', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal memuat data admin.');
      }
      setData(json as AdminOverviewData);
      if (json.siteContent) {
        if (json.siteContent.heroHeadlineId) setHeroHeadlineId(json.siteContent.heroHeadlineId);
        if (json.siteContent.heroSubheadlineId)
          setHeroSubheadlineId(json.siteContent.heroSubheadlineId);
        setAnnouncementBanner(json.siteContent.announcementBanner || '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat dasbor admin.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    if (!authLoading) {
      fetchOverview();
    }
  }, [authLoading, fetchOverview]);

  const runAdminAction = async (action: string, payload: Record<string, unknown>, successMsg: string) => {
    setNotice(null);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/overview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Aksi gagal.');
      setNotice(successMsg);
      await fetchOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-ivory">
        <Navbar />
        <div className="mx-auto max-w-6xl px-5 py-24 text-center text-sm text-muted">
          Memverifikasi hak akses administrator...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-espresso/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-kicker flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              PERSONA ADMINISTRATION
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-medium text-espresso">
              Atelier Operations &amp; Analytics
            </h1>
            <p className="mt-1 text-xs text-muted">
              Masuk sebagai: {profile?.email || 'Belum masuk'}
            </p>
          </div>
          <button
            type="button"
            onClick={fetchOverview}
            className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-ivory-deep px-5 py-2.5 text-xs font-medium text-espresso hover:bg-beige"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Muat Ulang Data
          </button>
        </div>

        {notice && (
          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-espresso/15 bg-beige/70 px-5 py-3 text-xs font-medium text-espresso">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error ? (
          <div className="surface-paper mt-8 rounded-3xl p-8 text-center">
            <AlertTriangle className="mx-auto h-9 w-9 text-amber-700" />
            <h2 className="mt-4 font-editorial text-2xl text-espresso">Akses Admin Diperlukan</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{error}</p>
            <p className="mx-auto mt-3 max-w-lg text-xs text-muted">
              Pastikan akun Anda memiliki <code className="font-mono">role: &quot;admin&quot;</code>{' '}
              di koleksi Firestore <code className="font-mono">users/</code> atau email Anda
              terdaftar pada <code className="font-mono">ADMIN_BOOTSTRAP_EMAILS</code>.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/auth/login"
                className="rounded-full bg-espresso px-6 py-2.5 text-xs font-medium text-ivory"
              >
                Masuk Akun Admin
              </Link>
              <Link
                href="/"
                className="rounded-full border border-espresso/20 px-6 py-2.5 text-xs font-medium text-espresso"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : loading || !data ? (
          <div className="surface-paper mt-8 rounded-3xl p-12 text-center text-sm text-muted">
            Memuat metrik operasional PERSONA...
          </div>
        ) : (
          <>
            {/* Top KPI Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="surface-paper rounded-2xl p-5">
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted">
                  <Users className="h-3.5 w-3.5" /> Total Pengguna
                </p>
                <p className="mt-2 font-editorial text-3xl text-espresso">
                  {data.metrics.totalUsers}
                </p>
              </div>
              <div className="surface-paper rounded-2xl p-5">
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted">
                  <Sparkles className="h-3.5 w-3.5" /> Total Analisis
                </p>
                <p className="mt-2 font-editorial text-3xl text-espresso">
                  {data.metrics.totalAnalyses}
                </p>
              </div>
              <div className="surface-paper rounded-2xl p-5">
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted">
                  <CreditCard className="h-3.5 w-3.5" /> Total Pendapatan
                </p>
                <p className="mt-2 font-editorial text-3xl text-espresso">
                  {formatIDR(data.metrics.totalRevenue)}
                </p>
              </div>
              <div className="surface-paper rounded-2xl p-5">
                <p className="text-[11px] uppercase tracking-wider text-muted">Transaksi Lunas</p>
                <p className="mt-2 font-editorial text-3xl text-espresso">
                  {data.metrics.paidTransactions}
                </p>
              </div>
              <div className="surface-paper rounded-2xl p-5">
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-700" /> AI Failures
                </p>
                <p className="mt-2 font-editorial text-3xl text-espresso">
                  {data.metrics.failedAiRuns}
                </p>
              </div>
            </div>

            {/* Admin Sub-Navigation */}
            <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
              {[
                { key: 'transactions', label: 'Transaksi Pembayaran' },
                { key: 'analyses', label: 'Status Analisis & Laporan' },
                { key: 'packages', label: 'Paket Harga' },
                { key: 'promos', label: 'Kode Promo' },
                { key: 'users', label: 'Pengguna & Role' },
                { key: 'content', label: 'Konten Landing Page' },
                { key: 'ai_logs', label: 'Monitor AI Logs' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key as AdminTab)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    tab === t.key
                      ? 'bg-espresso text-ivory'
                      : 'border border-espresso/15 bg-[#FCFBF8] text-muted hover:text-espresso'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab Panels */}
            <div className="surface-paper mt-5 overflow-hidden rounded-3xl p-6 sm:p-8">
              {tab === 'transactions' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-espresso/10 text-[11px] uppercase tracking-wider text-muted">
                      <tr>
                        <th className="pb-3 pr-4">Order ID</th>
                        <th className="pb-3 pr-4">Paket</th>
                        <th className="pb-3 pr-4">Gateway</th>
                        <th className="pb-3 pr-4">Nominal</th>
                        <th className="pb-3 pr-4">Status</th>
                        <th className="pb-3">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-espresso/10">
                      {data.payments.map((p) => (
                        <tr key={p.paymentId}>
                          <td className="py-3.5 pr-4 font-mono">{p.orderId}</td>
                          <td className="py-3.5 pr-4">{p.packageName}</td>
                          <td className="py-3.5 pr-4 uppercase">{p.paymentGateway}</td>
                          <td className="py-3.5 pr-4 font-medium">{formatIDR(p.amount)}</td>
                          <td className="py-3.5 pr-4">
                            <span className="rounded-full bg-ivory-deep px-2.5 py-1 font-medium capitalize text-espresso">
                              {p.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3.5 text-muted">
                            {new Date(p.createdAt).toLocaleString('id-ID')}
                          </td>
                        </tr>
                      ))}
                      {data.payments.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-muted">
                            Belum ada transaksi tercatat.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === 'analyses' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-espresso/10 text-[11px] uppercase tracking-wider text-muted">
                      <tr>
                        <th className="pb-3 pr-4">ID Analisis</th>
                        <th className="pb-3 pr-4">Klien</th>
                        <th className="pb-3 pr-4">Musim Warna</th>
                        <th className="pb-3 pr-4">Status AI</th>
                        <th className="pb-3 pr-4">Laporan</th>
                        <th className="pb-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-espresso/10">
                      {data.analyses.map((a) => (
                        <tr key={a.analysisId}>
                          <td className="py-3.5 pr-4 font-mono">{a.analysisId.slice(0, 12)}</td>
                          <td className="py-3.5 pr-4">{a.clientName}</td>
                          <td className="py-3.5 pr-4">{a.season}</td>
                          <td className="py-3.5 pr-4 capitalize">{a.analysisStatus}</td>
                          <td className="py-3.5 pr-4">
                            {a.isUnlocked ? 'Terbuka' : 'Terkunci'}
                          </td>
                          <td className="py-3.5">
                            <Link
                              href={`/report/${a.analysisId}`}
                              className="inline-flex items-center gap-1 text-espresso underline"
                            >
                              Lihat <ExternalLink className="h-3 w-3" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === 'packages' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-editorial text-2xl text-espresso">
                      <Package className="h-5 w-5" /> Manajemen Paket Harga
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        runAdminAction(
                          'seed_default_packages',
                          {},
                          'Paket harga bawaan berhasil disinkronkan ke Firestore.'
                        )
                      }
                      className="rounded-full border border-espresso/20 px-4 py-2 text-xs font-medium text-espresso hover:bg-beige"
                    >
                      Sinkronkan Paket Bawaan ke Firestore
                    </button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    {data.packages.map((pkg) => (
                      <div key={pkg.packageId} className="rounded-2xl border border-espresso/12 bg-ivory p-5">
                        <p className="font-editorial text-xl text-espresso">{pkg.packageName}</p>
                        <p className="mt-1 text-lg font-semibold text-charcoal">
                          {formatIDR(pkg.price)}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const nextPrice = window.prompt(
                                `Masukkan harga baru (IDR) untuk ${pkg.packageName}:`,
                                String(pkg.price)
                              );
                              if (!nextPrice || Number.isNaN(Number(nextPrice))) return;
                              runAdminAction(
                                'upsert_package',
                                { ...pkg, price: Number(nextPrice) },
                                `Harga ${pkg.packageName} diperbarui.`
                              );
                            }}
                            className="rounded-full bg-espresso px-3.5 py-1.5 text-[11px] text-ivory"
                          >
                            Ubah Harga
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              runAdminAction(
                                'upsert_package',
                                { ...pkg, isActive: !pkg.isActive },
                                `Status aktif ${pkg.packageName} diperbarui.`
                              )
                            }
                            className="rounded-full border border-espresso/20 px-3.5 py-1.5 text-[11px] text-espresso"
                          >
                            {pkg.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'promos' && (
                <div className="space-y-6">
                  <h2 className="flex items-center gap-2 font-editorial text-2xl text-espresso">
                    <Tag className="h-5 w-5" /> Buat &amp; Kelola Kode Promo
                  </h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runAdminAction(
                        'upsert_promo',
                        {
                          code: promoCode,
                          discountType: promoType,
                          discountValue: Number(promoValue),
                          maxUses: Number(promoMaxUses),
                          isActive: true,
                        },
                        `Kode promo ${promoCode.toUpperCase()} disimpan.`
                      );
                      setPromoCode('');
                    }}
                    className="grid gap-3 rounded-2xl bg-ivory p-5 sm:grid-cols-5"
                  >
                    <input
                      type="text"
                      required
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="KODE (mis. PERSONA20)"
                      className="rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3 py-2 font-mono text-xs uppercase"
                    />
                    <select
                      value={promoType}
                      onChange={(e) => setPromoType(e.target.value as 'percentage' | 'fixed')}
                      className="rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3 py-2 text-xs"
                    >
                      <option value="percentage">Persentase (%)</option>
                      <option value="fixed">Nominal (IDR)</option>
                    </select>
                    <input
                      type="number"
                      required
                      value={promoValue}
                      onChange={(e) => setPromoValue(e.target.value)}
                      placeholder="Nilai diskon"
                      className="rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      required
                      value={promoMaxUses}
                      onChange={(e) => setPromoMaxUses(e.target.value)}
                      placeholder="Maks pakai"
                      className="rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-espresso px-4 py-2 text-xs font-medium text-ivory"
                    >
                      Simpan Promo
                    </button>
                  </form>

                  <div className="space-y-2">
                    {data.promoCodes.map((pc) => (
                      <div
                        key={pc.codeId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-espresso/10 bg-ivory px-4 py-3 text-xs"
                      >
                        <div>
                          <span className="font-mono font-semibold text-espresso">{pc.code}</span>
                          <span className="ml-3 text-muted">
                            {pc.discountType === 'percentage'
                              ? `${pc.discountValue}%`
                              : formatIDR(pc.discountValue)}{' '}
                            · Terpakai {pc.usedCount}/{pc.maxUses}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            runAdminAction(
                              'upsert_promo',
                              { ...pc, isActive: !pc.isActive },
                              `Status promo ${pc.code} diperbarui.`
                            )
                          }
                          className="rounded-full border border-espresso/20 px-3 py-1 text-[11px]"
                        >
                          {pc.isActive ? 'Aktif (Matikan)' : 'Nonaktif (Aktifkan)'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'users' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-espresso/10 text-[11px] uppercase tracking-wider text-muted">
                      <tr>
                        <th className="pb-3 pr-4">Nama</th>
                        <th className="pb-3 pr-4">Email</th>
                        <th className="pb-3 pr-4">Role</th>
                        <th className="pb-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-espresso/10">
                      {data.users.map((u) => (
                        <tr key={u.uid}>
                          <td className="py-3 pr-4 font-medium">{u.fullName}</td>
                          <td className="py-3 pr-4 text-muted">{u.email}</td>
                          <td className="py-3 pr-4 uppercase">{u.role}</td>
                          <td className="py-3">
                            <button
                              type="button"
                              onClick={() =>
                                runAdminAction(
                                  'update_user_role',
                                  { uid: u.uid, role: u.role === 'admin' ? 'user' : 'admin' },
                                  `Role ${u.email} diubah.`
                                )
                              }
                              className="rounded-full border border-espresso/20 px-3 py-1 text-[11px] hover:bg-beige"
                            >
                              {u.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === 'content' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAdminAction(
                      'update_site_content',
                      { heroHeadlineId, heroSubheadlineId, announcementBanner },
                      'Konten landing page berhasil diperbarui.'
                    );
                  }}
                  className="max-w-2xl space-y-4"
                >
                  <h2 className="flex items-center gap-2 font-editorial text-2xl text-espresso">
                    <FileEdit className="h-5 w-5" /> Konten Landing Page
                  </h2>
                  <div>
                    <label className="block text-xs font-medium text-espresso">Hero Headline</label>
                    <input
                      type="text"
                      value={heroHeadlineId}
                      onChange={(e) => setHeroHeadlineId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-espresso">
                      Hero Subheadline
                    </label>
                    <textarea
                      rows={3}
                      value={heroSubheadlineId}
                      onChange={(e) => setHeroSubheadlineId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-espresso">
                      Banner Pengumuman (Opsional)
                    </label>
                    <input
                      type="text"
                      value={announcementBanner}
                      onChange={(e) => setAnnouncementBanner(e.target.value)}
                      placeholder="Contoh: Promo Akhir Tahun — Gunakan kode PERSONA20"
                      className="mt-1 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-espresso px-6 py-2.5 text-xs font-medium text-ivory"
                  >
                    Simpan Perubahan Konten
                  </button>
                </form>
              )}

              {tab === 'ai_logs' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-espresso/10 text-[11px] uppercase tracking-wider text-muted">
                      <tr>
                        <th className="pb-3 pr-4">Waktu</th>
                        <th className="pb-3 pr-4">Analysis ID</th>
                        <th className="pb-3 pr-4">Model</th>
                        <th className="pb-3 pr-4">Status</th>
                        <th className="pb-3 pr-4">Durasi</th>
                        <th className="pb-3">Pesan Error</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-espresso/10">
                      {data.aiLogs.map((l) => (
                        <tr key={l.logId}>
                          <td className="py-3 pr-4 text-muted">
                            {new Date(l.createdAt).toLocaleString('id-ID')}
                          </td>
                          <td className="py-3 pr-4 font-mono">{l.analysisId}</td>
                          <td className="py-3 pr-4 font-mono">{l.model}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-medium ${
                                l.status === 'success'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : l.status === 'failed'
                                    ? 'bg-red-50 text-red-800'
                                    : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {l.status}
                            </span>
                          </td>
                          <td className="py-3 pr-4">{l.durationMs} ms</td>
                          <td className="py-3 text-red-800">{l.errorMessage || '-'}</td>
                        </tr>
                      ))}
                      {data.aiLogs.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-muted">
                            Belum ada log pemrosesan AI.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
