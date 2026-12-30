'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function RegisterRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/daftar-member');
  }, [router]);

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <p className="editorial-kicker">PENDAFTARAN MEMBER PERSONA</p>
        <h1 className="mt-3 font-editorial text-4xl text-espresso">
          Mengarahkan ke Pendaftaran Member...
        </h1>
        <p className="mt-3 text-sm text-muted">
          Pendaftaran akun Member dilakukan melalui pembayaran QRIS atau Transfer Bank, lalu
          Username &amp; Password sementara akan dikirim ke email Anda.
        </p>
        <Link
          href="/daftar-member"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-sm font-medium text-ivory"
        >
          Lanjut ke Pendaftaran Member
          <ArrowRight className="h-4 w-4" />
        </Link>
      </main>
      <Footer />
    </div>
  );
}
