import { GoogleGenAI, Type, type Schema } from '@google/genai';
import type {
  AIAnalysisResult,
  ConfidenceSummary,
  QuestionnaireData,
} from '@/types/persona';

export interface ImageInputPart {
  slot: string;
  mimeType: string;
  base64Data: string;
}

export interface GeminiAnalysisOutput {
  confidenceLevels: ConfidenceSummary;
  aiAnalysis?: AIAnalysisResult;
  previewTeaser?: {
    mainSeasonHint: string;
    undertoneDirection: string;
    bodyProportionReady: boolean;
    faceShapeReady: boolean;
    outfitCount: number;
    palettePreviewHexes: string[];
  };
}

const colorSwatchSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    hex: { type: Type.STRING, description: 'Valid 7-character HEX color code e.g. #B86B52' },
    usageNote: { type: Type.STRING },
  },
  required: ['name', 'hex'],
};

const analysisResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    confidenceLevels: {
      type: Type.OBJECT,
      properties: {
        overall: { type: Type.STRING, enum: ['high', 'moderate', 'low'] },
        personalColor: { type: Type.STRING, enum: ['high', 'moderate', 'low'] },
        bodyShape: { type: Type.STRING, enum: ['high', 'moderate', 'low'] },
        faceShape: { type: Type.STRING, enum: ['high', 'moderate', 'low'] },
        lightingNotes: { type: Type.STRING },
        imageQualityIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
        needsBetterPhoto: { type: Type.BOOLEAN },
        betterPhotoGuidance: { type: Type.STRING },
      },
      required: [
        'overall',
        'personalColor',
        'bodyShape',
        'faceShape',
        'lightingNotes',
        'imageQualityIssues',
        'needsBetterPhoto',
      ],
    },
    aiAnalysis: {
      type: Type.OBJECT,
      properties: {
        personalIntroduction: { type: Type.STRING },
        methodologyNote: { type: Type.STRING },
        visualVsQuestionnaireDistinction: {
          type: Type.OBJECT,
          properties: {
            visualObservations: { type: Type.ARRAY, items: { type: Type.STRING } },
            questionnaireInputs: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['visualObservations', 'questionnaireInputs'],
        },
        personalColor: {
          type: Type.OBJECT,
          properties: {
            undertone: { type: Type.STRING, enum: ['warm', 'cool', 'neutral'] },
            skinDepth: { type: Type.STRING, enum: ['fair', 'light', 'medium', 'tan', 'deep'] },
            contrastLevel: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
            saturationPreference: {
              type: Type.STRING,
              enum: ['muted', 'soft', 'balanced', 'clear_bright', 'rich_deep'],
            },
            mainSeason: { type: Type.STRING, enum: ['Spring', 'Summer', 'Autumn', 'Winter'] },
            subcategory: {
              type: Type.STRING,
              enum: [
                'Light Spring',
                'Warm Spring',
                'Bright Spring',
                'Light Summer',
                'Cool Summer',
                'Soft Summer',
                'Soft Autumn',
                'Warm Autumn',
                'Deep Autumn',
                'Bright Winter',
                'Cool Winter',
                'Deep Winter',
              ],
            },
            explanation: { type: Type.STRING },
            bestColors: { type: Type.ARRAY, items: colorSwatchSchema },
            colorsToAvoid: { type: Type.ARRAY, items: colorSwatchSchema },
            recommendedNeutrals: { type: Type.ARRAY, items: colorSwatchSchema },
            bestJewelryColors: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedHairColors: { type: Type.ARRAY, items: colorSwatchSchema },
            fullPalette: { type: Type.ARRAY, items: colorSwatchSchema },
          },
          required: [
            'undertone',
            'skinDepth',
            'contrastLevel',
            'saturationPreference',
            'mainSeason',
            'subcategory',
            'explanation',
            'bestColors',
            'colorsToAvoid',
            'recommendedNeutrals',
            'bestJewelryColors',
            'suggestedHairColors',
            'fullPalette',
          ],
        },
        bodyShape: {
          type: Type.OBJECT,
          properties: {
            estimatedCategory: {
              type: Type.STRING,
              enum: ['Hourglass', 'Pear', 'Apple', 'Rectangle', 'Inverted Triangle'],
            },
            proportionsExplanation: { type: Type.STRING },
            complementaryCuts: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedTops: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedBottoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedDresses: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedJackets: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedSilhouettes: { type: Type.ARRAY, items: { type: Type.STRING } },
            stylingSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'estimatedCategory',
            'proportionsExplanation',
            'complementaryCuts',
            'recommendedTops',
            'recommendedBottoms',
            'recommendedDresses',
            'recommendedJackets',
            'recommendedSilhouettes',
            'stylingSuggestions',
          ],
        },
        faceShape: {
          type: Type.OBJECT,
          properties: {
            estimatedCategory: {
              type: Type.STRING,
              enum: ['Oval', 'Round', 'Square', 'Heart', 'Diamond', 'Oblong'],
            },
            explanation: { type: Type.STRING },
            recommendedHairstyles: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedHaircuts: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedBangs: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedGlasses: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedEarrings: { type: Type.ARRAY, items: { type: Type.STRING } },
            eyebrowRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'estimatedCategory',
            'explanation',
            'recommendedHairstyles',
            'recommendedHaircuts',
            'recommendedBangs',
            'recommendedGlasses',
            'recommendedEarrings',
            'eyebrowRecommendations',
          ],
        },
        makeup: {
          type: Type.OBJECT,
          properties: {
            foundationUndertone: { type: Type.STRING },
            blushColors: { type: Type.ARRAY, items: colorSwatchSchema },
            lipstickColors: { type: Type.ARRAY, items: colorSwatchSchema },
            eyeshadowColors: { type: Type.ARRAY, items: colorSwatchSchema },
            eyelinerSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            highlighterShades: { type: Type.ARRAY, items: colorSwatchSchema },
            contourRecommendations: { type: Type.STRING },
            dailyMakeupLook: { type: Type.STRING },
            eveningMakeupLook: { type: Type.STRING },
          },
          required: [
            'foundationUndertone',
            'blushColors',
            'lipstickColors',
            'eyeshadowColors',
            'eyelinerSuggestions',
            'highlighterShades',
            'contourRecommendations',
            'dailyMakeupLook',
            'eveningMakeupLook',
          ],
        },
        fashion: {
          type: Type.OBJECT,
          properties: {
            bestClothingColors: { type: Type.ARRAY, items: colorSwatchSchema },
            recommendedSilhouettes: { type: Type.ARRAY, items: { type: Type.STRING } },
            fabricCharacteristics: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedPatterns: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedAccessories: { type: Type.ARRAY, items: { type: Type.STRING } },
            workOutfits: { type: Type.ARRAY, items: { type: Type.STRING } },
            casualOutfits: { type: Type.ARRAY, items: { type: Type.STRING } },
            formalOutfits: { type: Type.ARRAY, items: { type: Type.STRING } },
            weekendOutfits: { type: Type.ARRAY, items: { type: Type.STRING } },
            outfitCombinations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  occasion: { type: Type.STRING, enum: ['Work', 'Casual', 'Formal', 'Weekend'] },
                  top: { type: Type.STRING },
                  bottomOrDress: { type: Type.STRING },
                  outerwear: { type: Type.STRING },
                  footwear: { type: Type.STRING },
                  accessories: { type: Type.STRING },
                  paletteHexes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  stylingNote: { type: Type.STRING },
                },
                required: [
                  'title',
                  'occasion',
                  'top',
                  'bottomOrDress',
                  'footwear',
                  'accessories',
                  'paletteHexes',
                  'stylingNote',
                ],
              },
            },
          },
          required: [
            'bestClothingColors',
            'recommendedSilhouettes',
            'fabricCharacteristics',
            'recommendedPatterns',
            'recommendedAccessories',
            'workOutfits',
            'casualOutfits',
            'formalOutfits',
            'weekendOutfits',
            'outfitCombinations',
          ],
        },
        personalStyleProfile: {
          type: Type.OBJECT,
          properties: {
            archetypeTitle: { type: Type.STRING },
            tagline: { type: Type.STRING },
            summary: { type: Type.STRING },
            keyWardrobePillars: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionableNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'archetypeTitle',
            'tagline',
            'summary',
            'keyWardrobePillars',
            'actionableNextSteps',
          ],
        },
      },
      required: [
        'personalIntroduction',
        'methodologyNote',
        'visualVsQuestionnaireDistinction',
        'personalColor',
        'bodyShape',
        'faceShape',
        'makeup',
        'fashion',
        'personalStyleProfile',
      ],
    },
  },
  required: ['confidenceLevels'],
};

