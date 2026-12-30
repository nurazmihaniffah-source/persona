import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="editorial-kicker">KETENTUAN LAYANAN</p>
        <h1 className="mt-3 font-editorial text-4xl font-medium text-espresso sm:text-5xl">
          Syarat &amp; Ketentuan PERSONA
        </h1>
        <p className="mt-3 text-xs text-muted">Terakhir diperbarui: Desember 2026 · Versi 1.0</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-charcoal/85">
          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              1. Sifat Layanan Panduan Gaya Personal Berhijab
            </h2>
            <p className="mt-2">
              PERSONA menyediakan analisis personal color, warna &amp; gaya hijab berdasarkan estimasi bentuk wajah, rekomendasi makeup, serta inspirasi busana modest berbasis kecerdasan buatan (AI) tanpa analisis foto tubuh maupun rambut. Hasil yang ditampilkan merupakan panduan gaya personal yang bersifat inspiratif—bukan diagnosis medis dan bukan aturan mutlak.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              2. Pengaruh Kualitas Foto &amp; Pencahayaan
            </h2>
            <p className="mt-2">
              Pencahayaan ruangan, white-balance kamera, filter kecantikan, serta riasan wajah dapat memengaruhi hasil pembacaan warna visual. Kami selalu menampilkan tingkat keyakinan analisis serta memberikan pemberitahuan jika foto perlu diunggah ulang agar hasil lebih optimal.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              3. Pembukaan Laporan &amp; Pembayaran
            </h2>
            <p className="mt-2">
              Laporan lengkap hanya akan terbuka secara otomatis setelah sistem backend kami menerima dan memverifikasi status pembayaran sukses dari gateway pembayaran resmi (Midtrans / Xendit). Karena sifat produk digital yang langsung dihasilkan secara personal, pembayaran yang telah terverifikasi dan membuka laporan umumnya bersifat final kecuali terjadi kegagalan teknis dari sisi sistem.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl text-espresso">
              4. Hak Kekayaan Intelektual &amp; Kepemilikan Foto
            </h2>
            <p className="mt-2">
              Anda tetap memegang penuh hak kepemilikan atas foto-foto yang Anda unggah. Laporan PDF dan online yang dihasilkan ditujukan untuk penggunaan pribadi Anda.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
