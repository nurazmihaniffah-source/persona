# PERSONA — AI Personal Color & Style Analysis Platform

**Discover Your Colors. Define Your Style.** (*Temukan Warnamu. Definisikan Gayamu.*)

PERSONA adalah platform analisis warna personal, proporsi tubuh, bentuk wajah, makeup, dan panduan fashion berbasis **Google Gemini Vision AI** dengan arsitektur **Next.js (TypeScript) + Tailwind CSS + Firebase (Auth, Firestore, Storage, Cloud Functions, App Hosting)** serta pembayaran Indonesia (**Midtrans / Xendit**) dan pembuatan **PDF editorial**.

---

## 1. Arsitektur Sistem

```text
[Next.js App Router + Tailwind CSS (Bahasa Indonesia + i18n EN)]
        │
        ├── Firebase Auth (Email/Password, Google Sign-In, Reset Password)
        ├── Firebase Storage (Private bucket: users/{uid}/analyses/{id}/* & reports/{uid}/*)
        │
        ▼ (Authenticated Firebase ID Token / Bearer)
[Next.js API Routes  &  Firebase Cloud Functions Gen 2 (asia-southeast2)]
        ├── Gemini Vision Analyzer (@google/genai, Structured JSON, Confidence & Ethics Guardrails)
        ├── Payment Gateway Service (Midtrans Snap / Xendit Invoice)
        │       └── Signed Server Webhook (SHA-512 / x-callback-token) → Idempotent Report Unlock
        ├── Editorial PDF Generator (pdf-lib: Cover, Swatches + HEX, Makeup, 10+ Outfits)
        ├── Email Automation (Resend: Welcome, Analysis Ready, Payment & PDF Delivery)
        └── Admin Operations API (RBAC verified: Metrics, Packages, Promos, CMS, AI Logs)
        │
        ▼
[Cloud Firestore (Strict RBAC Security Rules + Composite Indexes)]
```

---

## 2. Struktur Folder Proyek

```text
persona/
├── apphosting.yaml                       # Firebase App Hosting + Secret Manager bindings
├── firebase.json                         # Firestore, Storage, Functions & Emulators config
├── firestore.rules                       # Role-based Firestore Security Rules
├── firestore.indexes.json                # Composite indexes
├── storage.rules                         # Private Storage rules for photos & PDFs
├── .env.example                          # Template variabel lingkungan
├── public/images/                        # Editorial photography assets
├── functions/                            # Standalone Firebase Cloud Functions (Gen 2, Jakarta)
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/index.ts
└── src/
    ├── types/persona.ts                  # Complete domain TypeScript schema
    ├── context/
    │   ├── AuthContext.tsx               # Firebase Auth + Profile sync
    │   └── LocaleContext.tsx             # ID (default) / EN switcher
    ├── lib/
    │   ├── firebase/client.ts            # Client SDK (Auth, Firestore, Storage)
    │   ├── firebase/admin.ts             # Server-only Admin SDK, RBAC & Rate Limiting
    │   ├── i18n/dictionary.ts            # Bilingual dictionary (ID / EN)
    │   ├── data/packages.ts              # Default Indonesian pricing catalog
    │   ├── data/sample-report.ts         # Illustrative Soft Autumn editorial sample ONLY
    │   └── services/
    │       ├── gemini-analyzer.ts        # Google Gemini Vision + JSON schema
    │       ├── payment-gateway.ts        # Midtrans Snap & Xendit + signature verification
    │       ├── pdf-generator.ts          # Editorial multi-page PDF generator (pdf-lib)
    │       └── email-service.ts          # Resend HTML email & PDF attachment delivery
    ├── components/
    │   ├── layout/{Navbar,Footer}.tsx
    │   ├── ui/ColorSwatchCard.tsx
    │   ├── landing/SampleReportPreview.tsx
    │   └── analyze/{PhotoUploadStep,QuestionnaireStep}.tsx
    └── app/
        ├── page.tsx                      # Editorial Landing Page (11 sections)
        ├── auth/{login,register,forgot-password}/page.tsx
        ├── dashboard/page.tsx            # User History, Payments & Photo/Account Deletion
        ├── analyze/page.tsx              # Photo Upload + 5-Section Questionnaire Wizard
        ├── checkout/[analysisId]/page.tsx # Locked Preview + Midtrans/Xendit Checkout
        ├── report/[analysisId]/page.tsx  # Full 12-Section Editorial Report + PDF + Email
        ├── admin/page.tsx                # Protected Admin Operations Dashboard
        ├── privacy/page.tsx              # Privacy Policy (Bahasa Indonesia)
        ├── terms/page.tsx                # Terms of Service (Bahasa Indonesia)
        └── api/
            ├── packages/route.ts
            ├── analyses/process/route.ts
            ├── payments/create/route.ts
            ├── payments/webhook/{midtrans,xendit}/route.ts
            ├── reports/[analysisId]/route.ts
            ├── reports/[analysisId]/pdf/route.ts
            ├── user/privacy/route.ts
            ├── email/welcome/route.ts
            └── admin/overview/route.ts
```