const SYSTEM_INSTRUCTION = `
Anda adalah Senior Personal Color Analyst, Luxury Fashion Stylist, dan Beauty Consultant di PERSONA Atelier.
Tugas Anda adalah menganalisis foto klien bersama data kuesioner untuk menghasilkan dossier gaya personal berbahasa Indonesia yang elegan, hangat, berkelas majalah editorial, dan sangat aplikatif.

ATURAN WAJIB DAN ETIKA AI (TIDAK BOLEH DILANGGAR):
1. JANGAN PERNAH mengklaim bahwa estimasi visual bersifat definitif secara ilmiah atau mutlak. Selalu jelaskan bahwa pencahayaan, kamera, riasan, filter, dan kualitas gambar memengaruhi persepsi warna dan proporsi.
2. Selalu sertakan tingkat keyakinan (high / moderate / low) secara jujur di confidenceLevels.
3. Jika foto wajah terlalu gelap, buram, terkena filter warna kuat, wajah tertutup, atau tidak layak dianalisis, setel confidenceLevels.needsBetterPhoto = true dan tulis saran spesifik di betterPhotoGuidance.
4. Bedakan dengan jelas antara observasi visual dari foto (visualObservations) dan informasi yang berasal dari jawaban kuesioner (questionnaireInputs).
5. JANGAN PERNAH mengarang angka ukuran tubuh presisi (seperti lingkar dada/pinggang/pinggul dalam cm) dari foto.
6. JANGAN PERNAH mengasumsikan bentuk tubuh hanya dari berat badan. Evaluasi proporsi bahu, pinggang, dan pinggul secara penuh hormat dan positif.
7. JANGAN merekomendasikan merek atau produk kosmetik spesifik (hanya rekomendasikan undertone, kategori warna, tekstur, dan kode HEX).
8. Sediakan tepat minimal 10 kombinasi outfit (outfitCombinations) yang mencakup Work, Casual, Formal, dan Weekend.
9. Sediakan tepat 12 warna di fullPalette, minimal 6 warna di bestColors, 4 di colorsToAvoid, dan 4 di recommendedNeutrals, semuanya dengan kode HEX valid (#RRGGBB).
10. Tulis seluruh narasi dalam Bahasa Indonesia yang halus, sopan, modern, dan membesarkan hati. Istilah fashion/warna internasional standar (seperti Soft Autumn, Hourglass, Oval, V-neck, HEX) boleh dipertahankan.
`;

