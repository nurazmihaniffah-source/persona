import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="editorial-kicker">PRIVASI &amp; PERLINDUNGAN DATA</p>
        <h1 className="mt-3 font-editorial text-4xl font-medium text-espresso sm:text-5xl">
          Kebijakan Privasi PERSONA
        </h1>
        <p className="mt-3 text-xs text-muted">Terakhir diperbarui: Desember 2026 · Versi 1.0</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-charcoal/85">
          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              1. Foto Wajah Sebagai Data Pribadi Sensitif
            </h2>
            <p className="mt-2">
              PERSONA dirancang khusus untuk wanita berhijab dan hanya meminta foto wajah dalam keadaan berhijab (serta foto opsional profil samping atau pergelangan tangan). Kami tidak mengumpulkan foto bentuk badan maupun foto rambut. Foto hanya diunggah setelah Anda memberikan persetujuan eksplisit dan disimpan pada bucket Firebase Storage privat yang dibatasi oleh aturan keamanan ketat (Firebase Storage Security Rules).
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              2. Tujuan Pemrosesan AI &amp; Larangan Pelatihan Tanpa Izin
            </h2>
            <p className="mt-2">
              Foto wajah dan jawaban kuesioner Anda diproses melalui backend aman menggunakan Google Gemini Vision API semata-mata untuk menghasilkan analisis warna personal, warna &amp; gaya hijab sesuai bentuk wajah, makeup, dan panduan busana modest Anda. <strong>Kami tidak pernah menggunakan foto Anda untuk melatih model AI atau tujuan pemasaran</strong> tanpa persetujuan terpisah yang Anda aktifkan secara sukarela.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              3. Kontrol Penuh &amp; Hak Penghapusan Data
            </h2>
            <p className="mt-2">
              Melalui halaman{' '}
              <Link href="/dashboard" className="underline text-espresso">
                Dasbor Saya
              </Link>
              , Anda dapat kapan saja:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Menghapus foto-foto yang pernah diunggah secara permanen dari Firebase Storage.</li>
              <li>Menghapus riwayat analisis dan seluruh data profil akun Anda dari sistem kami.</li>
              <li>Mengakses laporan pribadi Anda secara privat tanpa tautan publik terbuka.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              4. Pembayaran &amp; Keamanan Transaksi
            </h2>
            <p className="mt-2">
              Seluruh transaksi pembayaran diproses oleh mitra gateway resmi di Indonesia (Midtrans / Xendit). PERSONA tidak menyimpan nomor kartu kredit atau PIN e-wallet Anda. Kami hanya menyimpan referensi transaksi dan status pembayaran yang telah diverifikasi melalui tanda tangan webhook sisi server.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
