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
  UserCheck,
  Settings,
  Plus,
  Trash2,
  Copy,
  Check,
  XCircle,
  KeyRound,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { formatIDR } from '@/lib/data/packages';
import { DEFAULT_REGISTRATION_CONFIG } from '@/lib/data/registration-config';
import { parseJsonResponse, buildResponseError } from '@/lib/utils/safe-json';
import type {
  AILogEntry,
  BankAccountInfo,
  MembershipOrder,
  PaymentDocument,
  PricingPackage,
  PromoCode,
  RegistrationPaymentConfig,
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
    pendingMemberships?: number;
    failedAiRuns: number;
  };
  users: UserProfile[];
  analyses: AdminAnalysisRow[];
  payments: PaymentDocument[];
  membershipOrders?: MembershipOrder[];
  registrationConfig?: RegistrationPaymentConfig;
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
  | 'memberships'
  | 'reg_payment_settings'
  | 'transactions'
  | 'analyses'
  | 'packages'
  | 'promos'
  | 'users'
  | 'content'
  | 'ai_logs';

interface IssuedCredentialNotice {
  orderId: string;
  username: string;
  email: string;
  temporaryPassword: string;
  emailSent: boolean;
}

export default function AdminDashboardPage() {
  const { profile, loading: authLoading, isDemoMode, getIdToken, enableDevDemoSession } = useAuth();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<AdminTab>('memberships');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [issuedCred, setIssuedCred] = useState<IssuedCredentialNotice | null>(null);
  const [copiedCred, setCopiedCred] = useState(false);
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);

  // Admin Registration & Payment Settings Editor state
  const [regConfig, setRegConfig] = useState<RegistrationPaymentConfig>(DEFAULT_REGISTRATION_CONFIG);
  const [benefitsText, setBenefitsText] = useState(DEFAULT_REGISTRATION_CONFIG.benefits.join('\n'));
  const [savingRegConfig, setSavingRegConfig] = useState(false);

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
      const { data: json, rawText } = await parseJsonResponse<
        AdminOverviewData & { error?: string }
      >(res);
      if (!res.ok || !json) {
        throw new Error(buildResponseError(res, json, rawText, 'Gagal memuat data admin.'));
      }
      setData(json as AdminOverviewData);

      if (json.registrationConfig) {
        const rc = json.registrationConfig as RegistrationPaymentConfig;
        setRegConfig(rc);
        setBenefitsText((rc.benefits || []).join('\n'));
      }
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
  }, [getIdToken, isDemoMode]);

  useEffect(() => {
    if (!authLoading) {
      fetchOverview();
    }
  }, [authLoading, fetchOverview]);

  const runAdminAction = async (
    action: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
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
      const { data: json, rawText } = await parseJsonResponse<{ error?: string }>(res);
      if (!res.ok) {
        throw new Error(buildResponseError(res, json, rawText, 'Aksi gagal.'));
      }
      setNotice(successMsg);
      await fetchOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    }
  };

  const handleSaveRegistrationConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRegConfig(true);
    setNotice(null);
    try {
      const token = await getIdToken();
      const payload: RegistrationPaymentConfig = {
        ...regConfig,
        membershipPrice: Number(regConfig.membershipPrice) || 149000,
        originalPrice: regConfig.originalPrice ? Number(regConfig.originalPrice) : undefined,
        benefits: benefitsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        updatedAt: new Date().toISOString(),
      };
      const res = await fetch('/api/admin/memberships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action: 'update_registration_config',
          payload,
        }),
      });
      const { data: json, rawText } = await parseJsonResponse<{ error?: string }>(res);
      if (!res.ok) {
        throw new Error(
          buildResponseError(res, json, rawText, 'Gagal menyimpan pengaturan pendaftaran.')
        );
      }
      setNotice('Pengaturan Pendaftaran Member & Pembayaran (QRIS / Transfer Bank) berhasil diperbarui!');
      await fetchOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSavingRegConfig(false);
    }
  };

  const handleApproveMembership = async (orderId: string) => {
    setNotice(null);
    setIssuedCred(null);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/memberships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action: 'approve_membership',
          payload: { orderId },
        }),
      });
      const { data: json, rawText } = await parseJsonResponse<{
        orderId: string;
        issuedUsername: string;
        issuedEmail: string;
        temporaryPassword: string;
        emailSent?: boolean;
        error?: string;
      }>(res);
      if (!res.ok || !json) {
        throw new Error(
          buildResponseError(res, json, rawText, 'Gagal memverifikasi pendaftaran.')
        );
      }

      setIssuedCred({
        orderId: json.orderId,
        username: json.issuedUsername,
        email: json.issuedEmail,
        temporaryPassword: json.temporaryPassword,
        emailSent: Boolean(json.emailSent),
      });
      setNotice(
        `Pembayaran ${orderId} terverifikasi! Username & Password sementara telah dibuat${json.emailSent ? ' dan dikirim ke email member' : ''}.`
      );
      await fetchOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Gagal memverifikasi order.');
    }
  };

  const handleRejectMembership = async (orderId: string) => {
    const reason = window.prompt('Alasan penolakan bukti pembayaran:', 'Nominal transfer belum sesuai');
    if (reason === null) return;
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/memberships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action: 'reject_membership',
          payload: { orderId, reason },
        }),
      });
      if (!res.ok) throw new Error('Gagal menolak order.');
      setNotice(`Pendaftaran ${orderId} ditandai ditolak.`);
      await fetchOverview();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  const handleQrisImageUpload = async (file: File | null) => {
    if (!file) return;
    try {
      const { compressImageFile } = await import('@/lib/utils/compress-image');
      const compressed = await compressImageFile(file, { maxDimension: 720, quality: 0.8 });
      setRegConfig((prev) => ({ ...prev, qrisImageUrl: compressed.dataUrl }));
    } catch {
      setNotice('Gagal memproses gambar QRIS.');
    }
  };

  const addBankAccount = () => {
    const next: BankAccountInfo = {
      id: `bank_${Date.now()}`,
      bankName: 'Bank Baru',
      accountNumber: '',
      accountHolder: 'PERSONA ATELIER INDONESIA',
    };
    setRegConfig((prev) => ({ ...prev, bankAccounts: [...prev.bankAccounts, next] }));
  };

  const updateBankAccount = (id: string, field: keyof BankAccountInfo, value: string) => {
    setRegConfig((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((b) => (b.id === id ? { ...b, [field]: value } : b)),
    }));
  };

  const removeBankAccount = (id: string) => {
    setRegConfig((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.filter((b) => b.id !== id),
    }));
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
              Atelier Operations, Pendaftaran &amp; Pembayaran
            </h1>
            <p className="mt-1 text-xs text-muted">
              Masuk sebagai: {profile?.email || 'Belum masuk'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/daftar-member"
              className="inline-flex items-center gap-1.5 rounded-full border border-espresso/20 bg-ivory px-4 py-2.5 text-xs font-medium text-espresso hover:bg-beige"
            >
              Lihat Halaman Pendaftaran
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={fetchOverview}
              className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-ivory-deep px-5 py-2.5 text-xs font-medium text-espresso hover:bg-beige"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Muat Ulang Data
            </button>
          </div>
        </div>

        {notice && (
          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-espresso/15 bg-beige/70 px-5 py-3 text-xs font-medium text-espresso">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Issued Credentials Box after Admin Approves a Member */}
        {issuedCred && (
          <div className="mt-5 rounded-3xl border-2 border-emerald-700/30 bg-emerald-50/80 p-6 text-xs text-emerald-950">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-emerald-900">
                  <KeyRound className="h-4 w-4" />
                  Akun Member Aktif — Username &amp; Password Sementara ({issuedCred.orderId})
                </p>
                <div className="mt-3 space-y-1 font-mono text-sm">
                  <p>
                    <strong>Username:</strong> {issuedCred.username}
                  </p>
                  <p>
                    <strong>Email:</strong> {issuedCred.email}
                  </p>
                  <p>
                    <strong>Password Sementara:</strong> {issuedCred.temporaryPassword}
                  </p>
                </div>
                <p className="mt-2 text-[11px] text-emerald-900/80">
                  {issuedCred.emailSent
                    ? 'Email balasan berisi detail akun sementara telah dikirim otomatis ke member.'
                    : 'Catat atau salin detail di atas untuk dikirim ke member (atau tes langsung di /auth/login pada Mode Localhost Dev).'}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const text = `Akun Member PERSONA Anda Aktif!\nUsername: ${issuedCred.username}\nEmail: ${issuedCred.email}\nPassword Sementara: ${issuedCred.temporaryPassword}\nLogin di: ${window.location.origin}/auth/login`;
                  await navigator.clipboard.writeText(text).catch(() => {});
                  setCopiedCred(true);
                  setTimeout(() => setCopiedCred(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900 px-4 py-2 text-xs font-medium text-white"
              >
                {copiedCred ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCred ? 'Tersalin!' : 'Salin Detail Akun'}
              </button>
            </div>
          </div>
        )}

        {error ? (
          <div className="surface-paper mt-8 rounded-3xl p-8 text-center">
            <AlertTriangle className="mx-auto h-9 w-9 text-amber-700" />
            <h2 className="mt-4 font-editorial text-2xl text-espresso">Akses Admin Diperlukan</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{error}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {process.env.NODE_ENV !== 'production' && (
                <button
                  type="button"
                  onClick={() => {
                    enableDevDemoSession('admin');
                    setTimeout(() => fetchOverview(), 100);
                  }}
                  className="rounded-full bg-espresso px-6 py-2.5 text-xs font-medium text-ivory"
                >
                  Masuk Admin (Mode Localhost Dev)
                </button>
              )}
              <Link
                href="/auth/login"
                className="rounded-full border border-espresso/25 px-6 py-2.5 text-xs font-medium text-espresso"
              >
                Masuk Akun Admin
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
                  <UserCheck className="h-3.5 w-3.5" /> Menunggu Verifikasi
                </p>
                <p className="mt-2 font-editorial text-3xl text-espresso">
                  {data.metrics.pendingMemberships ?? 0}
                </p>
              </div>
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
                {
                  key: 'memberships',
                  label: `Pendaftaran Member${(data.metrics.pendingMemberships ?? 0) > 0 ? ` (${data.metrics.pendingMemberships})` : ''}`,
                },
                { key: 'reg_payment_settings', label: 'Edit Pendaftaran & Pembayaran' },
                { key: 'transactions', label: 'Transaksi' },
                { key: 'analyses', label: 'Analisis & Laporan' },
                { key: 'packages', label: 'Paket Harga' },
                { key: 'promos', label: 'Kode Promo' },
                { key: 'users', label: 'Pengguna & Role' },
                { key: 'content', label: 'Konten Landing' },
                { key: 'ai_logs', label: 'Monitor AI Logs' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  id={`admin-tab-${t.key}`}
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
              {/* TAB 1: MEMBERSHIP APPROVAL QUEUE */}
              {tab === 'memberships' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="flex items-center gap-2 font-editorial text-2xl text-espresso">
                      <UserCheck className="h-5 w-5" />
                      Verifikasi Pembayaran Pendaftaran Member
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Cek bukti bayar QRIS / Transfer Bank dari pendaftar. Klik{' '}
                      <strong>Verifikasi &amp; Buat Akun</strong> untuk otomatis membuat{' '}
                      <strong>Username &amp; Password Sementara</strong> dan mengirimkannya via
                      email.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-espresso/10 text-[11px] uppercase tracking-wider text-muted">
                        <tr>
                          <th className="pb-3 pr-4">No. Order &amp; Tgl</th>
                          <th className="pb-3 pr-4">Pendaftar</th>
                          <th className="pb-3 pr-4">Metode &amp; Nominal</th>
                          <th className="pb-3 pr-4">Bukti Bayar</th>
                          <th className="pb-3 pr-4">Status</th>
                          <th className="pb-3">Aksi Admin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-espresso/10">
                        {(data.membershipOrders || []).map((ord) => (
                          <tr key={ord.orderId}>
                            <td className="py-4 pr-4">
                              <p className="font-mono font-semibold text-espresso">{ord.orderId}</p>
                              <p className="text-[11px] text-muted">
                                {new Date(ord.createdAt).toLocaleString('id-ID')}
                              </p>
                            </td>
                            <td className="py-4 pr-4">
                              <p className="font-medium text-charcoal">{ord.fullName}</p>
                              <p className="text-muted">{ord.email}</p>
                              {ord.whatsapp && <p className="text-[11px] text-muted">WA: {ord.whatsapp}</p>}
                              {ord.issuedUsername && (
                                <p className="mt-1 font-mono text-[11px] text-emerald-800">
                                  User: {ord.issuedUsername}
                                </p>
                              )}
                            </td>
                            <td className="py-4 pr-4">
                              <p className="font-medium uppercase text-espresso">
                                {ord.paymentMethod === 'qris' ? 'QRIS' : 'Transfer Bank'}
                              </p>
                              {ord.selectedBank && (
                                <p className="text-[11px] text-muted">{ord.selectedBank}</p>
                              )}
                              <p className="mt-0.5 font-semibold text-charcoal">
                                {formatIDR(ord.amount)}
                              </p>
                            </td>
                            <td className="py-4 pr-4">
                              {ord.proofImageDataUrl ? (
                                <button
                                  type="button"
                                  onClick={() => setPreviewProofUrl(ord.proofImageDataUrl || null)}
                                  className="rounded-lg border border-espresso/20 bg-ivory px-3 py-1.5 text-[11px] font-medium text-espresso hover:bg-beige"
                                >
                                  Lihat Bukti
                                </button>
                              ) : (
                                <span className="text-muted">-</span>
                              )}
                            </td>
                            <td className="py-4 pr-4">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${
                                  ord.status === 'approved'
                                    ? 'bg-emerald-50 text-emerald-800'
                                    : ord.status === 'rejected'
                                      ? 'bg-red-50 text-red-800'
                                      : 'bg-amber-50 text-amber-900'
                                }`}
                              >
                                {ord.status === 'approved'
                                  ? 'Terverifikasi (Aktif)'
                                  : ord.status === 'rejected'
                                    ? 'Ditolak'
                                    : 'Menunggu Verifikasi'}
                              </span>
                            </td>
                            <td className="py-4">
                              {ord.status === 'pending_verification' ? (
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleApproveMembership(ord.orderId)}
                                    className="inline-flex items-center gap-1 rounded-full bg-espresso px-3.5 py-1.5 text-[11px] font-medium text-ivory hover:bg-espresso-deep"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    Verifikasi &amp; Buat Akun
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRejectMembership(ord.orderId)}
                                    className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-[11px] text-red-800 hover:bg-red-50"
                                  >
                                    <XCircle className="h-3 w-3" />
                                    Tolak
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-muted">Selesai</span>
                              )}
                            </td>
                          </tr>
                        ))}
                        {(!data.membershipOrders || data.membershipOrders.length === 0) && (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-muted">
                              Belum ada pendaftaran member masuk. Coba kirim pendaftaran melalui{' '}
                              <Link href="/daftar-member" className="text-espresso underline">
                                /daftar-member
                              </Link>
                              .
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: ADMIN EDITOR FOR REGISTRATION & PAYMENT (QRIS / BANK TRANSFER) */}
              {tab === 'reg_payment_settings' && (
                <form onSubmit={handleSaveRegistrationConfig} className="space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 font-editorial text-2xl text-espresso">
                        <Settings className="h-5 w-5" />
                        Edit Halaman Pendaftaran Member &amp; Pembayaran
                      </h2>
                      <p className="mt-1 text-xs text-muted">
                        Semua perubahan di sini langsung tampil secara real-time di halaman{' '}
                        <Link href="/daftar-member" className="text-espresso underline">
                          /daftar-member
                        </Link>
                        .
                      </p>
                    </div>
                    <button
                      type="submit"
                      id="admin-save-reg-config-btn"
                      disabled={savingRegConfig}
                      className="rounded-full bg-espresso px-6 py-2.5 text-xs font-medium text-ivory hover:bg-espresso-deep disabled:opacity-50"
                    >
                      {savingRegConfig ? 'Menyimpan...' : 'Simpan Pengaturan'}
                    </button>
                  </div>

                  {/* Section 1: Registration Copy & Pricing */}
                  <div className="grid gap-4 rounded-2xl border border-espresso/10 bg-ivory p-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                        1. Informasi &amp; Biaya Pendaftaran Member
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-espresso">Judul Halaman</label>
                      <input
                        type="text"
                        value={regConfig.pageTitle}
                        onChange={(e) => setRegConfig({ ...regConfig, pageTitle: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-espresso">
                        Nama Paket Membership
                      </label>
                      <input
                        type="text"
                        value={regConfig.membershipName}
                        onChange={(e) =>
                          setRegConfig({ ...regConfig, membershipName: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-espresso">
                        Subjudul / Deskripsi Pendaftaran
                      </label>
                      <textarea
                        rows={2}
                        value={regConfig.pageSubtitle}
                        onChange={(e) =>
                          setRegConfig({ ...regConfig, pageSubtitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-espresso">
                        Biaya Pendaftaran (IDR)
                      </label>
                      <input
                        type="number"
                        min={10000}
                        value={regConfig.membershipPrice}
                        onChange={(e) =>
                          setRegConfig({
                            ...regConfig,
                            membershipPrice: Number(e.target.value || 0),
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-espresso">
                        Harga Coret / Asli (IDR, opsional)
                      </label>
                      <input
                        type="number"
                        value={regConfig.originalPrice || ''}
                        onChange={(e) =>
                          setRegConfig({
                            ...regConfig,
                            originalPrice: e.target.value ? Number(e.target.value) : undefined,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-espresso">
                        Daftar Benefit Member (1 baris = 1 poin)
                      </label>
                      <textarea
                        rows={4}
                        value={benefitsText}
                        onChange={(e) => setBenefitsText(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>
                  </div>

                  {/* Section 2: QRIS Settings */}
                  <div className="space-y-4 rounded-2xl border border-espresso/10 bg-ivory p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                        2. Pengaturan Pembayaran QRIS
                      </p>
                      <label className="flex items-center gap-2 text-xs font-medium text-espresso">
                        <input
                          type="checkbox"
                          checked={regConfig.enableQris}
                          onChange={(e) =>
                            setRegConfig({ ...regConfig, enableQris: e.target.checked })
                          }
                        />
                        Aktifkan QRIS
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-espresso">
                          Nama Merchant QRIS
                        </label>
                        <input
                          type="text"
                          value={regConfig.qrisMerchantName}
                          onChange={(e) =>
                            setRegConfig({ ...regConfig, qrisMerchantName: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-espresso">
                          URL Gambar QRIS atau Unggah Gambar QRIS
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            type="text"
                            value={regConfig.qrisImageUrl}
                            onChange={(e) =>
                              setRegConfig({ ...regConfig, qrisImageUrl: e.target.value })
                            }
                            placeholder="https://... atau klik Unggah"
                            className="w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3 py-2 text-xs"
                          />
                          <label className="shrink-0 cursor-pointer rounded-xl border border-espresso/20 bg-beige px-3 py-2 text-[11px] font-medium text-espresso">
                            Unggah
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => handleQrisImageUpload(e.target.files?.[0] || null)}
                            />
                          </label>
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-espresso">
                          Instruksi Pembayaran QRIS
                        </label>
                        <textarea
                          rows={2}
                          value={regConfig.qrisInstructions}
                          onChange={(e) =>
                            setRegConfig({ ...regConfig, qrisInstructions: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Bank Transfer Accounts */}
                  <div className="space-y-4 rounded-2xl border border-espresso/10 bg-ivory p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                        3. Pengaturan Transfer Bank (Rekening Tujuan)
                      </p>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 text-xs font-medium text-espresso">
                          <input
                            type="checkbox"
                            checked={regConfig.enableBankTransfer}
                            onChange={(e) =>
                              setRegConfig({ ...regConfig, enableBankTransfer: e.target.checked })
                            }
                          />
                          Aktifkan Transfer Bank
                        </label>
                        <button
                          type="button"
                          onClick={addBankAccount}
                          className="inline-flex items-center gap-1 rounded-full border border-espresso/20 bg-[#FCFBF8] px-3 py-1 text-[11px] font-medium text-espresso hover:bg-beige"
                        >
                          <Plus className="h-3 w-3" /> Tambah Rekening
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {regConfig.bankAccounts.map((bank) => (
                        <div
                          key={bank.id}
                          className="grid gap-2.5 rounded-xl border border-espresso/10 bg-[#FCFBF8] p-3.5 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            value={bank.bankName}
                            onChange={(e) => updateBankAccount(bank.id, 'bankName', e.target.value)}
                            placeholder="Nama Bank (mis. Bank BCA)"
                            className="rounded-lg border border-espresso/15 bg-ivory px-3 py-2 text-xs sm:col-span-3"
                          />
                          <input
                            type="text"
                            value={bank.accountNumber}
                            onChange={(e) =>
                              updateBankAccount(bank.id, 'accountNumber', e.target.value)
                            }
                            placeholder="Nomor Rekening"
                            className="rounded-lg border border-espresso/15 bg-ivory px-3 py-2 font-mono text-xs sm:col-span-4"
                          />
                          <input
                            type="text"
                            value={bank.accountHolder}
                            onChange={(e) =>
                              updateBankAccount(bank.id, 'accountHolder', e.target.value)
                            }
                            placeholder="Atas Nama"
                            className="rounded-lg border border-espresso/15 bg-ivory px-3 py-2 text-xs sm:col-span-4"
                          />
                          <button
                            type="button"
                            onClick={() => removeBankAccount(bank.id)}
                            className="inline-flex items-center justify-center rounded-lg border border-red-200 px-2 py-2 text-red-800 hover:bg-red-50 sm:col-span-1"
                            title="Hapus Rekening"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-espresso">
                        Instruksi Transfer Bank
                      </label>
                      <textarea
                        rows={2}
                        value={regConfig.bankTransferInstructions}
                        onChange={(e) =>
                          setRegConfig({ ...regConfig, bankTransferInstructions: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-espresso">
                        Pesan Konfirmasi Email &amp; Aktivasi
                      </label>
                      <textarea
                        rows={2}
                        value={regConfig.confirmationNote}
                        onChange={(e) =>
                          setRegConfig({ ...regConfig, confirmationNote: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-espresso/15 bg-[#FCFBF8] px-3.5 py-2 text-xs"
                      />
                    </div>
                  </div>
                </form>
              )}

              {tab === 'transactions' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-espresso/10 text-[11px] uppercase tracking-wider text-muted">
                      <tr>
                        <th className="pb-3 pr-4">Order ID</th>
                        <th className="pb-3 pr-4">Paket</th>
                        <th className="pb-3 pr-4">Metode</th>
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
                          <td className="py-3.5 pr-4 uppercase">{p.paymentMethod || p.paymentGateway}</td>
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
                          <td className="py-3.5 pr-4">{a.isUnlocked ? 'Terbuka' : 'Terkunci'}</td>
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
                      Sinkronkan Paket Bawaan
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
                        <th className="pb-3 pr-4">Nama &amp; Username</th>
                        <th className="pb-3 pr-4">Email</th>
                        <th className="pb-3 pr-4">Status Member</th>
                        <th className="pb-3 pr-4">Role</th>
                        <th className="pb-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-espresso/10">
                      {data.users.map((u) => (
                        <tr key={u.uid}>
                          <td className="py-3 pr-4">
                            <p className="font-medium">{u.fullName}</p>
                            {u.username && (
                              <p className="font-mono text-[11px] text-muted">@{u.username}</p>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-muted">{u.email}</td>
                          <td className="py-3 pr-4 capitalize">
                            {u.membershipStatus === 'active' ? 'Member Aktif' : 'Belum Member'}
                          </td>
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
                      placeholder="Contoh: Promo Member Baru — Cek Personal Color Gratis"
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

        {/* Modal preview for uploaded payment proof */}
        {previewProofUrl && (
          <div
            onClick={() => setPreviewProofUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg rounded-3xl bg-ivory p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                  Bukti Pembayaran Pendaftar
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewProofUrl(null)}
                  className="text-xs text-muted hover:text-espresso"
                >
                  Tutup
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewProofUrl}
                alt="Bukti pembayaran"
                className="max-h-[70vh] w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