---

## 3. Skema Firestore & Aturan Keamanan

| Koleksi | Hak Baca Client | Hak Tulis Client | Dikelola Backend |
| :--- | :--- | :--- | :--- |
| `users/{uid}` | Owner / Admin | Owner (tidak bisa ubah `role`) | Admin / Server |
| `analyses/{id}` | Owner / Admin | Owner hanya untuk draf/foto/kuesioner; dilarang menulis `aiAnalysis` / `isUnlocked` | Gemini Worker & Webhook |
| `payments/{id}` | Owner / Admin | **Ditolak (`false`)** | Payment API & Signed Webhook |
| `reports/{id}` | Owner **hanya jika `reportStatus == 'unlocked'`** / Admin | **Ditolak (`false`)** | Signed Webhook |
| `packages/{id}` | Publik (`true`) | Admin | Admin |
| `promoCodes/{id}` | Admin | Admin | Payment API (validasi server) |
| `siteContent/{id}` | Publik (`true`) | Admin | Admin |
| `aiLogs/{id}` | Admin | Admin | Gemini Worker |
| `rateLimits/{key}` | **Ditolak** | **Ditolak** | Server Rate Limiter |

---

## 4. Panduan Instalasi & Konfigurasi

### A. Menjalankan Cepat di Localhost (`http://localhost:3000`)

**Cara tercepat (otomatis membuat `.env.local` & mengaktifkan Mode Dev Lokal):**
```bash
git clone https://github.com/nurazmihaniffah-source/persona.git
cd persona
npm run dev:local
```
- **Windows:** Cukup **klik dua kali** file `start-local.bat` setelah `git clone` / ekstrak ZIP.
- **Mac / Linux:** Jalankan `chmod +x start-local.sh && ./start-local.sh`.

Setelah muncul tulisan `Ready`, buka **`http://localhost:3000`** di browser Anda. Dalam Mode Dev Lokal (otomatis mati di produksi), seluruh alur — mulai dari Login Dev, Upload Foto, Kuesioner 5 Bagian, Simulasi AI, Pratinjau Terkunci, Kode Promo `PERSONA20`, Simulasi Pembayaran QRIS/VA, Laporan 12 Bagian, Unduh PDF Editorial asli, hingga Admin Dashboard — bisa langsung diuji di `localhost:3000` sebelum memasukkan kunci API produksi.

**Untuk mode produksi penuh (Firebase + Gemini + Midtrans/Xendit asli):**
Ubah `NEXT_PUBLIC_DEV_DEMO_MODE=false` pada `.env.local` lalu lengkapi seluruh variabel di bawah dan jalankan `npm run dev`.

Untuk membangun Cloud Functions:
```bash
cd functions
npm install
npm run build
```

