'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Mail, Lock, AlertCircle, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { isDevDemoModeEnabled } from '@/lib/firebase/client';

export default function LoginPage() {
  const router = useRouter();
  const { loginWithEmail, loginWithGoogle, isConfigured, enableDevDemoSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk. Periksa kembali email dan kata sandi Anda.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk dengan Google.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col justify-center px-5 py-16 sm:px-8 sm:py-24">
        <div className="text-center">
          <p className="editorial-kicker">ATELIER MEMBER ACCESS</p>
          <h1 className="mt-3 font-editorial text-4xl font-medium text-espresso">
            Selamat Datang Kembali
          </h1>
          <p className="mt-2 text-sm text-muted">
            Masuk untuk mengakses riwayat analisis, palet warna, dan laporan PDF Anda.
          </p>
        </div>

        <div className="surface-paper mt-8 rounded-[2rem] p-7 sm:p-9">
          {!isConfigured && (
            <div className="mb-6 rounded-2xl border border-nude-deep/40 bg-ivory-deep p-4 text-xs leading-relaxed text-espresso">
              <p className="font-semibold">Konfigurasi Firebase Belum Terdeteksi</p>
              <p className="mt-1 text-muted">
                Lengkapi variabel <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code> pada{' '}
                <code className="font-mono">.env.local</code> untuk mengaktifkan Firebase Auth.
              </p>
              {isDevDemoModeEnabled && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      enableDevDemoSession('user');
                      router.push('/dashboard');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-3.5 py-1.5 text-[11px] font-medium text-ivory"
                  >
                    <Sparkles className="h-3 w-3" />
                    Dev Mode: Masuk sebagai Member
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      enableDevDemoSession('admin');
                      router.push('/admin');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-espresso/25 px-3.5 py-1.5 text-[11px] font-medium text-espresso"
                  >
                    Dev Mode: Masuk sebagai Admin
                  </button>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="button"
            id="login-google-btn"
            disabled={submitting}
            onClick={handleGoogle}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-espresso/20 bg-ivory px-5 py-3 text-sm font-medium text-espresso transition-colors hover:bg-beige disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Masuk dengan Google
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-muted">
            <div className="h-px flex-1 bg-espresso/12" />
            <span>atau email</span>
            <div className="h-px flex-1 bg-espresso/12" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-espresso">
                Alamat Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-espresso/15 bg-ivory py-3 pl-10 pr-4 text-sm text-charcoal placeholder:text-muted/60 focus:border-espresso focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-medium text-espresso">
                  Kata Sandi
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-muted underline-offset-4 hover:text-espresso hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-espresso/15 bg-ivory py-3 pl-10 pr-4 text-sm text-charcoal placeholder:text-muted/60 focus:border-espresso focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : 'Masuk ke Akun'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            Belum memiliki akun PERSONA?{' '}
            <Link href="/auth/register" className="font-medium text-espresso underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