export async function runGeminiPersonalAnalysis(
  images: ImageInputPart[],
  questionnaire: QuestionnaireData
): Promise<GeminiAnalysisOutput> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.startsWith('your-')) {
    throw new Error(
      'GEMINI_API_KEY belum dikonfigurasi pada server. Tambahkan kunci Google Gemini API yang valid pada environment variable server.'
    );
  }

  if (images.length === 0) {
    throw new Error('Minimal satu foto wajah dan satu foto tubuh diperlukan untuk analisis AI.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const parts: Array<
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  > = [];

  for (const img of images) {
    parts.push({ text: `Foto slot: ${img.slot}` });
    parts.push({
      inlineData: {
        mimeType: img.mimeType,
        data: img.base64Data,
      },
    });
  }

  parts.push({
    text: `Data Kuesioner Klien (JSON):\n${JSON.stringify(questionnaire, null, 2)}\n\nLakukan analisis lengkap dan kembalikan JSON sesuai skema.`,
  });

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: 'user', parts }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseSchema: analysisResponseSchema,
      temperature: 0.4,
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error('Gemini API mengembalikan respons kosong.');
  }

  const parsed = JSON.parse(rawText) as {
    confidenceLevels: ConfidenceSummary;
    aiAnalysis?: AIAnalysisResult;
  };

  if (parsed.confidenceLevels.needsBetterPhoto || !parsed.aiAnalysis) {
    return {
      confidenceLevels: parsed.confidenceLevels,
    };
  }

  const previewTeaser = {
    mainSeasonHint: parsed.aiAnalysis.personalColor.mainSeason,
    undertoneDirection: parsed.aiAnalysis.personalColor.undertone,
    bodyProportionReady: true,
    faceShapeReady: true,
    outfitCount: parsed.aiAnalysis.fashion.outfitCombinations.length,
    palettePreviewHexes: parsed.aiAnalysis.personalColor.fullPalette
      .slice(0, 6)
      .map((s) => s.hex),
  };

  return {
    confidenceLevels: parsed.confidenceLevels,
    aiAnalysis: parsed.aiAnalysis,
    previewTeaser,
  };
}
