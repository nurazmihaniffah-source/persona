'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Loader2,
  Camera,
  CheckCircle2,
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PhotoUploadStep } from '@/components/analyze/PhotoUploadStep';
import { QuestionnaireStep } from '@/components/analyze/QuestionnaireStep';
import { useAuth } from '@/context/AuthContext';
import { getFirebaseClient, isDevDemoModeEnabled } from '@/lib/firebase/client';
import { parseJsonResponse, buildResponseError } from '@/lib/utils/safe-json';
import type { PhotoReference, PhotoSlot, QuestionnaireData } from '@/types/persona';

const WIZARD_STEPS = [
  'Foto Wajah',
  'A · Profil',
  'B · Kulit & Hijab',
  'C · Modest Style',
  'D · Makeup',
  'E · Tujuan Gaya',
];

const INITIAL_QUESTIONNAIRE: QuestionnaireData = {
  personalInfo: {
    fullName: '',
    email: '',
    ageRange: '25-34',
    heightCm: '',
    country: 'Indonesia',
  },
  skinAndColor: {
    naturalSkinAppearance: 'dont_know',
    sunReaction: 'dont_know',
    jewelryHarmony: 'dont_know',
    naturalEyeColor: 'dark_brown_black',
    preferredHijabFabrics: ['Voal Ultrafine (Segiempat)'],
    preferredClothingColors: [],
  },
  fashionPreferences: {
    preferredStyles: ['Minimalist', 'Elegant'],
    dailyActivities: ['Kantor / Korporat'],
    preferredFit: 'modest_tailored',
    hijabStylePreference: 'versatile',
    favoriteColors: [],
    avoidedColors: [],
    fashionInspiration: '',
  },
  makeupPreferences: {
    routineType: 'natural_polished',
    intensity: 'soft_medium',
    lipstickPreference: '',
    foundationPreference: '',
    makeupConcerns: [],
  },
  styleGoals: {
    primaryGoals: [],
    personalNotes: '',
  },
};

function AnalyzeWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preferredPackage = searchParams.get('package') || 'complete-style';

  const { user, profile, loading, getIdToken, enableDevDemoSession } = useAuth();
  const [step, setStep] = useState(0); // 0 = Face photo upload, 1..5 = Questionnaire A..E
  const [analysisId, setAnalysisId] = useState('ana_pending');

  useEffect(() => {
    setAnalysisId(
      `ana_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
    );
  }, []);

  const [photos, setPhotos] = useState<Partial<Record<PhotoSlot, PhotoReference>>>({});
  const [localPreviews, setLocalPreviews] = useState<Partial<Record<PhotoSlot, string>>>({});
  const [inlinePhotosBase64, setInlinePhotosBase64] = useState<
    Partial<Record<PhotoSlot, { mimeType: string; data: string }>>
  >({});

  const [consent, setConsent] = useState({
    aiProcessingConsent: false,
    dataStorageConsent: false,
    aiTrainingOptIn: false,
  });

  const [questionnaire, setQuestionnaire] = useState<QuestionnaireData>(INITIAL_QUESTIONNAIRE);
  const [error, setError] = useState<string | null>(null);
  const [betterPhotoNotice, setBetterPhotoNotice] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState(0);

  useEffect(() => {
    if (profile) {
      setQuestionnaire((prev) => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          fullName: prev.personalInfo.fullName || profile.fullName,
          email: prev.personalInfo.email || profile.email,
        },
      }));
    }
  }, [profile]);

  const validateCurrentStep = (): boolean => {
    setError(null);
    if (step === 0) {
      if (!photos.face) {
        setError('Mohon unggah 1 Foto Wajah Berhijab terlebih dahulu.');
        return false;
      }
      if (!consent.aiProcessingConsent || !consent.dataStorageConsent) {
        setError(
          'Mohon centang kedua kotak persetujuan wajib untuk pemrosesan AI dan penyimpanan foto privat.'
        );
        return false;
      }
    }
    if (step === 1) {
      if (!questionnaire.personalInfo.fullName.trim() || !questionnaire.personalInfo.email.trim()) {
        setError('Mohon isi Nama Lengkap dan Alamat Email Anda.');
        return false;
      }
      if (!questionnaire.personalInfo.heightCm) {
        setError('Mohon masukkan perkiraan tinggi badan (cm) untuk saran panjang tunik/gamis.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(s + 1, WIZARD_STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunAnalysis = async () => {
    if (!validateCurrentStep()) return;
    setError(null);
    setBetterPhotoNotice(null);
    setProcessing(true);
    setProcessingStage(0);

    const stageTimer = setInterval(() => {
      setProcessingStage((prev) => (prev < 3 ? prev + 1 : prev));
    }, 2800);

    try {
      const { db } = getFirebaseClient();
      const userId = profile?.uid || user?.uid || 'guest';
      const now = new Date().toISOString();

      if (db && user) {
        try {
          await setDoc(doc(db, 'analyses', analysisId), {
            analysisId,
            userId: user.uid,
            photoReferences: photos,
            questionnaire,
            consent: {
              ...consent,
              consentedAt: now,
            },
            analysisStatus: 'uploading',
            isUnlocked: false,
            createdAt: now,
            updatedAt: now,
          });
        } catch (draftErr) {
          console.warn('Client draft write skipped; server Admin SDK will persist analysis:', draftErr);
        }
      }

      const idToken = await getIdToken();
      const res = await fetch('/api/analyses/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          analysisId,
          userId,
          photoReferences: photos,
          inlineImages: inlinePhotosBase64,
          questionnaire,
          consent: {
            ...consent,
            consentedAt: now,
          },
        }),
      });

      const { data: payload, rawText } = await parseJsonResponse<{
        status?: string;
        betterPhotoGuidance?: string;
        previewTeaser?: unknown;
        confidenceLevels?: unknown;
        isUnlocked?: boolean;
        unlocked?: boolean;
        error?: string;
      }>(res);

      if (!res.ok || !payload) {
        throw new Error(
          buildResponseError(
            res,
            payload,
            rawText,
            'Terjadi kendala saat menjalankan mesin analisis AI.'
          )
        );
      }

      if (payload.status === 'needs_better_photo') {
        setBetterPhotoNotice(
          payload.betterPhotoGuidance ||
            'Foto wajah yang diunggah memiliki pencahayaan atau sudut yang kurang jelas. Mohon unggah ulang foto dengan pencahayaan alami.'
        );
        setStep(0);
        setProcessing(false);
        clearInterval(stageTimer);
        return;
      }

      if (payload.previewTeaser) {
        try {
          window.sessionStorage.setItem(
            `persona_preview_${analysisId}`,
            JSON.stringify({
              analysisId,
              previewTeaser: payload.previewTeaser,
              confidenceLevels: payload.confidenceLevels,
              clientName: questionnaire.personalInfo.fullName,
            })
          );
        } catch {
          // ignore
        }
      }

      if (payload.isUnlocked) {
        router.push(`/report/${analysisId}`);
      } else {
        router.push(`/checkout/${analysisId}?package=${preferredPackage}`);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses analisis AI. Pastikan konfigurasi server GEMINI_API_KEY aktif.'
      );
    } finally {
      clearInterval(stageTimer);
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-24 text-center text-sm text-muted">
        Menyiapkan studio analisis...
      </div>
    );
  }

  if (!profile && !user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="editorial-kicker">ANALISIS LENGKAP KHUSUS MEMBER</p>
        <h1 className="mt-3 font-editorial text-4xl text-espresso">
          Login Member untuk Analisis Lengkap 12 Bagian
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Belum menjadi member? Anda bisa mencoba <strong>Cek Personal Color Gratis (1 Foto)</strong>{' '}
          terlebih dahulu, lalu daftar Member via QRIS / Transfer Bank untuk menerima Username &amp;
          Password sementara di email Anda.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/cek-warna"
            className="rounded-full bg-espresso px-7 py-3.5 text-sm font-medium text-ivory"
          >
            Cek Personal Color Gratis (1 Foto)
          </Link>
          <Link
            href="/daftar-member"
            className="rounded-full border border-espresso/30 bg-ivory-deep px-6 py-3.5 text-sm font-medium text-espresso"
          >
            Daftar Member (QRIS / Transfer)
          </Link>
          <Link
            href="/auth/login"
            className="rounded-full border border-espresso/25 px-6 py-3.5 text-sm font-medium text-espresso"
          >
            Login Member
          </Link>
          {isDevDemoModeEnabled && (
            <button
              type="button"
              id="analyze-dev-quick-start"
              onClick={() => enableDevDemoSession('user')}
              className="inline-flex items-center gap-2 rounded-full border border-nude-deep bg-beige px-6 py-3 text-xs font-medium text-espresso"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Dev: Masuk Cepat sebagai Member
            </button>
          )}
        </div>
      </div>
    );
  }

  const processingStages = [
    'Memvalidasi kualitas pencahayaan alami pada foto wajah berhijab...',
    'Menganalisis undertone kulit, tingkat kontras & 12 musim warna + warna hijab...',
    'Mengevaluasi struktur wajah untuk gaya lipatan hijab, ciput, kacamata & palet makeup...',
    'Menyusun panduan modest wardrobe & 10+ kombinasi outfit hijab personal...',
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
      <div className="text-center">
        <p className="editorial-kicker">PERSONA HIJAB &amp; MODEST STYLE CONSULTATION</p>
        <h1 className="mt-2 font-editorial text-4xl font-medium text-espresso sm:text-5xl">
          Temukan Harmoni Warna &amp; Gaya Hijab Anda
        </h1>
      </div>

      {/* Stepper Indicator */}
      <div className="mt-9">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            Langkah {step + 1} dari {WIZARD_STEPS.length}
          </span>
          <span className="font-medium text-espresso">{WIZARD_STEPS[step]}</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-beige">
          <div
            className="h-full bg-espresso transition-all duration-500"
            style={{ width: `${((step + 1) / WIZARD_STEPS.length) * 100}%` }}
          />
        </div>
        <div className="mt-3 hidden grid-cols-6 gap-2 sm:grid">
          {WIZARD_STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => idx < step && setStep(idx)}
              className={`text-left text-[11px] transition-colors ${
                idx === step
                  ? 'font-semibold text-espresso'
                  : idx < step
                    ? 'text-espresso/75 hover:underline'
                    : 'text-muted/60'
              }`}
            >
              {idx < step && <CheckCircle2 className="mr-1 inline h-3 w-3" />}
              {label}
            </button>
          ))}
        </div>
      </div>

      {betterPhotoNotice && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950">
          <Camera className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
          <div>
            <p className="font-semibold">Saran Perbaikan Foto dari AI Vision</p>
            <p className="mt-1">{betterPhotoNotice}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-xs text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {processing ? (
        <div className="surface-paper mt-8 rounded-[2rem] p-10 text-center sm:p-14">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-espresso" />
          <p className="editorial-kicker mt-6">GEMINI VISION AI SEDANG BEKERJA</p>
          <h2 className="mt-2 font-editorial text-3xl text-espresso">
            Menyusun Dossier Warna &amp; Hijab Anda
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            {processingStages[processingStage]}
          </p>
          <div className="mx-auto mt-8 max-w-md space-y-2.5 text-left">
            {processingStages.map((s, idx) => (
              <div
                key={s}
                className={`flex items-center gap-2.5 text-xs ${
                  idx <= processingStage ? 'text-espresso font-medium' : 'text-muted/50'
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    idx < processingStage
                      ? 'text-emerald-700'
                      : idx === processingStage
                        ? 'text-espresso'
                        : 'text-muted/30'
                  }`}
                />
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8">
          {step === 0 ? (
            <PhotoUploadStep
              userId={profile?.uid || user?.uid || 'guest'}
              analysisId={analysisId}
              photos={photos}
              localPreviews={localPreviews}
              consent={consent}
              onPhotosChange={(nextPhotos, nextPreviews, base64Delta) => {
                setPhotos(nextPhotos);
                setLocalPreviews(nextPreviews);
                if (base64Delta) {
                  setInlinePhotosBase64((prev) => ({ ...prev, ...base64Delta }));
                }
              }}
              onConsentChange={setConsent}
            />
          ) : (
            <QuestionnaireStep
              sectionIndex={step - 1}
              data={questionnaire}
              onChange={setQuestionnaire}
            />
          )}

          <div className="mt-8 flex items-center justify-between gap-4">
            <button
              type="button"
              id="wizard-prev-btn"
              onClick={handlePrev}
              disabled={step === 0}
              className="inline-flex items-center gap-2 rounded-full border border-espresso/20 px-6 py-3 text-sm font-medium text-espresso transition-colors hover:bg-beige disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            {step < WIZARD_STEPS.length - 1 ? (
              <button
                type="button"
                id="wizard-next-btn"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep"
              >
                Lanjutkan
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                id="wizard-submit-ai-btn"
                onClick={handleRunAnalysis}
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-8 py-3.5 text-sm font-medium text-ivory transition-colors hover:bg-espresso-deep"
              >
                <Sparkles className="h-4 w-4" />
                Analisis dengan AI Sekarang
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function AnalyzePage() {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl px-5 py-24 text-center text-sm text-muted">
            Memuat formulir analisis...
          </div>
        }
      >
        <AnalyzeWizardContent />
      </Suspense>
      <Footer />
    </div>
  );
}
