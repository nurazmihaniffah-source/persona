import type { RegistrationPaymentConfig } from '@/types/persona';

export const DEFAULT_REGISTRATION_CONFIG: RegistrationPaymentConfig = {
  pageTitle: 'Daftar Member PERSONA Atelier',
  pageSubtitle:
    'Aktifkan keanggotaan Anda untuk membuka analisis gaya hijab, bentuk wajah, makeup, 10+ kombinasi outfit modest, dan unduhan PDF editorial lengkap.',
  membershipName: 'Keanggotaan Lengkap PERSONA (Akses Analisis Penuh + PDF)',
  membershipPrice: 149000,
  originalPrice: 249000,
  benefits: [
    'Analisis Ulang Lengkap Berbasis Gemini Vision AI (12 Bagian)',
    'Palet 12 Warna Personal & Rekomendasi Warna Hijab + Kode HEX',
    'Panduan Gaya Lipatan Hijab, Bahan, Ciput, Kacamata & Bros sesuai Bentuk Wajah',
    'Panduan Busana Modest (Tunik, Palazzo, Rok, Gamis & Outer) Tanpa Foto Badan',
    'Rekomendasi Makeup Harian & Acara Formal + Swatch HEX',
    '10+ Kombinasi Outfit Hijab & Unduhan Laporan PDF Editorial Permanen',
  ],
  enableQris: true,
  qrisMerchantName: 'PERSONA COLOR & STYLE ATELIER',
  qrisImageUrl: '',
  qrisInstructions:
    'Scan kode QRIS di atas melalui m-Banking (BCA, Mandiri, BNI, BRI, BSI) atau e-Wallet (GoPay, OVO, DANA, ShopeePay), masukkan nominal sesuai tagihan, lalu unggah tangkapan layar bukti bayar di formulir ini.',
  enableBankTransfer: true,
  bankAccounts: [
    {
      id: 'bank-bca',
      bankName: 'Bank BCA',
      accountNumber: '1234 5678 90',
      accountHolder: 'PERSONA ATELIER INDONESIA',
    },
    {
      id: 'bank-bsi',
      bankName: 'Bank Syariah Indonesia (BSI)',
      accountNumber: '7123 4567 89',
      accountHolder: 'PERSONA ATELIER INDONESIA',
    },
  ],
  bankTransferInstructions:
    'Transfer sesuai nominal ke salah satu rekening di atas, kemudian unggah bukti transfer agar admin segera memverifikasi dan mengirimkan Username & Password sementara ke email Anda.',
  confirmationNote:
    'Konfirmasi pembayaran otomatis dikirim ke email Anda. Setelah admin memverifikasi (maks. 1x24 jam kerja), Anda akan menerima email balasan berisi Username & Password sementara untuk login dan melakukan analisis lengkap.',
  adminWhatsapp: '6281234567890',
  updatedAt: '2026-12-30T00:00:00.000Z',
};
