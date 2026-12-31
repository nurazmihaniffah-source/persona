import { NextResponse } from 'next/server';
import { z } from 'zod';

export const maxDuration = 60;
import {
  isFirebaseAdminConfigured,
  checkRateLimit,
} from '@/lib/firebase/admin';
import { runGeminiQuickColorOnly } from '@/lib/services/gemini-analyzer';
import { isLocalDevMockAllowed } from '@/lib/dev/local-dev-store';
import { SAMPLE_EDITORIAL_ANALYSIS } from '@/lib/data/sample-report';
import type { QuickColorTeaserResult } from '@/types/persona';

const quickColorRequestSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']),
  base64Data: z.string().min(100),
});

export async function POST(req: Request) {
  try {
    let body: unknown = null;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Data foto tidak valid atau terlalu besar. Coba pilih foto lain.' },
        { status: 400 }
      );
    }

    const parsed = quickColorRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Mohon unggah 1 foto wajah berhijab (JPG, PNG, atau WEBP).' },
        { status: 400 }
      );
    }

    // Best-effort IP-based rate limiting when Firestore is ready (never block free check on DB init errors)
    if (isFirebaseAdminConfigured()) {
      try {
        const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'guest';
        const rl = await checkRateLimit(`quick_color_${ip}`, 20, 60 * 60 * 1000);
        if (!rl.allowed) {
          return NextResponse.json(
            { error: `Batas cek warna gratis tercapai. Coba lagi dalam ${rl.retryAfterSec} detik.` },
            { status: 429 }
          );
        }
      } catch (rlErr) {
        console.warn('Quick color rate limit skipped:', rlErr);
      }
    }

    const hasGeminiKey = Boolean(
      process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('your-')
    );

    if (!hasGeminiKey && isLocalDevMockAllowed()) {
      // Clearly labeled localhost dev teaser — ONLY returns Personal Color!
      const pc = SAMPLE_EDITORIAL_ANALYSIS.personalColor;
      const teaser: QuickColorTeaserResult = {
        mainSeason: pc.mainSeason,
        subcategory: pc.subcategory,
        undertone: pc.undertone,
        skinDepth: pc.skinDepth,
        contrastLevel: pc.contrastLevel,
        shortSummary:
          '[SIMULASI DEV LOKAL] Estimasi awal menunjukkan harmoni Soft Autumn dengan undertone hangat lembut. Daftar Member untuk membuka palet lengkap 12 warna + warna hijab HEX, gaya lipatan hijab sesuai bentuk wajah, makeup, 10+ outfit modest, dan PDF editorial.',
        previewSwatches: pc.fullPalette.slice(0, 4),
        lightingNotes:
          '[DEV MODE LOKAL] Simulasi pembacaan warna aktif karena GEMINI_API_KEY belum diisi di .env.local.',
        confidence: 'high',
        needsBetterPhoto: false,
      };
      return NextResponse.json({ result: teaser, devSimulated: true });
    }

    const result = (await runGeminiQuickColorOnly(parsed.data)) as QuickColorTeaserResult;
    return NextResponse.json({ result, devSimulated: false });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Gagal menjalankan cek personal color. Pastikan GEMINI_API_KEY aktif.',
      },
      { status: 500 }
    );
  }
}
