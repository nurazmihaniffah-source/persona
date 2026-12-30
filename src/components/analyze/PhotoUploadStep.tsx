'use client';

import React, { useState } from 'react';
import {
  Upload,
  CheckCircle2,
  Trash2,
  RefreshCw,
  Sun,
  Camera,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { getFirebaseClient } from '@/lib/firebase/client';
import type { PhotoReference, PhotoSlot } from '@/types/persona';

interface PhotoSlotConfig {
  slot: PhotoSlot;
  title: string;
  required: boolean;
  badge: string;
  guidelines: string[];
}

const PHOTO_SLOTS: PhotoSlotConfig[] = [
  {
    slot: 'face',
    title: 'Foto Wajah Berhijab (Front-Facing)',
    required: true,
    badge: 'Wajib · 1 Foto Saja',
    guidelines: [
      'Menghadap lurus ke kamera dengan ekspresi netral dan wajah terlihat jelas.',
      'Kenakan hijab warna netral (ivory, krem, abu-abu muda, atau putih gading) agar pantulan warna tidak memengaruhi rona kulit.',
      'Gunakan pencahayaan alami dekat jendela di siang hari (hindari lampu kuning/bayangan keras).',
      'Tanpa filter kecantikan dan minimal atau tanpa makeup.',
    ],
  },
  {
    slot: 'sideProfile',
    title: 'Foto Profil Samping (Berhijab)',
    required: false,
    badge: 'Opsional',
    guidelines: [
      'Membantu membaca garis rahang dan proporsi wajah lebih presisi untuk rekomendasi lipatan hijab & kacamata.',
    ],
  },
  {
    slot: 'wrist',
    title: 'Foto Pergelangan Tangan',
    required: false,
    badge: 'Opsional',
    guidelines: [
      'Bagian dalam pergelangan tangan di cahaya alami untuk referensi tambahan undertone kulit.',
    ],
  },
];

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

interface PhotoUploadStepProps {
  userId: string;
  analysisId: string;
  photos: Partial<Record<PhotoSlot, PhotoReference>>;
  localPreviews: Partial<Record<PhotoSlot, string>>;
  consent: {
    aiProcessingConsent: boolean;
    dataStorageConsent: boolean;
    aiTrainingOptIn: boolean;
  };
  onPhotosChange: (
    nextPhotos: Partial<Record<PhotoSlot, PhotoReference>>,
    nextPreviews: Partial<Record<PhotoSlot, string>>,
    base64Map?: Partial<Record<PhotoSlot, { mimeType: string; data: string }>>
  ) => void;
  onConsentChange: (nextConsent: {
    aiProcessingConsent: boolean;
    dataStorageConsent: boolean;
    aiTrainingOptIn: boolean;
  }) => void;
}

export function PhotoUploadStep({
  userId,
  analysisId,
  photos,
  localPreviews,
  consent,
  onPhotosChange,
  onConsentChange,
}: PhotoUploadStepProps) {
  const [uploadProgress, setUploadProgress] = useState<Partial<Record<PhotoSlot, number>>>({});
  const [slotErrors, setSlotErrors] = useState<Partial<Record<PhotoSlot, string>>>({});

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleFileSelect = async (slot: PhotoSlot, file: File | null) => {
    if (!file) return;

    setSlotErrors((prev) => ({ ...prev, [slot]: undefined }));

    if (!ALLOWED_TYPES.includes(file.type)) {
      setSlotErrors((prev) => ({
        ...prev,
        [slot]: 'Format harus JPG, JPEG, PNG, atau WEBP.',
      }));
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setSlotErrors((prev) => ({
        ...prev,
        [slot]: 'Ukuran foto maksimal 10 MB.',
      }));
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const { storage } = getFirebaseClient();
    const base64Data = await fileToBase64(file);

    if (storage) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const storagePath = `users/${userId}/analyses/${analysisId}/${slot}_${Date.now()}.${ext}`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, file, {
        contentType: file.type,
      });

      setUploadProgress((prev) => ({ ...prev, [slot]: 5 }));

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploadProgress((prev) => ({ ...prev, [slot]: pct }));
        },
        (error) => {
          setSlotErrors((prev) => ({
            ...prev,
            [slot]: `Gagal mengunggah ke Firebase Storage: ${error.message}`,
          }));
          setUploadProgress((prev) => ({ ...prev, [slot]: undefined }));
        },
        async () => {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          const photoRef: PhotoReference = {
            slot,
            storagePath,
            downloadUrl,
            mimeType: file.type,
            fileSizeBytes: file.size,
            fileName: file.name,
            uploadedAt: new Date().toISOString(),
          };
          onPhotosChange(
            { ...photos, [slot]: photoRef },
            { ...localPreviews, [slot]: previewUrl },
            { [slot]: { mimeType: file.type, data: base64Data } }
          );
          setUploadProgress((prev) => ({ ...prev, [slot]: 100 }));
        }
      );
    } else {
      setUploadProgress((prev) => ({ ...prev, [slot]: 100 }));
      const photoRef: PhotoReference = {
        slot,
        storagePath: `local-staging/${userId}/${analysisId}/${slot}_${file.name}`,
        mimeType: file.type,
        fileSizeBytes: file.size,
        fileName: file.name,
        uploadedAt: new Date().toISOString(),
      };
      onPhotosChange(
        { ...photos, [slot]: photoRef },
        { ...localPreviews, [slot]: previewUrl },
        { [slot]: { mimeType: file.type, data: base64Data } }
      );
    }
  };

  const handleDelete = async (slot: PhotoSlot) => {
    const existing = photos[slot];
    const { storage } = getFirebaseClient();
    if (storage && existing?.storagePath && !existing.storagePath.startsWith('local-staging/')) {
      try {
        await deleteObject(ref(storage, existing.storagePath));
      } catch {
        // Ignore if already deleted
      }
    }
    const nextPhotos = { ...photos };
    const nextPreviews = { ...localPreviews };
    delete nextPhotos[slot];
    delete nextPreviews[slot];
    setUploadProgress((prev) => ({ ...prev, [slot]: undefined }));
    onPhotosChange(nextPhotos, nextPreviews);
  };

  const faceCfg = PHOTO_SLOTS[0];
  const faceUploaded = photos.face;
  const facePreview = localPreviews.face || faceUploaded?.downloadUrl;
  const faceProgress = uploadProgress.face;
  const faceErr = slotErrors.face;

  return (
    <div className="space-y-8">
      {/* Hijab-Friendly Privacy & Lighting Banner */}
      <div className="rounded-3xl border border-espresso/12 bg-beige/60 p-6">
        <div className="flex items-start gap-3">
          <Sun className="mt-0.5 h-5 w-5 shrink-0 text-espresso" />
          <div>
            <h2 className="font-editorial text-2xl text-espresso">
              Cukup Foto Wajah Berhijab — Tanpa Foto Tubuh &amp; Tanpa Lepas Hijab
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              PERSONA dirancang khusus untuk kenyamanan wanita berhijab. Anda cukup mengunggah{' '}
              <strong>1 foto wajah berhijab</strong> di dekat jendela dengan cahaya alami (format
              JPG, PNG, atau WEBP, maks. 10 MB). Tidak perlu foto seluruh badan maupun foto rambut.
            </p>
          </div>
        </div>
      </div>

      {/* Single Required Face Photo */}
      <div>
        <p className="editorial-kicker mb-4">FOTO WAJIB (1 FOTO WAJAH BERHIJAB)</p>
        <div className="surface-paper rounded-3xl p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-editorial text-3xl text-espresso">{faceCfg.title}</h3>
                <span className="rounded-full bg-espresso px-3 py-0.5 text-[10px] font-medium tracking-wider text-ivory uppercase">
                  {faceCfg.badge}
                </span>
              </div>

              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-muted">
                {faceCfg.guidelines.map((g) => (
                  <li key={g} className="flex items-start gap-2.5">
                    <Camera className="mt-0.5 h-4 w-4 shrink-0 text-nude-deep" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              {facePreview ? (
                <div className="relative overflow-hidden rounded-2xl border border-espresso/12 bg-ivory">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={facePreview}
                    alt={faceCfg.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="flex items-center justify-between bg-[#FCFBF8] px-4 py-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      Siap Dianalisis
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-espresso/20 px-3 py-1 text-[11px] text-espresso hover:bg-beige">
                        <RefreshCw className="h-3 w-3" />
                        Ganti
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleFileSelect('face', e.target.files?.[0] || null)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDelete('face')}
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-[11px] text-red-800 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="upload-face"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-espresso/20 bg-ivory px-6 py-12 text-center transition-colors hover:border-espresso/45 hover:bg-ivory-deep"
                >
                  <Upload className="h-8 w-8 text-espresso/70" />
                  <p className="mt-3 text-sm font-medium text-espresso">
                    Klik untuk unggah Foto Wajah Berhijab
                  </p>
                  <p className="mt-1 text-xs text-muted">JPG, JPEG, PNG, WEBP · Maks. 10 MB</p>
                  <input
                    id="upload-face"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileSelect('face', e.target.files?.[0] || null)}
                  />
                </label>
              )}

              {typeof faceProgress === 'number' && faceProgress > 0 && faceProgress < 100 && (
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-muted">
                    <span>Mengunggah terenkripsi...</span>
                    <span>{faceProgress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-beige">
                    <div
                      className="h-full bg-espresso transition-all duration-300"
                      style={{ width: `${faceProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {faceErr && (
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-red-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {faceErr}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Optional Additional Photos (Side Profile & Wrist Only) */}
      <div>
        <p className="editorial-kicker mb-4">FOTO TAMBAHAN OPSIONAL (MEMPERKUAT AKURASI UNDERTONE &amp; WAJAH)</p>
        <div className="grid gap-5 md:grid-cols-2">
          {PHOTO_SLOTS.filter((s) => !s.required).map((cfg) => {
            const uploaded = photos[cfg.slot];
            const preview = localPreviews[cfg.slot] || uploaded?.downloadUrl;
            const err = slotErrors[cfg.slot];

            return (
              <div key={cfg.slot} className="surface-paper rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-editorial text-xl text-espresso">{cfg.title}</h3>
                  <span className="rounded-full bg-ivory-deep px-2.5 py-0.5 text-[10px] text-muted">
                    {cfg.badge}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-muted">{cfg.guidelines[0]}</p>

                <div className="mt-4">
                  {preview ? (
                    <div className="overflow-hidden rounded-xl border border-espresso/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview} alt={cfg.title} className="aspect-[4/3] w-full object-cover" />
                      <div className="flex justify-end gap-2 bg-ivory px-3 py-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(cfg.slot)}
                          className="text-[11px] text-red-800 hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor={`upload-${cfg.slot}`}
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-espresso/20 bg-ivory py-6 text-center text-xs text-espresso hover:bg-ivory-deep"
                    >
                      <Upload className="h-4 w-4 text-muted" />
                      <span className="mt-2 font-medium">Unggah Foto Opsional</span>
                      <input
                        id={`upload-${cfg.slot}`}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleFileSelect(cfg.slot, e.target.files?.[0] || null)}
                      />
                    </label>
                  )}
                  {err && <p className="mt-2 text-xs text-red-800">{err}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explicit Privacy & AI Processing Consent */}
      <div className="rounded-3xl border border-espresso/15 bg-[#FCFBF8] p-6 sm:p-7">
        <div className="flex items-center gap-2.5 text-espresso">
          <ShieldCheck className="h-5 w-5" />
          <h3 className="font-editorial text-2xl">Persetujuan Privasi &amp; Pemrosesan AI</h3>
        </div>

        <div className="mt-4 space-y-3.5 text-xs leading-relaxed text-charcoal/85">
          <label className="flex items-start gap-3">
            <input
              id="consent-ai-processing"
              type="checkbox"
              checked={consent.aiProcessingConsent}
              onChange={(e) =>
                onConsentChange({ ...consent, aiProcessingConsent: e.target.checked })
              }
              className="mt-0.5 rounded border-espresso/30 text-espresso focus:ring-espresso"
            />
            <span>
              <strong>(Wajib)</strong> Saya menyetujui secara eksplisit agar foto wajah saya
              diproses secara aman oleh Google Gemini Vision AI melalui backend PERSONA semata-mata
              untuk menghasilkan laporan analisis warna, gaya hijab, makeup, dan busana modest saya.
            </span>
          </label>

          <label className="flex items-start gap-3">
            <input
              id="consent-data-storage"
              type="checkbox"
              checked={consent.dataStorageConsent}
              onChange={(e) =>
                onConsentChange({ ...consent, dataStorageConsent: e.target.checked })
              }
              className="mt-0.5 rounded border-espresso/30 text-espresso focus:ring-espresso"
            />
            <span>
              <strong>(Wajib)</strong> Saya memahami bahwa foto disimpan secara privat pada Firebase
              Storage milik akun saya dan saya dapat menghapus foto maupun akun kapan saja melalui
              Dasbor Saya.
            </span>
          </label>

          <label className="flex items-start gap-3 text-muted">
            <input
              id="consent-ai-training"
              type="checkbox"
              checked={consent.aiTrainingOptIn}
              onChange={(e) =>
                onConsentChange({ ...consent, aiTrainingOptIn: e.target.checked })
              }
              className="mt-0.5 rounded border-espresso/30 text-espresso focus:ring-espresso"
            />
            <span>
              <strong>(Opsional — Tidak wajib)</strong> Izinkan penggunaan data teranonimisasi untuk
              peningkatan kualitas sistem di masa depan. Foto Anda tidak pernah digunakan untuk
              pelatihan AI jika kotak ini tidak dicentang.
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
