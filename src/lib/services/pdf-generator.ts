import { PDFDocument, StandardFonts, rgb, type PDFPage, type PDFFont } from 'pdf-lib';
import type { AIAnalysisResult, ConfidenceSummary, ColorSwatch } from '@/types/persona';

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '').trim();
  const valid = /^[0-9a-fA-F]{6}$/.test(clean) ? clean : '493A34';
  const r = parseInt(valid.slice(0, 2), 16) / 255;
  const g = parseInt(valid.slice(2, 4), 16) / 255;
  const b = parseInt(valid.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

const BRAND = {
  ivory: rgb(248 / 255, 245 / 255, 240 / 255),
  beige: rgb(233 / 255, 223 / 255, 210 / 255),
  nude: rgb(216 / 255, 185 / 255, 173 / 255),
  espresso: rgb(73 / 255, 58 / 255, 52 / 255),
  espressoDeep: rgb(52 / 255, 40 / 255, 36 / 255),
  charcoal: rgb(41 / 255, 41 / 255, 41 / 255),
  muted: rgb(110 / 255, 98 / 255, 91 / 255),
  white: rgb(1, 1, 1),
};

function sanitizeText(str: string): string {
  // pdf-lib StandardFonts (WinAnsi) safely supports Latin-1 characters
  return str
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

function wrapText(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  const clean = sanitizeText(text);
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawPageBackdrop(page: PDFPage, serif: PDFFont, sans: PDFFont, pageNum: number) {
  const { width, height } = page.getSize();
  page.drawRectangle({ x: 0, y: 0, width, height, color: BRAND.ivory });

  // Editorial header line
  page.drawText('PERSONA  |  PERSONAL COLOR & STYLE DOSSIER', {
    x: 48,
    y: height - 36,
    size: 7.5,
    font: sans,
    color: BRAND.muted,
  });
  page.drawLine({
    start: { x: 48, y: height - 46 },
    end: { x: width - 48, y: height - 46 },
    thickness: 0.6,
    color: BRAND.nude,
  });

  // Footer
  page.drawLine({
    start: { x: 48, y: 42 },
    end: { x: width - 48, y: 42 },
    thickness: 0.5,
    color: BRAND.beige,
  });
  page.drawText('Discover Your Colors. Define Your Style.', {
    x: 48,
    y: 26,
    size: 7.5,
    font: serif,
    color: BRAND.muted,
  });
  page.drawText(`Halaman ${pageNum}`, {
    x: width - 98,
    y: 26,
    size: 7.5,
    font: sans,
    color: BRAND.muted,
  });
}

function drawSwatchRow(
  page: PDFPage,
  swatches: ColorSwatch[],
  startX: number,
  startY: number,
  sans: PDFFont,
  columns = 4
): number {
  const gap = 12;
  const cardW = (page.getWidth() - startX * 2 - gap * (columns - 1)) / columns;
  const cardH = 56;
  let y = startY;

  swatches.forEach((swatch, idx) => {
    const col = idx % columns;
    const row = Math.floor(idx / columns);
    const x = startX + col * (cardW + gap);
    const curY = startY - row * (cardH + 10);

    page.drawRectangle({
      x,
      y: curY - cardH,
      width: cardW,
      height: cardH,
      color: BRAND.white,
      borderColor: BRAND.beige,
      borderWidth: 0.8,
    });
    page.drawRectangle({
      x,
      y: curY - 28,
      width: cardW,
      height: 28,
      color: hexToRgb(swatch.hex),
    });
    page.drawText(sanitizeText(swatch.name).slice(0, 20), {
      x: x + 6,
      y: curY - 40,
      size: 7.5,
      font: sans,
      color: BRAND.charcoal,
    });
    page.drawText(swatch.hex.toUpperCase(), {
      x: x + 6,
      y: curY - 50,
      size: 6.5,
      font: sans,
      color: BRAND.muted,
    });

    y = curY - cardH - 12;
  });

  return y;
}

export async function generatePersonaPdfReport(params: {
  clientName: string;
  analysisDate: string;
  packageName: string;
  analysis: AIAnalysisResult;
  confidence?: ConfidenceSummary;
}): Promise<Uint8Array> {
  const { clientName, analysisDate, packageName, analysis, confidence } = params;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`PERSONA Style Dossier - ${sanitizeText(clientName)}`);
  pdfDoc.setAuthor('PERSONA Atelier');

  const serif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const A4: [number, number] = [595.28, 841.89];

  // ===================== PAGE 1: EDITORIAL COVER =====================
  const cover = pdfDoc.addPage(A4);
  const { width, height } = cover.getSize();
  cover.drawRectangle({ x: 0, y: 0, width, height, color: BRAND.espressoDeep });

  // Inner warm ivory editorial card
  cover.drawRectangle({
    x: 42,
    y: 42,
    width: width - 84,
    height: height - 84,
    color: BRAND.ivory,
  });

  cover.drawText('PERSONA', {
    x: 74,
    y: height - 115,
    size: 32,
    font: serif,
    color: BRAND.espresso,
  });
  cover.drawText('DISCOVER YOUR COLORS. DEFINE YOUR STYLE.', {
    x: 74,
    y: height - 136,
    size: 8.5,
    font: sans,
    color: BRAND.muted,
  });

  cover.drawLine({
    start: { x: 74, y: height - 160 },
    end: { x: 180, y: height - 160 },
    thickness: 1.2,
    color: BRAND.nude,
  });

  cover.drawText('LAPORAN ANALISIS WARNA & GAYA PERSONAL', {
    x: 74,
    y: height - 230,
    size: 9.5,
    font: sansBold,
    color: BRAND.muted,
  });
  cover.drawText(sanitizeText(clientName), {
    x: 74,
    y: height - 275,
    size: 36,
    font: serifBold,
    color: BRAND.espresso,
  });
  cover.drawText(sanitizeText(analysis.personalColor.subcategory), {
    x: 74,
    y: height - 310,
    size: 20,
    font: serifItalic,
    color: BRAND.muted,
  });

  // Palette ribbon on cover
  const ribbonSwatches = analysis.personalColor.fullPalette.slice(0, 8);
  const ribbonW = (width - 148) / ribbonSwatches.length;
  ribbonSwatches.forEach((sw, i) => {
    cover.drawRectangle({
      x: 74 + i * ribbonW,
      y: height - 375,
      width: ribbonW - 4,
      height: 36,
      color: hexToRgb(sw.hex),
    });
  });

  // Archetype & Intro block
  cover.drawText(sanitizeText(analysis.personalStyleProfile.archetypeTitle), {
    x: 74,
    y: height - 435,
    size: 16,
    font: serifBold,
    color: BRAND.espresso,
  });

  let introY = height - 462;
  for (const line of wrapText(analysis.personalIntroduction, sans, 10, width - 148)) {
    cover.drawText(line, { x: 74, y: introY, size: 10, font: sans, color: BRAND.charcoal });
    introY -= 16;
  }

  // Metadata Box
  cover.drawRectangle({
    x: 74,
    y: 120,
    width: width - 148,
    height: 92,
    color: BRAND.beige,
  });
  cover.drawText(`Tanggal Analisis: ${sanitizeText(analysisDate)}`, {
    x: 90,
    y: 186,
    size: 9,
    font: sansBold,
    color: BRAND.espresso,
  });
  cover.drawText(`Paket Dossier: ${sanitizeText(packageName)}`, {
    x: 90,
    y: 169,
    size: 9,
    font: sans,
    color: BRAND.charcoal,
  });
  cover.drawText(
    `Tingkat Keyakinan AI: ${(confidence?.overall || 'moderate').toUpperCase()}  |  Musim Utama: ${analysis.personalColor.mainSeason}`,
    {
      x: 90,
      y: 152,
      size: 8.5,
      font: sans,
      color: BRAND.muted,
    }
  );
  cover.drawText(
    'Catatan: Hasil adalah panduan gaya personal berbasis AI; pencahayaan dan kamera memengaruhi estimasi visual.',
    {
      x: 90,
      y: 134,
      size: 7.5,
      font: sans,
      color: BRAND.muted,
    }
  );

  // ===================== PAGE 2: PERSONAL COLOR & PALETTE =====================
  const page2 = pdfDoc.addPage(A4);
  drawPageBackdrop(page2, serifItalic, sans, 2);

  let y = height - 80;
  page2.drawText('01. ANALISIS WARNA PERSONAL', {
    x: 48,
    y,
    size: 9,
    font: sansBold,
    color: BRAND.muted,
  });
  y -= 26;
  page2.drawText(
    `${sanitizeText(analysis.personalColor.subcategory)} (${analysis.personalColor.undertone.toUpperCase()} UNDERTONE)`,
    {
      x: 48,
      y,
      size: 20,
      font: serifBold,
      color: BRAND.espresso,
    }
  );
  y -= 20;

  for (const line of wrapText(analysis.personalColor.explanation, sans, 9.5, width - 96)) {
    page2.drawText(line, { x: 48, y, size: 9.5, font: sans, color: BRAND.charcoal });
    y -= 14;
  }

  y -= 12;
  page2.drawText('PALET 12 WARNA PERSONAL ANDA', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 12;
  y = drawSwatchRow(page2, analysis.personalColor.fullPalette.slice(0, 12), 48, y, sans, 4);

  y -= 8;
  page2.drawText('WARNA NETRAL ANDALAN', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 12;
  y = drawSwatchRow(page2, analysis.personalColor.recommendedNeutrals.slice(0, 4), 48, y, sans, 4);

  y -= 8;
  page2.drawText('WARNA YANG SEBAIKNYA DIHINDARI DEKAT WAJAH', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 12;
  y = drawSwatchRow(page2, analysis.personalColor.colorsToAvoid.slice(0, 4), 48, y, sans, 4);

  y -= 10;
  page2.drawText('PERHIASAN & WARNA RAMBUT TERBAIK', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 15;
  const jewelryLine = `Perhiasan: ${analysis.personalColor.bestJewelryColors.join(', ')}`;
  for (const line of wrapText(jewelryLine, sans, 9, width - 96)) {
    page2.drawText(line, { x: 48, y, size: 9, font: sans, color: BRAND.charcoal });
    y -= 13;
  }

  // ===================== PAGE 3: BODY & FACE ARCHITECTURE =====================
  const page3 = pdfDoc.addPage(A4);
  drawPageBackdrop(page3, serifItalic, sans, 3);

  y = height - 80;
  page3.drawText('02. ANALISIS BENTUK TUBUH & PROPORSI', {
    x: 48,
    y,
    size: 9,
    font: sansBold,
    color: BRAND.muted,
  });
  y -= 24;
  page3.drawText(`Estimasi Kategori: ${sanitizeText(analysis.bodyShape.estimatedCategory)}`, {
    x: 48,
    y,
    size: 19,
    font: serifBold,
    color: BRAND.espresso,
  });
  y -= 18;

  for (const line of wrapText(analysis.bodyShape.proportionsExplanation, sans, 9.5, width - 96)) {
    page3.drawText(line, { x: 48, y, size: 9.5, font: sans, color: BRAND.charcoal });
    y -= 14;
  }

  const bodyGroups = [
    { label: 'Atasan Terbaik', list: analysis.bodyShape.recommendedTops },
    { label: 'Bawahan & Rok', list: analysis.bodyShape.recommendedBottoms },
    { label: 'Dress & Terusan', list: analysis.bodyShape.recommendedDresses },
    { label: 'Jaket & Blazer', list: analysis.bodyShape.recommendedJackets },
  ];

  y -= 8;
  for (const g of bodyGroups) {
    page3.drawText(g.label.toUpperCase(), {
      x: 48,
      y,
      size: 8,
      font: sansBold,
      color: BRAND.espresso,
    });
    y -= 13;
    for (const item of g.list.slice(0, 2)) {
      for (const line of wrapText(`- ${item}`, sans, 8.8, width - 104)) {
        page3.drawText(line, { x: 54, y, size: 8.8, font: sans, color: BRAND.charcoal });
        y -= 12.5;
      }
    }
    y -= 5;
  }

  y -= 12;
  page3.drawLine({
    start: { x: 48, y },
    end: { x: width - 48, y },
    thickness: 0.6,
    color: BRAND.nude,
  });
  y -= 22;

  page3.drawText('03. ANALISIS BENTUK WAJAH & HAIR STYLING', {
    x: 48,
    y,
    size: 9,
    font: sansBold,
    color: BRAND.muted,
  });
  y -= 22;
  page3.drawText(`Estimasi Wajah: ${sanitizeText(analysis.faceShape.estimatedCategory)}`, {
    x: 48,
    y,
    size: 19,
    font: serifBold,
    color: BRAND.espresso,
  });
  y -= 18;
  for (const line of wrapText(analysis.faceShape.explanation, sans, 9.5, width - 96)) {
    page3.drawText(line, { x: 48, y, size: 9.5, font: sans, color: BRAND.charcoal });
    y -= 14;
  }

  const faceLines = [
    `Gaya Rambut: ${analysis.faceShape.recommendedHairstyles.slice(0, 2).join('; ')}`,
    `Rekomendasi Poni: ${analysis.faceShape.recommendedBangs.slice(0, 2).join('; ')}`,
    `Bingkai Kacamata: ${analysis.faceShape.recommendedGlasses.slice(0, 2).join('; ')}`,
    `Anting & Alis: ${analysis.faceShape.recommendedEarrings.slice(0, 2).join('; ')} | ${analysis.faceShape.eyebrowRecommendations[0] || ''}`,
  ];
  y -= 6;
  for (const fl of faceLines) {
    for (const line of wrapText(fl, sans, 8.8, width - 96)) {
      if (y < 68) break;
      page3.drawText(line, { x: 48, y, size: 8.8, font: sans, color: BRAND.charcoal });
      y -= 13;
    }
    y -= 4;
  }

  // ===================== PAGE 4: MAKEUP PALETTE =====================
  const page4 = pdfDoc.addPage(A4);
  drawPageBackdrop(page4, serifItalic, sans, 4);

  y = height - 80;
  page4.drawText('04. REKOMENDASI MAKEUP PERSONAL', {
    x: 48,
    y,
    size: 9,
    font: sansBold,
    color: BRAND.muted,
  });
  y -= 24;
  page4.drawText('Palet Pigmen Harian & Acara Malam', {
    x: 48,
    y,
    size: 20,
    font: serifBold,
    color: BRAND.espresso,
  });
  y -= 20;

  for (const line of wrapText(
    `Undertone Foundation: ${analysis.makeup.foundationUndertone}`,
    sans,
    9.5,
    width - 96
  )) {
    page4.drawText(line, { x: 48, y, size: 9.5, font: sans, color: BRAND.charcoal });
    y -= 14;
  }

  y -= 12;
  page4.drawText('WARNA LIPSTIK TERBAIK', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 12;
  y = drawSwatchRow(page4, analysis.makeup.lipstickColors.slice(0, 4), 48, y, sans, 4);

  y -= 8;
  page4.drawText('WARNA BLUSH & EYESHADOW', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 12;
  y = drawSwatchRow(
    page4,
    [...analysis.makeup.blushColors.slice(0, 2), ...analysis.makeup.eyeshadowColors.slice(0, 2)],
    48,
    y,
    sans,
    4
  );

  y -= 12;
  page4.drawText('DAILY MAKEUP LOOK', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 14;
  for (const line of wrapText(analysis.makeup.dailyMakeupLook, sans, 9.2, width - 96)) {
    page4.drawText(line, { x: 48, y, size: 9.2, font: sans, color: BRAND.charcoal });
    y -= 13.5;
  }

  y -= 10;
  page4.drawText('EVENING MAKEUP LOOK', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 14;
  for (const line of wrapText(analysis.makeup.eveningMakeupLook, sans, 9.2, width - 96)) {
    page4.drawText(line, { x: 48, y, size: 9.2, font: sans, color: BRAND.charcoal });
    y -= 13.5;
  }

  y -= 10;
  page4.drawText('KONTUR & EYELINER', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 14;
  for (const line of wrapText(
    `${analysis.makeup.contourRecommendations} ${analysis.makeup.eyelinerSuggestions.join(' ')}`,
    sans,
    9,
    width - 96
  )) {
    if (y < 60) break;
    page4.drawText(line, { x: 48, y, size: 9, font: sans, color: BRAND.charcoal });
    y -= 13;
  }

  // ===================== PAGE 5: 10 OUTFIT COMBINATIONS & STYLE PROFILE =====================
  const page5 = pdfDoc.addPage(A4);
  drawPageBackdrop(page5, serifItalic, sans, 5);

  y = height - 80;
  page5.drawText('05. KOMBINASI OUTFIT & IDENTITAS GAYA PERSONAL', {
    x: 48,
    y,
    size: 9,
    font: sansBold,
    color: BRAND.muted,
  });
  y -= 24;
  page5.drawText(sanitizeText(analysis.personalStyleProfile.archetypeTitle), {
    x: 48,
    y,
    size: 20,
    font: serifBold,
    color: BRAND.espresso,
  });
  y -= 18;
  for (const line of wrapText(analysis.personalStyleProfile.summary, sans, 9.2, width - 96)) {
    page5.drawText(line, { x: 48, y, size: 9.2, font: sans, color: BRAND.charcoal });
    y -= 13.5;
  }

  y -= 10;
  page5.drawText('10 KOMBINASI OUTFIT TERKURASI', {
    x: 48,
    y,
    size: 8.5,
    font: sansBold,
    color: BRAND.espresso,
  });
  y -= 16;

  let currentPage = page5;
  let pageCount = 5;

  for (const [idx, outfit] of analysis.fashion.outfitCombinations.slice(0, 10).entries()) {
    if (y < 115) {
      pageCount += 1;
      currentPage = pdfDoc.addPage(A4);
      drawPageBackdrop(currentPage, serifItalic, sans, pageCount);
      y = height - 82;
    }

    currentPage.drawText(
      `${idx + 1}. ${sanitizeText(outfit.title)}  [${outfit.occasion.toUpperCase()}]`,
      {
        x: 48,
        y,
        size: 9.5,
        font: sansBold,
        color: BRAND.espresso,
      }
    );

    // Draw mini palette swatches for the outfit
    outfit.paletteHexes.slice(0, 4).forEach((hex, sIdx) => {
      currentPage.drawRectangle({
        x: width - 48 - (4 - sIdx) * 14,
        y: y - 1,
        width: 10,
        height: 10,
        color: hexToRgb(hex),
      });
    });

    y -= 13;
    const recipe = `${outfit.top} + ${outfit.bottomOrDress}${outfit.outerwear ? ` + ${outfit.outerwear}` : ''} | ${outfit.footwear}`;
    for (const line of wrapText(recipe, sans, 8.5, width - 96)) {
      currentPage.drawText(line, { x: 56, y, size: 8.5, font: sans, color: BRAND.charcoal });
      y -= 12;
    }
    y -= 6;
  }

  return pdfDoc.save();
}
