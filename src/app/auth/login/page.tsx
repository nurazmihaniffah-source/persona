'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, User, Lock, AlertCircle, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { isDevDemoModeEnabled } from '@/lib/firebase/client';

export default function LoginPage() {
  const router = useRouter();
  const { loginWithEmail, loginWithGoogle, isConfigured, enableDevDemoSession } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await loginWithEmail(identifier, password);
      if (loggedIn?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/analyze');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk. Periksa kembali username/email dan password sementara Anda.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await loginWithGoogle();
      if (loggedIn?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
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
          <p className="editorial-kicker">ATELIER MEMBER LOGIN</p>
          <h1 className="mt-3 font-editorial text-4xl font-medium text-espresso">
            Masuk Akun Member
          </h1>
          <p className="mt-2 text-sm text-muted">
            Gunakan <strong>Username atau Email</strong> dan <strong>Password Sementara</strong>{' '}
            yang dikirim ke email Anda setelah pembayaran diverifikasi untuk melakukan analisis
            lengkap.
          </p>
        </div>

        <div className="surface-paper mt-8 rounded-[2rem] p-7 sm:p-9">
          {!isConfigured && isDevDemoModeEnabled && (
            <div className="mb-6 rounded-2xl border border-nude-deep/40 bg-ivory-deep p-4 text-xs leading-relaxed text-espresso">
              <p className="font-semibold">Mode Localhost Dev Aktif</p>
              <p className="mt-1 text-muted">
                Anda bisa login pakai <strong>Username &amp; Password Sementara</strong> yang baru
                dibuat di Admin, atau klik tombol cepat di bawah:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    enableDevDemoSession('user');
                    router.push('/analyze');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-3.5 py-1.5 text-[11px] font-medium text-ivory"
                >
                  <Sparkles className="h-3 w-3" />
                  Dev: Masuk sebagai Member
                </button>
                <button
                  type="button"
                  onClick={() => {
                    enableDevDemoSession('admin');
                    router.push('/admin');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-espresso/25 px-3.5 py-1.5 text-[11px] font-medium text-espresso"
                >
                  Dev: Masuk sebagai Admin
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-identifier" className="block text-xs font-medium text-espresso">
                Username atau Email Member
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="username atau nama@email.com"
                  className="w-full rounded-xl border border-espresso/15 bg-ivory py-3 pl-10 pr-4 text-sm text-charcoal placeholder:text-muted/60 focus:border-espresso focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-medium text-espresso">
                  Password / Password Sementara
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
                  placeholder="Masukkan password dari email"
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
              {submitting ? 'Memproses...' : 'Masuk & Mulai Analisis Lengkap'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {isConfigured && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs text-muted">
                <div className="h-px flex-1 bg-espresso/12" />
                <span>atau</span>
                <div className="h-px flex-1 bg-espresso/12" />
              </div>
              <button
                type="button"
                id="login-google-btn"
                disabled={submitting}
                onClick={handleGoogle}
                className="flex w-full items-center justify-center gap-3 rounded-full border border-espresso/20 bg-ivory px-5 py-3 text-sm font-medium text-espresso transition-colors hover:bg-beige disabled:opacity-50"
              >
                Masuk dengan Google
              </button>
            </>
          )}

          <div className="mt-6 space-y-2 border-t border-espresso/10 pt-5 text-center text-xs text-muted">
            <p>
              Belum menjadi Member PERSONA?{' '}
              <Link href="/daftar-member" className="font-medium text-espresso underline">
                Daftar Member (QRIS / Transfer)
              </Link>
            </p>
            <p>
              Ingin coba cek Personal Color gratis dulu?{' '}
              <Link href="/cek-warna" className="font-medium text-espresso underline">
                Cek 1 Foto Gratis
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
