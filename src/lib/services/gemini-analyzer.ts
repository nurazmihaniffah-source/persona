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
    faceAndHijabReady: boolean;
    modestStyleReady: boolean;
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
        faceShape: { type: Type.STRING, enum: ['high', 'moderate', 'low'] },
        lightingNotes: { type: Type.STRING },
        imageQualityIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
        needsBetterPhoto: { type: Type.BOOLEAN },
        betterPhotoGuidance: { type: Type.STRING },
      },
      required: [
        'overall',
        'personalColor',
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
            suggestedHijabColors: { type: Type.ARRAY, items: colorSwatchSchema },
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
            'suggestedHijabColors',
            'fullPalette',
          ],
        },
        modestWardrobeGuide: {
          type: Type.OBJECT,
          properties: {
            styleDirectionTitle: { type: Type.STRING },
            proportionExplanation: { type: Type.STRING },
            complementaryCuts: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedTopsAndTunics: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedBottomsAndSkirts: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedModestDresses: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedOuterwear: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedSilhouettes: { type: Type.ARRAY, items: { type: Type.STRING } },
            stylingSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'styleDirectionTitle',
            'proportionExplanation',
            'complementaryCuts',
            'recommendedTopsAndTunics',
            'recommendedBottomsAndSkirts',
            'recommendedModestDresses',
            'recommendedOuterwear',
            'recommendedSilhouettes',
            'stylingSuggestions',
          ],
        },
        faceAndHijab: {
          type: Type.OBJECT,
          properties: {
            estimatedCategory: {
              type: Type.STRING,
              enum: ['Oval', 'Round', 'Square', 'Heart', 'Diamond', 'Oblong'],
            },
            explanation: { type: Type.STRING },
            recommendedHijabStyles: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedHijabFabrics: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedInnerCaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedGlasses: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedHijabAccessories: { type: Type.ARRAY, items: { type: Type.STRING } },
            eyebrowRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'estimatedCategory',
            'explanation',
            'recommendedHijabStyles',
            'recommendedHijabFabrics',
            'recommendedInnerCaps',
            'recommendedGlasses',
            'recommendedHijabAccessories',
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
                  hijab: { type: Type.STRING },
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
                  'hijab',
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
        'modestWardrobeGuide',
        'faceAndHijab',
        'makeup',
        'fashion',
        'personalStyleProfile',
      ],
    },
  },
  required: ['confidenceLevels'],
};

const SYSTEM_INSTRUCTION = `
Anda adalah Senior Personal Color Analyst, Modest Fashion & Hijab Stylist, dan Beauty Consultant di PERSONA Atelier yang KHUSUS melayani wanita berhijab / berkerudung.
Tugas Anda adalah menganalisis foto wajah berhijab klien bersama data kuesioner untuk menghasilkan dossier warna, gaya hijab, makeup, dan busana modest berbahasa Indonesia yang elegan, santun, dan aplikatif.

ATURAN WAJIB & ETIKA AI (TIDAK BOLEH DILANGGAR):
1. Platform ini KHUSUS UNTUK WANITA BERHIJAB. JANGAN PERNAH membahas warna rambut, potongan rambut, gaya rambut, poni, atau meminta klien melepas hijab. Gantikan seluruh rekomendasi bingkai wajah dengan gaya lipatan/draping hijab, warna hijab (+ HEX), bahan hijab (voal, pashmina, silk, viscose), ciput/inner, bingkai kacamata, bros/pin hijab, dan bentuk alis.
2. TIDAK ADA FOTO BENTUK TUBUH. JANGAN mengklaim atau menebak bentuk tubuh dari foto. Susun bagian modestWardrobeGuide murni berdasarkan tinggi badan, kenyamanan potongan modest, dan aktivitas harian dari kuesioner (rekomendasi tunik, blus lengan panjang, kulot/palazzo, rok longgar, gamis/abaya, dan outer panjang yang santun).
3. Seluruh 10+ outfitCombinations WAJIB 100% hijab-friendly / modest (lengan panjang, sopan, tertutup, tidak ketat) dan menyertakan kolom "hijab" secara spesifik di setiap kombinasi.
4. JANGAN PERNAH mengklaim estimasi visual bersifat mutlak secara ilmiah. Jelaskan pengaruh pencahayaan, warna kerudung yang dipakai saat foto, kamera, riasan, dan kualitas gambar.
5. Sertakan tingkat keyakinan (high / moderate / low) secara jujur di confidenceLevels. Jika foto wajah terlalu gelap, buram, terkena filter warna kuat, atau wajah tertutup, setel needsBetterPhoto = true dengan saran jelas di betterPhotoGuidance.
6. Bedakan dengan jelas observasi visual dari foto wajah (visualObservations) dengan jawaban kuesioner (questionnaireInputs).
7. JANGAN merekomendasikan merek atau produk kosmetik spesifik — berikan panduan undertone, warna, tekstur, dan kode HEX saja.
8. Sediakan tepat 12 warna di fullPalette, minimal 6 di bestColors, 4 di suggestedHijabColors, 4 di colorsToAvoid, dan 4 di recommendedNeutrals dengan kode HEX valid (#RRGGBB).
9. Tulis seluruh narasi dalam Bahasa Indonesia yang hangat, halus, elegan, dan membesarkan hati.
`;

