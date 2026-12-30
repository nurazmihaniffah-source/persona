export type Locale = 'id' | 'en';

export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  username?: string;
  fullName: string;
  email: string;
  whatsapp?: string;
  photoURL?: string | null;
  role: UserRole;
  membershipStatus?: 'none' | 'pending' | 'active';
  membershipOrderId?: string;
  mustChangePassword?: boolean;
  preferredLocale: Locale;
  consentHistory?: {
    aiProcessingConsent: boolean;
    dataStorageConsent: boolean;
    aiTrainingOptIn: boolean;
    consentedAt: string;
    policyVersion: string;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface BankAccountInfo {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface RegistrationPaymentConfig {
  pageTitle: string;
  pageSubtitle: string;
  membershipName: string;
  membershipPrice: number;
  originalPrice?: number;
  benefits: string[];
  enableQris: boolean;
  qrisMerchantName: string;
  qrisImageUrl: string;
  qrisInstructions: string;
  enableBankTransfer: boolean;
  bankAccounts: BankAccountInfo[];
  bankTransferInstructions: string;
  confirmationNote: string;
  adminWhatsapp?: string;
  updatedAt: string;
}

export type MembershipOrderStatus = 'pending_verification' | 'approved' | 'rejected';

export interface MembershipOrder {
  orderId: string;
  fullName: string;
  email: string;
  whatsapp?: string;
  paymentMethod: 'qris' | 'bank_transfer';
  selectedBank?: string;
  amount: number;
  proofImageDataUrl?: string;
  proofStoragePath?: string;
  quickAnalysisSeason?: string;
  status: MembershipOrderStatus;
  rejectionReason?: string;
  issuedUsername?: string;
  issuedUserId?: string;
  verifiedByAdminEmail?: string;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface QuickColorTeaserResult {
  mainSeason: SeasonMain;
  subcategory: SeasonSubcategory;
  undertone: 'warm' | 'cool' | 'neutral';
  skinDepth: 'fair' | 'light' | 'medium' | 'tan' | 'deep';
  contrastLevel: 'low' | 'medium' | 'high';
  shortSummary: string;
  previewSwatches: ColorSwatch[];
  lightingNotes: string;
  confidence: ConfidenceLevel;
  needsBetterPhoto: boolean;
  betterPhotoGuidance?: string;
}

// Hijab-friendly photo slots: Face (required) + optional Side Profile & Wrist (NO full-body or hair photos)
export type PhotoSlot = 'face' | 'sideProfile' | 'wrist';

export interface PhotoReference {
  slot: PhotoSlot;
  storagePath: string;
  downloadUrl?: string;
  mimeType: string;
  fileSizeBytes: number;
  fileName: string;
  uploadedAt: string;
}

export interface QuestionnaireData {
  // Section A — Personal Information
  personalInfo: {
    fullName: string;
    email: string;
    ageRange: '18-24' | '25-34' | '35-44' | '45-54' | '55+';
    heightCm: number | '';
    weightKg?: number | '';
    country: string;
  };
  // Section B — Skin, Undertone & Hijab Color Characteristics (NO hair analysis)
  skinAndColor: {
    naturalSkinAppearance: string;
    sunReaction: 'burns_easily' | 'tans_gradually' | 'tans_easily' | 'rarely_burns' | 'dont_know';
    jewelryHarmony: 'gold' | 'silver' | 'rose_gold' | 'both' | 'dont_know';
    naturalEyeColor: string;
    preferredHijabFabrics: string[];
    preferredClothingColors: string[];
  };
  // Section C — Modest Fashion & Hijab Preferences
  fashionPreferences: {
    preferredStyles: string[];
    dailyActivities: string[];
    preferredFit: 'modest_tailored' | 'flowy_syari' | 'relaxed_chic' | 'structured_layering' | 'balanced';
    hijabStylePreference: 'clean_square_voal' | 'draped_pashmina' | 'syari_long' | 'instant_practical' | 'versatile';
    favoriteColors: string[];
    avoidedColors: string[];
    fashionInspiration: string;
  };
  // Section D — Makeup Preferences
  makeupPreferences: {
    routineType: 'minimal_daily' | 'natural_polished' | 'versatile' | 'full_glam' | 'no_makeup';
    intensity: 'sheer' | 'soft_medium' | 'defined' | 'bold';
    lipstickPreference: string;
    foundationPreference: string;
    makeupConcerns: string[];
  };
  // Section E — Personal Style Goals
  styleGoals: {
    primaryGoals: string[];
    personalNotes: string;
  };
}

export interface ColorSwatch {
  name: string;
  hex: string;
  usageNote?: string;
}

export type SeasonMain = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export type SeasonSubcategory =
  | 'Light Spring'
  | 'Warm Spring'
  | 'Bright Spring'
  | 'Light Summer'
  | 'Cool Summer'
  | 'Soft Summer'
  | 'Soft Autumn'
  | 'Warm Autumn'
  | 'Deep Autumn'
  | 'Bright Winter'
  | 'Cool Winter'
  | 'Deep Winter';

export type FaceShapeCategory =
  | 'Oval'
  | 'Round'
  | 'Square'
  | 'Heart'
  | 'Diamond'
  | 'Oblong';

export type ConfidenceLevel = 'high' | 'moderate' | 'low';

export interface ConfidenceSummary {
  overall: ConfidenceLevel;
  personalColor: ConfidenceLevel;
  faceShape: ConfidenceLevel;
  lightingNotes: string;
  imageQualityIssues: string[];
  needsBetterPhoto: boolean;
  betterPhotoGuidance?: string;
}

export interface OutfitCombination {
  title: string;
  occasion: 'Work' | 'Casual' | 'Formal' | 'Weekend';
  hijab: string;
  top: string;
  bottomOrDress: string;
  outerwear?: string;
  footwear: string;
  accessories: string;
  paletteHexes: string[];
  stylingNote: string;
}

export interface AIAnalysisResult {
  personalIntroduction: string;
  methodologyNote: string;
  visualVsQuestionnaireDistinction: {
    visualObservations: string[];
    questionnaireInputs: string[];
  };
  personalColor: {
    undertone: 'warm' | 'cool' | 'neutral';
    skinDepth: 'fair' | 'light' | 'medium' | 'tan' | 'deep';
    contrastLevel: 'low' | 'medium' | 'high';
    saturationPreference: 'muted' | 'soft' | 'balanced' | 'clear_bright' | 'rich_deep';
    mainSeason: SeasonMain;
    subcategory: SeasonSubcategory;
    explanation: string;
    bestColors: ColorSwatch[];
    colorsToAvoid: ColorSwatch[];
    recommendedNeutrals: ColorSwatch[];
    bestJewelryColors: string[];
    suggestedHijabColors: ColorSwatch[];
    fullPalette: ColorSwatch[];
  };
  // Questionnaire-based modest wardrobe proportion & silhouette guidance (NO body photo analysis)
  modestWardrobeGuide: {
    styleDirectionTitle: string;
    proportionExplanation: string;
    complementaryCuts: string[];
    recommendedTopsAndTunics: string[];
    recommendedBottomsAndSkirts: string[];
    recommendedModestDresses: string[];
    recommendedOuterwear: string[];
    recommendedSilhouettes: string[];
    stylingSuggestions: string[];
  };
  // Face shape & Hijab framing architecture (NO hair/bangs analysis)
  faceAndHijab: {
    estimatedCategory: FaceShapeCategory;
    explanation: string;
    recommendedHijabStyles: string[];
    recommendedHijabFabrics: string[];
    recommendedInnerCaps: string[];
    recommendedGlasses: string[];
    recommendedHijabAccessories: string[];
    eyebrowRecommendations: string[];
  };
  makeup: {
    foundationUndertone: string;
    blushColors: ColorSwatch[];
    lipstickColors: ColorSwatch[];
    eyeshadowColors: ColorSwatch[];
    eyelinerSuggestions: string[];
    highlighterShades: ColorSwatch[];
    contourRecommendations: string;
    dailyMakeupLook: string;
    eveningMakeupLook: string;
  };
  fashion: {
    bestClothingColors: ColorSwatch[];
    recommendedSilhouettes: string[];
    fabricCharacteristics: string[];
    recommendedPatterns: string[];
    recommendedAccessories: string[];
    workOutfits: string[];
    casualOutfits: string[];
    formalOutfits: string[];
    weekendOutfits: string[];
    outfitCombinations: OutfitCombination[];
  };
  personalStyleProfile: {
    archetypeTitle: string;
    tagline: string;
    summary: string;
    keyWardrobePillars: string[];
    actionableNextSteps: string[];
  };
}

export type AnalysisStatus =
  | 'draft'
  | 'uploading'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'needs_better_photo'
  | 'failed';

export interface AnalysisDocument {
  analysisId: string;
  userId: string;
  photoReferences: Partial<Record<PhotoSlot, PhotoReference>>;
  questionnaire: QuestionnaireData;
  consent: {
    aiProcessingConsent: boolean;
    dataStorageConsent: boolean;
    aiTrainingOptIn: boolean;
    consentedAt: string;
  };
  aiAnalysis?: AIAnalysisResult;
  previewTeaser?: {
    mainSeasonHint: string;
    undertoneDirection: string;
    faceAndHijabReady: boolean;
    modestStyleReady: boolean;
    outfitCount: number;
    palettePreviewHexes: string[];
  };
  confidenceLevels?: ConfidenceSummary;
  analysisStatus: AnalysisStatus;
  errorMessage?: string;
  isUnlocked: boolean;
  unlockedPackageId?: string;
  reportId?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'expired' | 'failed' | 'refunded';
export type PaymentGateway = 'midtrans' | 'xendit';

export interface PaymentDocument {
  paymentId: string;
  orderId: string;
  userId: string;
  analysisId: string;
  packageId: string;
  packageName: string;
  amount: number;
  discountAmount?: number;
  promoCode?: string | null;
  currency: 'IDR';
  paymentStatus: PaymentStatus;
  paymentGateway: PaymentGateway;
  paymentMethod?: string;
  transactionReference?: string;
  checkoutUrl?: string;
  snapToken?: string;
  webhookVerifiedAt?: string;
  createdAt: string;
  paidAt?: string | null;
}

export interface ReportDocument {
  reportId: string;
  userId: string;
  analysisId: string;
  paymentId: string;
  packageId: string;
  pdfStoragePath?: string;
  reportStatus: 'locked' | 'unlocked' | 'generating_pdf' | 'ready';
  emailedAt?: string | null;
  createdAt: string;
}

export interface PricingPackage {
  packageId: string;
  slug: 'basic' | 'complete' | 'premium';
  packageName: string;
  packageNameEn: string;
  subtitle: string;
  subtitleEn: string;
  price: number;
  originalPrice?: number;
  currency: 'IDR';
  badge?: string;
  badgeEn?: string;
  highlighted?: boolean;
  features: string[];
  featuresEn: string[];
  includedSections: string[];
  includesPdf: boolean;
  includesEmailDelivery: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface PromoCode {
  codeId: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxUses: number;
  usedCount: number;
  minAmount?: number;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface AILogEntry {
  logId: string;
  analysisId: string;
  userId: string;
  model: string;
  status: 'success' | 'needs_better_photo' | 'failed';
  durationMs: number;
  errorMessage?: string;
  createdAt: string;
}

export interface SiteContentConfig {
  heroHeadlineId: string;
  heroSubheadlineId: string;
  heroHeadlineEn: string;
  heroSubheadlineEn: string;
  announcementBanner?: string;
  updatedAt: string;
}
