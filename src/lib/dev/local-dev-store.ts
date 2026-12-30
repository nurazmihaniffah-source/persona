import { DEFAULT_PRICING_PACKAGES } from '@/lib/data/packages';
import { DEFAULT_REGISTRATION_CONFIG } from '@/lib/data/registration-config';
import {
  SAMPLE_EDITORIAL_ANALYSIS,
  SAMPLE_EDITORIAL_CONFIDENCE,
} from '@/lib/data/sample-report';
import type {
  AIAnalysisResult,
  AILogEntry,
  AnalysisDocument,
  MembershipOrder,
  PaymentDocument,
  PricingPackage,
  PromoCode,
  QuestionnaireData,
  RegistrationPaymentConfig,
  UserProfile,
} from '@/types/persona';

/**
 * STRICTLY FOR LOCAL DEVELOPMENT ONLY.
 * Never active when NODE_ENV === 'production' or when NEXT_PUBLIC_DEV_DEMO_MODE !== 'true'.
 */
export function isLocalDevMockAllowed(): boolean {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.NEXT_PUBLIC_DEV_DEMO_MODE === 'true'
  );
}

export interface LocalMemberCredential {
  uid: string;
  username: string;
  email: string;
  password: string;
  mustChangePassword: boolean;
}

interface LocalDevDatabase {
  users: Map<string, UserProfile>;
  analyses: Map<string, AnalysisDocument>;
  payments: Map<string, PaymentDocument>;
  packages: Map<string, PricingPackage>;
  promoCodes: Map<string, PromoCode>;
  membershipOrders: Map<string, MembershipOrder>;
  localCredentials: Map<string, LocalMemberCredential>;
  registrationConfig: RegistrationPaymentConfig;
  aiLogs: AILogEntry[];
  siteContent: {
    heroHeadlineId: string;
    heroSubheadlineId: string;
    announcementBanner: string;
    updatedAt: string;
  };
}

declare global {
  var __PERSONA_LOCAL_DEV_DB__: LocalDevDatabase | undefined;
}

export function getLocalDevDb(): LocalDevDatabase {
  if (!globalThis.__PERSONA_LOCAL_DEV_DB__) {
    const now = new Date().toISOString();
    const packagesMap = new Map<string, PricingPackage>();
    for (const pkg of DEFAULT_PRICING_PACKAGES) {
      packagesMap.set(pkg.packageId, { ...pkg });
    }

    const promoMap = new Map<string, PromoCode>();
    promoMap.set('promo_persona20', {
      codeId: 'promo_persona20',
      code: 'PERSONA20',
      discountType: 'percentage',
      discountValue: 20,
      maxUses: 100,
      usedCount: 0,
      minAmount: 0,
      expiresAt: null,
      isActive: true,
      createdAt: now,
    });

    const usersMap = new Map<string, UserProfile>();
    usersMap.set('dev-demo-user', {
      uid: 'dev-demo-user',
      username: 'alya.member',
      fullName: 'Alya Kirana (Member Dev)',
      email: 'alya@persona.id',
      role: 'user',
      membershipStatus: 'active',
      preferredLocale: 'id',
      createdAt: now,
    });
    usersMap.set('dev-demo-admin', {
      uid: 'dev-demo-admin',
      username: 'admin.persona',
      fullName: 'Atelier Director (Admin)',
      email: 'admin@persona.id',
      role: 'admin',
      membershipStatus: 'active',
      preferredLocale: 'id',
      createdAt: now,
    });

    const credsMap = new Map<string, LocalMemberCredential>();
    credsMap.set('dev-demo-user', {
      uid: 'dev-demo-user',
      username: 'alya.member',
      email: 'alya@persona.id',
      password: 'member123',
      mustChangePassword: false,
    });
    credsMap.set('dev-demo-admin', {
      uid: 'dev-demo-admin',
      username: 'admin.persona',
      email: 'admin@persona.id',
      password: 'admin123',
      mustChangePassword: false,
    });

    globalThis.__PERSONA_LOCAL_DEV_DB__ = {
      users: usersMap,
      analyses: new Map<string, AnalysisDocument>(),
      payments: new Map<string, PaymentDocument>(),
      packages: packagesMap,
      promoCodes: promoMap,
      membershipOrders: new Map<string, MembershipOrder>(),
      localCredentials: credsMap,
      registrationConfig: { ...DEFAULT_REGISTRATION_CONFIG, updatedAt: now },
      aiLogs: [],
      siteContent: {
        heroHeadlineId: 'Discover the Colors That Make You Shine.',
        heroSubheadlineId:
          'Dirancang khusus untuk wanita berhijab — analisis personal color, warna & gaya hijab sesuai bentuk wajah, makeup, dan panduan modest fashion berbasis AI.',
        announcementBanner: 'Mode Localhost Dev Aktif — Gunakan kode promo PERSONA20 untuk simulasi diskon 20%.',
        updatedAt: now,
      },
    };
  }

  return globalThis.__PERSONA_LOCAL_DEV_DB__;
}