function createGeminiClient(apiKey: string): GoogleGenAI {
  const cleanKey = apiKey.trim().replace(/^["']|["']$/g, '');
  const isVertexExpressKey =
    cleanKey.startsWith('AQ.') || process.env.GEMINI_USE_VERTEX === 'true';

  if (isVertexExpressKey) {
    return new GoogleGenAI({ vertexai: true, apiKey: cleanKey });
  }
  return new GoogleGenAI({ apiKey: cleanKey });
}

function parseModelJson<T>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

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
    throw new Error('Minimal satu foto wajah berhijab diperlukan untuk analisis AI.');
  }

  const ai = createGeminiClient(apiKey);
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
    text: `Data Kuesioner Klien Berhijab (JSON):\n${JSON.stringify(questionnaire, null, 2)}\n\nLakukan analisis warna personal, gaya hijab sesuai wajah, makeup, dan panduan busana modest lengkap dalam JSON sesuai skema.`,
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

  const parsed = parseModelJson<{
    confidenceLevels: ConfidenceSummary;
    aiAnalysis?: AIAnalysisResult;
  }>(rawText);

  if (parsed.confidenceLevels.needsBetterPhoto || !parsed.aiAnalysis) {
    return {
      confidenceLevels: parsed.confidenceLevels,
    };
  }

  const previewTeaser = {
    mainSeasonHint: parsed.aiAnalysis.personalColor.mainSeason,
    undertoneDirection: parsed.aiAnalysis.personalColor.undertone,
    faceAndHijabReady: true,
    modestStyleReady: true,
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

const quickColorSchema: Schema = {
  type: Type.OBJECT,
  properties: {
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
    undertone: { type: Type.STRING, enum: ['warm', 'cool', 'neutral'] },
    skinDepth: { type: Type.STRING, enum: ['fair', 'light', 'medium', 'tan', 'deep'] },
    contrastLevel: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
    shortSummary: { type: Type.STRING },
    previewSwatches: { type: Type.ARRAY, items: colorSwatchSchema },
    lightingNotes: { type: Type.STRING },
    confidence: { type: Type.STRING, enum: ['high', 'moderate', 'low'] },
    needsBetterPhoto: { type: Type.BOOLEAN },
    betterPhotoGuidance: { type: Type.STRING },
  },
  required: [
    'mainSeason',
    'subcategory',
    'undertone',
    'skinDepth',
    'contrastLevel',
    'shortSummary',
    'previewSwatches',
    'lightingNotes',
    'confidence',
    'needsBetterPhoto',
  ],
};

export async function runGeminiQuickColorOnly(image: {
  mimeType: string;
  base64Data: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.startsWith('your-')) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada server.');
  }

  const ai = createGeminiClient(apiKey);
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: image.mimeType,
              data: image.base64Data,
            },
          },
          {
            text: 'Analisis HANYA Personal Color (musim warna, undertone, kedalaman kulit, kontras, ringkasan singkat 2 kalimat, dan tepat 4 contoh warna previewSwatches) dari 1 foto wajah berhijab ini dalam Bahasa Indonesia. Jangan bahas rambut atau bentuk tubuh.',
          },
        ],
      },
    ],
    config: {
      systemInstruction:
        'Anda adalah Personal Color Analyst khusus wanita berhijab di PERSONA. Berikan estimasi Personal Color secara jujur dengan catatan pencahayaan dan tingkat keyakinan. Kembalikan JSON sesuai skema.',
      responseMimeType: 'application/json',
      responseSchema: quickColorSchema,
      temperature: 0.3,
    },
  });

  if (!response.text) {
    throw new Error('Gemini API mengembalikan respons kosong.');
  }
  return parseModelJson(response.text);
}

