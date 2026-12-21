'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, User, Mail, Lock, AlertCircle } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { registerWithEmail, loginWithGoogle } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agreedTerms) {
      setError('Mohon setujui Kebijakan Privasi dan Syarat & Ketentuan terlebih dahulu.');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter untuk menjaga keamanan foto pribadi Anda.');
      return;
    }

    setSubmitting(true);
    try {
      await registerWithEmail(fullName.trim(), email.trim(), password);
      router.push('/analyze');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat akun. Silakan coba kembali.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      router.push('/analyze');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar dengan Google.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col justify-center px-5 py-16 sm:px-8 sm:py-24">
        <div className="text-center">
          <p className="editorial-kicker">MULAI PERJALANAN GAYA ANDA</p>
          <h1 className="mt-3 font-editorial text-4xl font-medium text-espresso">
            Buat Akun PERSONA
          </h1>
          <p className="mt-2 text-sm text-muted">
            Simpan riwayat analisis, foto privat, dan akses laporan editorial Anda kapan saja.
          </p>
        </div>

        <div className="surface-paper mt-8 rounded-[2rem] p-7 sm:p-9">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/80 p-3.5 text-xs text-red-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="button"
            id="register-google-btn"
            disabled={submitting}
            onClick={handleGoogle}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-espresso/20 bg-ivory px-5 py-3 text-sm font-medium text-espresso transition-colors hover:bg-beige disabled:opacity-50"
          >
            Daftar dengan Google
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-muted">
            <div className="h-px flex-1 bg-espresso/12" />
            <span>atau buat akun email</span>
            <div className="h-px flex-1 bg-espresso/12" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="register-name" className="block text-xs font-medium text-espresso">
                Nama Lengkap
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="register-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Alya Kirana"
                  className="w-full rounded-xl border border-espresso/15 bg-ivory py-3 pl-10 pr-4 text-sm text-charcoal focus:border-espresso focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className="block text-xs font-medium text-espresso">
                Alamat Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-espresso/15 bg-ivory py-3 pl-10 pr-4 text-sm text-charcoal focus:border-espresso focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-medium text-espresso"
              >
                Kata Sandi (min. 8 karakter)
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="register-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full rounded-xl border border-espresso/15 bg-ivory py-3 pl-10 pr-4 text-sm text-charcoal focus:border-espresso focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-muted">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-0.5 rounded border-espresso/30 text-espresso focus:ring-espresso"
              />
              <span>
                Saya menyetujui{' '}
                <Link href="/privacy" className="text-espresso underline">
                  Kebijakan Privasi
                </Link>{' '}
                dan{' '}
                <Link href="/terms" className="text-espresso underline">
                  Syarat &amp; Ketentuan
                </Link>{' '}
                PERSONA.
              </span>
            </label>

            <button
              type="submit"
              id="register-submit-btn"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep disabled:opacity-50"
            >
              {submitting ? 'Membuat Akun...' : 'Daftar & Mulai Analisis'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            Sudah memiliki akun?{' '}
            <Link href="/auth/login" className="font-medium text-espresso underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
