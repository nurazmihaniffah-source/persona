'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus,
  Lock,
  Unlock,
  FileText,
  Trash2,
  CreditCard,
  ShieldAlert,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { getFirebaseClient } from '@/lib/firebase/client';
import { formatIDR } from '@/lib/data/packages';
import type { AnalysisDocument, PaymentDocument } from '@/types/persona';

export default function UserDashboardPage() {
  const { user, profile, loading, isDemoMode, getIdToken, logout, changeMemberPassword } = useAuth();
  const [analyses, setAnalyses] = useState<AnalysisDocument[]>([]);
  const [payments, setPayments] = useState<PaymentDocument[]>([]);
  const [fetching, setFetching] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const fetchUserRecords = useCallback(async () => {
    if (!profile) {
      setFetching(false);
      return;
    }

    const { db } = getFirebaseClient();
    if (!db || isDemoMode) {
      if (isDemoMode) {
        try {
          const res = await fetch('/api/dashboard/local');
          if (res.ok) {
            const json = await res.json();
            setAnalyses(json.analyses || []);
            setPayments(json.payments || []);
          }
        } catch {
          // ignore
        }
      }
      setFetching(false);
      return;
    }

    try {
      const analysesQ = query(
        collection(db, 'analyses'),
        where('userId', '==', profile.uid),
        orderBy('createdAt', 'desc')
      );
      const paymentsQ = query(
        collection(db, 'payments'),
        where('userId', '==', profile.uid),
        orderBy('createdAt', 'desc')
      );

      const [analysesSnap, paymentsSnap] = await Promise.all([
        getDocs(analysesQ),
        getDocs(paymentsQ),
      ]);

      setAnalyses(analysesSnap.docs.map((d) => d.data() as AnalysisDocument));
      setPayments(paymentsSnap.docs.map((d) => d.data() as PaymentDocument));
    } catch (err) {
      console.error('Error loading dashboard records:', err);
    } finally {
      setFetching(false);
    }
  }, [profile, isDemoMode]);

  useEffect(() => {
    if (!loading) {
      fetchUserRecords();
    }
  }, [loading, fetchUserRecords]);

  const handleDeleteAllPhotos = async () => {
    if (
      !window.confirm(
        'Hapus seluruh foto wajah Anda dari Firebase Storage secara permanen? Laporan yang sudah terbuka tetap dapat diakses.'
      )
    ) {
      return;
    }
    setDeleting(true);
    setActionMessage(null);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/user/privacy', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ scope: 'photos_only' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus foto.');
      setActionMessage('Seluruh foto pribadi Anda telah dihapus permanen dari penyimpanan.');
      await fetchUserRecords();
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Gagal menghapus foto.');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        'PERINGATAN: Ini akan menghapus seluruh akun, foto, analisis, dan data pribadi Anda secara permanen. Lanjutkan?'
      )
    ) {
      return;
    }
    setDeleting(true);
    setActionMessage(null);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/user/privacy', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ scope: 'full_account' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus akun.');
      await logout();
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Gagal menghapus akun.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory">
        <Navbar />
        <div className="mx-auto max-w-5xl px-5 py-24 text-center text-sm text-muted">
          Memuat ruang atelier Anda...
        </div>
      </div>
    );
  }

  if (!profile && !user) {
    return (
      <div className="min-h-screen bg-ivory text-charcoal">
        <Navbar />
        <main className="mx-auto max-w-xl px-5 py-24 text-center">
          <p className="editorial-kicker">AKSES ANGGOTA</p>
          <h1 className="mt-3 font-editorial text-4xl text-espresso">
            Masuk untuk Melihat Dasbor Anda
          </h1>
          <p className="mt-3 text-sm text-muted">
            Riwayat analisis, foto privat, dan laporan PDF Anda terlindungi oleh akun PERSONA.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              href="/auth/login"
              className="rounded-full bg-espresso px-6 py-3 text-sm font-medium text-ivory"
            >
              Masuk
            </Link>
            <Link
              href="/auth/register"
              className="rounded-full border border-espresso/25 px-6 py-3 text-sm font-medium text-espresso"
            >
              Daftar Akun
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const unlockedCount = analyses.filter((a) => a.isUnlocked).length;

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Editorial Greeting Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-espresso/12 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-kicker">RUANG ATELIER PRIBADI</p>
            <h1 className="mt-2 font-editorial text-4xl font-medium text-espresso sm:text-5xl">
              Halo, {profile?.fullName || 'Anggota PERSONA'}
            </h1>
            <p className="mt-2 text-sm text-muted">{profile?.email}</p>
          </div>
          <Link
            href="/analyze"
            id="dashboard-new-analysis-btn"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep"
          >
            <Plus className="h-4 w-4" />
            Analisis Gaya Baru
          </Link>
        </div>

        {actionMessage && (
          <div className="mt-6 rounded-2xl border border-espresso/15 bg-beige/70 px-5 py-3.5 text-xs text-espresso">
            {actionMessage}
          </div>
        )}

        {profile?.mustChangePassword && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSavingPass(true);
              setActionMessage(null);
              try {
                await changeMemberPassword(newPass);
                setNewPass('');
                setActionMessage('Password permanen Anda berhasil disimpan!');
              } catch (err) {
                setActionMessage(err instanceof Error ? err.message : 'Gagal mengganti password.');
              } finally {
                setSavingPass(false);
              }
            }}
            className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-nude-deep/40 bg-[#FCFBF8] p-5 sm:flex-row sm:items-center"
          >
            <div className="text-xs">
              <p className="font-semibold text-espresso">
                Anda Login Menggunakan Password Sementara
              </p>
              <p className="mt-0.5 text-muted">
                Demi keamanan akun, ganti password sementara Anda dengan password pribadi sekarang.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                required
                minLength={6}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Password baru (min. 6 karakter)"
                className="rounded-xl border border-espresso/20 bg-ivory px-3.5 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={savingPass}
                className="rounded-full bg-espresso px-4 py-2 text-xs font-medium text-ivory disabled:opacity-50"
              >
                {savingPass ? 'Menyimpan...' : 'Simpan Password'}
              </button>
            </div>
          </form>
        )}

        {/* Quick Editorial Metrics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="surface-paper rounded-2xl p-6">
            <p className="text-[11px] tracking-[0.2em] text-muted uppercase">Total Analisis</p>
            <p className="mt-2 font-editorial text-4xl text-espresso">{analyses.length}</p>
          </div>
          <div className="surface-paper rounded-2xl p-6">
            <p className="text-[11px] tracking-[0.2em] text-muted uppercase">Laporan Terbuka</p>
            <p className="mt-2 font-editorial text-4xl text-espresso">{unlockedCount}</p>
          </div>
          <div className="surface-paper rounded-2xl p-6">
            <p className="text-[11px] tracking-[0.2em] text-muted uppercase">Transaksi</p>
            <p className="mt-2 font-editorial text-4xl text-espresso">{payments.length}</p>
          </div>
        </div>

        {/* Analyses & Reports Section */}
        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-3xl text-espresso">Riwayat Analisis &amp; Laporan</h2>
          </div>

          {fetching ? (
            <div className="surface-paper mt-5 rounded-3xl p-10 text-center text-sm text-muted">
              Memuat riwayat analisis...
            </div>
          ) : analyses.length === 0 ? (
            <div className="surface-paper mt-5 rounded-3xl p-10 text-center">
              <FileText className="mx-auto h-9 w-9 text-nude-deep" />
              <h3 className="mt-4 font-editorial text-2xl text-espresso">
                Belum Ada Analisis Gaya
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Unggah foto dengan pencahayaan alami dan lengkapi kuesioner singkat untuk
                menemukan palet warna dan identitas gaya personal Anda.
              </p>
              <Link
                href="/analyze"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-ivory"
              >
                Mulai Analisis Pertama
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {analyses.map((item) => {
                const statusLabel: Record<string, string> = {
                  draft: 'Draf',
                  uploading: 'Mengunggah Foto',
                  queued: 'Dalam Antrean AI',
                  processing: 'Sedang Dianalisis AI',
                  completed: item.isUnlocked ? 'Laporan Terbuka' : 'Pratinjau Terkunci',
                  needs_better_photo: 'Perlu Foto Lebih Jelas',
                  failed: 'Gagal Diproses',
                };

                return (
                  <div
                    key={item.analysisId}
                    className="surface-paper flex flex-col justify-between rounded-3xl p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory-deep px-3 py-1 text-[11px] font-medium text-espresso">
                          {item.isUnlocked ? (
                            <Unlock className="h-3 w-3" />
                          ) : item.analysisStatus === 'needs_better_photo' ? (
                            <AlertTriangle className="h-3 w-3 text-amber-700" />
                          ) : (
                            <Lock className="h-3 w-3" />
                          )}
                          {statusLabel[item.analysisStatus] || item.analysisStatus}
                        </span>
                        <span className="text-xs text-muted">
                          {new Date(item.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <h3 className="mt-4 font-editorial text-2xl text-espresso">
                        {item.isUnlocked && item.aiAnalysis
                          ? `${item.aiAnalysis.personalColor.subcategory} · ${item.aiAnalysis.personalStyleProfile.archetypeTitle}`
                          : `Analisis Personal #${item.analysisId.slice(0, 8)}`}
                      </h3>

                      {item.previewTeaser?.palettePreviewHexes && (
                        <div className="mt-3 flex gap-1.5">
                          {item.previewTeaser.palettePreviewHexes.slice(0, 6).map((hex) => (
                            <span
                              key={hex}
                              className="h-5 w-8 rounded-md border border-black/10"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-espresso/10 pt-4">
                      {item.isUnlocked ? (
                        <Link
                          href={`/report/${item.analysisId}`}
                          className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-medium text-ivory"
                        >
                          Buka Laporan Lengkap
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : item.analysisStatus === 'completed' ? (
                        <Link
                          href={`/checkout/${item.analysisId}`}
                          className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-medium text-ivory"
                        >
                          Lihat Pratinjau &amp; Buka Laporan
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <Link
                          href={`/analyze?resume=${item.analysisId}`}
                          className="inline-flex items-center gap-2 rounded-full border border-espresso/25 px-5 py-2.5 text-xs font-medium text-espresso"
                        >
                          Lanjutkan Proses
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Payment History */}
        <section className="mt-14">
          <h2 className="font-editorial text-3xl text-espresso">Riwayat Pembayaran</h2>
          <div className="surface-paper mt-5 overflow-hidden rounded-3xl">
            {payments.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted">
                <CreditCard className="mx-auto mb-2 h-7 w-7 text-nude-deep" />
                Belum ada riwayat transaksi.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-espresso/10 bg-ivory text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-6 py-4">Referensi</th>
                      <th className="px-6 py-4">Paket</th>
                      <th className="px-6 py-4">Nominal</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-espresso/10">
                    {payments.map((p) => (
                      <tr key={p.paymentId}>
                        <td className="px-6 py-4 font-mono text-xs text-espresso">{p.orderId}</td>
                        <td className="px-6 py-4">{p.packageName}</td>
                        <td className="px-6 py-4 font-medium">{formatIDR(p.amount)}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                              p.paymentStatus === 'paid'
                                ? 'bg-emerald-50 text-emerald-800'
                                : p.paymentStatus === 'pending'
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'bg-red-50 text-red-800'
                            }`}
                          >
                            {p.paymentStatus === 'paid' ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            {p.paymentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-muted">
                          {new Date(p.createdAt).toLocaleDateString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Privacy & Sensitive Data Management */}
        <section className="mt-14 rounded-3xl border border-espresso/15 bg-ivory-deep p-7 sm:p-9">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-espresso" />
            <div>
              <h2 className="font-editorial text-2xl text-espresso">
                Privasi Foto &amp; Kendali Data Pribadi
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Foto wajah Anda diperlakukan sebagai data pribadi sensitif. Anda dapat menghapus
                seluruh foto dari Firebase Storage kapan saja, atau menghapus akun Anda secara
                permanen.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  id="dashboard-delete-photos-btn"
                  disabled={deleting}
                  onClick={handleDeleteAllPhotos}
                  className="inline-flex items-center gap-2 rounded-full border border-espresso/30 bg-ivory px-5 py-2.5 text-xs font-medium text-espresso transition-colors hover:bg-beige disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Semua Foto Saya
                </button>
                <button
                  type="button"
                  id="dashboard-delete-account-btn"
                  disabled={deleting}
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-red-50 px-5 py-2.5 text-xs font-medium text-red-900 transition-colors hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Akun &amp; Seluruh Data
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