export function buildLocalDevAnalysis(questionnaire: QuestionnaireData): {
  aiAnalysis: AIAnalysisResult;
  confidenceLevels: typeof SAMPLE_EDITORIAL_CONFIDENCE;
  previewTeaser: NonNullable<AnalysisDocument['previewTeaser']>;
} {
  const clientName = questionnaire.personalInfo?.fullName?.trim() || 'Anggota PERSONA';
  const styles = questionnaire.fashionPreferences?.preferredStyles?.length
    ? questionnaire.fashionPreferences.preferredStyles.join(', ')
    : 'Minimalist, Elegant';
  const goals = questionnaire.styleGoals?.primaryGoals?.length
    ? questionnaire.styleGoals.primaryGoals.join('; ')
    : 'Menemukan palet warna dan gaya berpakaian yang selaras';

  const aiAnalysis: AIAnalysisResult = {
    ...SAMPLE_EDITORIAL_ANALYSIS,
    personalIntroduction: `${clientName}, [SIMULASI DEV LOKAL] penampilan Anda dipetakan sebagai contoh hasil Soft Autumn untuk wanita berhijab. Saat GEMINI_API_KEY aktif, mesin Gemini Vision akan membaca foto wajah berhijab Anda secara langsung untuk menghasilkan analisis warna, gaya hijab, makeup, dan 10+ outfit modest unik Anda.`,
    methodologyNote:
      '[DEV MODE LOKAL] Data ini adalah simulasi pengembangan karena GEMINI_API_KEY belum diisi pada .env.local. Analisis ini hanya menggunakan foto wajah berhijab & kuesioner (tanpa foto badan dan tanpa analisis rambut).',
    visualVsQuestionnaireDistinction: {
      visualObservations: SAMPLE_EDITORIAL_ANALYSIS.visualVsQuestionnaireDistinction.visualObservations,
      questionnaireInputs: [
        `Gaya modest pilihan dari kuesioner: ${styles}.`,
        `Preferensi bahan & gaya hijab: ${questionnaire.skinAndColor?.preferredHijabFabrics?.join(', ') || 'Voal / Pashmina'} (${questionnaire.fashionPreferences?.hijabStylePreference || 'versatile'}).`,
        `Tujuan gaya utama: ${goals}.`,
      ],
    },
  };

  return {
    aiAnalysis,
    confidenceLevels: {
      ...SAMPLE_EDITORIAL_CONFIDENCE,
      lightingNotes:
        '[DEV MODE LOKAL] Simulasi kualitas foto wajah berhijab aktif untuk pengujian alur localhost.',
    },
    previewTeaser: {
      mainSeasonHint: aiAnalysis.personalColor.mainSeason,
      undertoneDirection: aiAnalysis.personalColor.undertone,
      faceAndHijabReady: true,
      modestStyleReady: true,
      outfitCount: aiAnalysis.fashion.outfitCombinations.length,
      palettePreviewHexes: aiAnalysis.personalColor.fullPalette.slice(0, 6).map((s) => s.hex),
    },
  };
}