### B. Setup Firebase
1. Buat project baru di [Firebase Console](https://console.firebase.google.com/).
2. Aktifkan **Authentication** → Sign-in method: **Email/Password** dan **Google**.
3. Buat database **Cloud Firestore** (pilih lokasi `asia-southeast2` Jakarta).
4. Aktifkan **Firebase Storage** (lokasi `asia-southeast2`).
5. Buka **Project Settings → General → Your apps (Web)** lalu salin konfigurasi ke variabel `NEXT_PUBLIC_FIREBASE_*` di `.env.local`.
6. Buka **Project Settings → Service accounts → Generate new private key**, lalu isi `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, dan `FIREBASE_PRIVATE_KEY` (server-only).
7. Deploy Security Rules dan Indexes:
```bash
npx firebase login
npx firebase deploy --only firestore:rules,firestore:indexes,storage
```

### C. Setup Google Gemini Vision API
1. Buat API key di [Google AI Studio](https://aistudio.google.com/apikey).
2. Masukkan pada `GEMINI_API_KEY` di `.env.local` (dan Secret Manager untuk produksi).
3. Model default: `GEMINI_MODEL=gemini-2.5-flash` (mendukung vision multimodal & JSON terstruktur dengan latensi cepat).

### D. Setup Payment Gateway Indonesia (Midtrans / Xendit)
- **Midtrans (Default: `PAYMENT_GATEWAY=midtrans`)**:
  1. Daftar di [Midtrans Dashboard](https://dashboard.sandbox.midtrans.com/).
  2. Salin **Server Key** ke `MIDTRANS_SERVER_KEY` dan **Client Key** ke `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`.
  3. Pada menu **Settings → Configuration → Payment Notification URL**, arahkan ke:
     `https://domain-anda.com/api/payments/webhook/midtrans` (atau URL Cloud Function `midtransPaymentWebhook`).
- **Xendit (Alternatif: `PAYMENT_GATEWAY=xendit`)**:
  1. Daftar di [Xendit Dashboard](https://dashboard.xendit.co/).
  2. Isi `XENDIT_SECRET_KEY` dan `XENDIT_CALLBACK_TOKEN`.
  3. Atur Invoice Webhook URL ke `https://domain-anda.com/api/payments/webhook/xendit`.

### E. Setup Email Delivery (Resend)
1. Buat API key di [Resend](https://resend.com/) dan verifikasi domain pengirim (`EMAIL_FROM`).
2. Masukkan `RESEND_API_KEY` ke `.env.local`.

---

## 5. Deployment Produksi

### Opsi 1: Firebase App Hosting (Direkomendasikan untuk Next.js Full-Stack)
```bash
# Daftarkan rahasia ke Cloud Secret Manager
firebase apphosting:secrets:set GEMINI_API_KEY
firebase apphosting:secrets:set MIDTRANS_SERVER_KEY
firebase apphosting:secrets:set RESEND_API_KEY
# Deploy via GitHub integration atau CLI
firebase deploy
```

### Opsi 2: Cloud Functions Terpisah (`asia-southeast2`)
```bash
firebase deploy --only functions,firestore,storage
```

---

## 6. Checklist Pengujian (Testing Checklist)

- [ ] **Auth**: Registrasi email, verifikasi email selamat datang, login Google, reset kata sandi, logout.
- [ ] **Upload & Privasi**: Unggah foto wajah + seluruh tubuh (JPG/PNG/WEBP ≤ 10MB), cek progress bar, preview, ganti & hapus foto, verifikasi kotak persetujuan wajib.
- [ ] **Kuesioner**: Isi Bagian A–E termasuk opsi "Saya tidak tahu", cek navigasi maju/mundur & validasi.
- [ ] **AI Vision**: Kirim foto gelap/buram untuk memverifikasi alur `needs_better_photo`; kirim foto pencahayaan alami untuk memverifikasi penyimpanan `isUnlocked: false` dan pratinjau terkunci.
- [ ] **Keamanan Laporan**: Pastikan `GET /api/reports/[id]` mengembalikan `402 Payment Required` sebelum webhook terverifikasi.
- [ ] **Pembayaran & Webhook**: Lakukan pembayaran Midtrans Sandbox (QRIS/VA), pastikan webhook menolak tanda tangan palsu (`403`), memproses pembayaran valid sekali saja (idempoten), dan otomatis membuka laporan + mengunggah PDF + mengirim email.
- [ ] **Laporan & PDF**: Cek 12 bagian laporan, salin HEX swatch, filter 10+ outfit, unduh PDF editorial, dan kirim ulang PDF via email.
- [ ] **Admin RBAC**: Pastikan user biasa mendapat `403` pada `/api/admin/overview`, sedangkan admin dapat melihat metrik, mengubah harga paket, membuat promo, dan memantau `aiLogs`.
- [ ] **Penghapusan Data**: Uji tombol "Hapus Semua Foto Saya" dan "Hapus Akun & Seluruh Data" di Dasbor Pengguna.
- [ ] **Responsivitas**: Uji tampilan di viewport mobile (375px), tablet (768px), dan desktop (1440px).
