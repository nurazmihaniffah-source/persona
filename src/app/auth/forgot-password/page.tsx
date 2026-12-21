'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Tidak dapat mengirim tautan reset. Periksa alamat email Anda.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col justify-center px-5 py-16 sm:px-8 sm:py-24">
        <div className="text-center">
          <p className="editorial-kicker">PEMULIHAN AKUN</p>
          <h1 className="mt-3 font-editorial text-4xl font-medium text-espresso">
            Reset Kata Sandi
          </h1>
          <p className="mt-2 text-sm text-muted">
            Masukkan email terdaftar Anda untuk menerima tautan pengaturan ulang kata sandi.
          </p>
        </div>

        <div className="surface-paper mt-8 rounded-[2rem] p-7 sm:p-9">
          {sent ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-espresso" />
              <h2 className="mt-4 font-editorial text-2xl text-espresso">Tautan Terkirim</h2>
              <p className="mt-2 text-sm text-muted">
                Periksa kotak masuk atau folder spam email <strong>{email}</strong> untuk
                melanjutkan pengaturan kata sandi baru.
              </p>
              <Link
                href="/auth/login"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-xs font-medium text-ivory"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Halaman Masuk
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <div>
                <label htmlFor="reset-email" className="block text-xs font-medium text-espresso">
                  Alamat Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-espresso/15 bg-ivory py-3 pl-10 pr-4 text-sm text-charcoal focus:border-espresso focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep disabled:opacity-50"
              >
                {submitting ? 'Mengirim...' : 'Kirim Tautan Reset'}
              </button>

              <p className="pt-2 text-center text-xs text-muted">
                <Link href="/auth/login" className="text-espresso underline">
                  Kembali ke halaman masuk
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
