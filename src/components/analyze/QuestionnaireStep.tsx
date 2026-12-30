'use client';

import React from 'react';
import type { QuestionnaireData } from '@/types/persona';

const FASHION_STYLES = [
  'Minimalist',
  'Classic',
  'Elegant',
  'Casual',
  'Feminine',
  'Streetwear',
  'Old Money',
  'Chic',
  'Sporty',
  'Romantic',
];

const DAILY_ACTIVITIES = [
  'Kantor / Korporat',
  'Kreatif / Bisnis Mandiri',
  'Kuliah / Akademik',
  'Kajian / Acara Keluarga & Kondangan',
  'Aktivitas Harian Santai',
  'Olahraga / Wellness',
];

const HIJAB_FABRICS = [
  'Voal Ultrafine (Segiempat)',
  'Pashmina Ceruty Babydoll',
  'Pashmina Viscose / Modal',
  'Silk / Satin Matte',
  'Jersey / Kaos Adem',
  'Khimar Syar’i',
  'Saya tidak tahu',
];

const COLOR_OPTIONS = [
  'Ivory / Krem',
  'Hitam',
  'Cokelat / Earth Tone',
  'Pastel Lembut',
  'Biru Navy',
  'Hijau Olive / Sage',
  'Merah / Berry',
  'Pink / Dusty Rose',
  'Abu-abu',
  'Warna Cerah / Bold',
  'Saya tidak tahu',
];

const MAKEUP_CONCERNS = [
  'Foundation sering terlihat abu-abu atau terlalu kuning',
  'Bingung memilih warna lipstik yang mencerahkan wajah saat berhijab',
  'Makeup atau lipstik mudah menempel/transfer ke pinggiran hijab',
  'Ingin riasan cepat, segar & tahan lama untuk iklim tropis',
  'Tidak ada kendala khusus / jarang memakai makeup',
];

const STYLE_GOALS = [
  'Menemukan palet warna hijab & baju terbaik agar wajah lebih cerah',
  'Menentukan gaya lipatan hijab, bahan & kacamata paling pas untuk bentuk wajah',
  'Membangun capsule wardrobe modest yang rapi & mudah dipadupadankan',
  'Meningkatkan kepercayaan diri untuk kerja, rapat & acara formal',
  'Menghemat belanja dengan berhenti membeli warna hijab/baju yang salah',
  'Menemukan warna riasan natural yang selaras dengan hijab harian',
];

interface QuestionnaireStepProps {
  sectionIndex: number; // 0..4 corresponding to Sections A..E
  data: QuestionnaireData;
  onChange: (next: QuestionnaireData) => void;
}

export function QuestionnaireStep({ sectionIndex, data, onChange }: QuestionnaireStepProps) {
  const toggleMulti = (list: string[], value: string) =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  if (sectionIndex === 0) {
    // SECTION A — PERSONAL INFORMATION
    return (
      <div className="surface-paper rounded-3xl p-7 sm:p-9">
        <p className="editorial-kicker">BAGIAN A · INFORMASI PERSONAL</p>
        <h2 className="mt-2 font-editorial text-3xl text-espresso">Kenalan Singkat dengan Anda</h2>
        <p className="mt-2 text-sm text-muted">
          Informasi dasar ini membantu mempersonalisasi sampul laporan PDF dan panjang potongan
          busana modest (tunik, rok, gamis, outer) — tanpa perlu foto bentuk tubuh.
        </p>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-espresso">Nama Lengkap *</label>
            <input
              type="text"
              required
              value={data.personalInfo.fullName}
              onChange={(e) =>
                onChange({
                  ...data,
                  personalInfo: { ...data.personalInfo, fullName: e.target.value },
                })
              }
              placeholder="Nama untuk sampul laporan"
              className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">Alamat Email *</label>
            <input
              type="email"
              required
              value={data.personalInfo.email}
              onChange={(e) =>
                onChange({
                  ...data,
                  personalInfo: { ...data.personalInfo, email: e.target.value },
                })
              }
              placeholder="nama@email.com"
              className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">Rentang Usia *</label>
            <select
              value={data.personalInfo.ageRange}
              onChange={(e) =>
                onChange({
                  ...data,
                  personalInfo: {
                    ...data.personalInfo,
                    ageRange: e.target.value as QuestionnaireData['personalInfo']['ageRange'],
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
            >
              <option value="18-24">18 – 24 tahun</option>
              <option value="25-34">25 – 34 tahun</option>
              <option value="35-44">35 – 44 tahun</option>
              <option value="45-54">45 – 54 tahun</option>
              <option value="55+">55+ tahun</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">Tinggi Badan (cm) *</label>
            <input
              type="number"
              min={120}
              max={230}
              value={data.personalInfo.heightCm}
              onChange={(e) =>
                onChange({
                  ...data,
                  personalInfo: {
                    ...data.personalInfo,
                    heightCm: e.target.value ? Number(e.target.value) : '',
                  },
                })
              }
              placeholder="Contoh: 158"
              className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-muted">
              Membantu saran panjang tunik, outer, dan celana/rok modest yang proporsional.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">Negara / Lokasi *</label>
            <input
              type="text"
              value={data.personalInfo.country}
              onChange={(e) =>
                onChange({
                  ...data,
                  personalInfo: { ...data.personalInfo, country: e.target.value },
                })
              }
              placeholder="Indonesia"
              className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
            />
          </div>
        </div>
      </div>
    );
  }

  if (sectionIndex === 1) {
    // SECTION B — SKIN, COLOR & HIJAB CHARACTERISTICS (NO HAIR)
    return (
      <div className="surface-paper rounded-3xl p-7 sm:p-9">
        <p className="editorial-kicker">BAGIAN B · KARAKTERISTIK KULIT, WARNA &amp; HIJAB</p>
        <h2 className="mt-2 font-editorial text-3xl text-espresso">
          Rona Kulit Alami &amp; Kebiasaan Hijab
        </h2>
        <p className="mt-2 text-sm text-muted">
          Tidak perlu khawatir jika ragu — Anda selalu dapat memilih &ldquo;Saya tidak tahu&rdquo;.
        </p>

        <div className="mt-7 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-espresso">
                Tampilan Rona Kulit Alami
              </label>
              <select
                value={data.skinAndColor.naturalSkinAppearance}
                onChange={(e) =>
                  onChange({
                    ...data,
                    skinAndColor: {
                      ...data.skinAndColor,
                      naturalSkinAppearance: e.target.value,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="fair_porcelain">Sangat cerah / Fair</option>
                <option value="light_warm">Kuning langsat / Light warm</option>
                <option value="light_neutral">Cerah netral / Light neutral</option>
                <option value="medium_olive">Sawo matang cerah / Medium olive</option>
                <option value="tan_warm">Sawo matang hangat / Tan</option>
                <option value="deep_rich">Cokelat gelap / Deep</option>
                <option value="dont_know">Saya tidak tahu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">
                Reaksi Kulit Terhadap Sinar Matahari
              </label>
              <select
                value={data.skinAndColor.sunReaction}
                onChange={(e) =>
                  onChange({
                    ...data,
                    skinAndColor: {
                      ...data.skinAndColor,
                      sunReaction: e.target.value as QuestionnaireData['skinAndColor']['sunReaction'],
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="burns_easily">Mudah memerah / terbakar</option>
                <option value="tans_gradually">Sedikit memerah lalu kecokelatan</option>
                <option value="tans_easily">Mudah menjadi kecokelatan (tan)</option>
                <option value="rarely_burns">Jarang sekali terbakar matahari</option>
                <option value="dont_know">Saya tidak tahu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">
                Warna Perhiasan / Bros Hijab yang Paling Harmonis
              </label>
              <select
                value={data.skinAndColor.jewelryHarmony}
                onChange={(e) =>
                  onChange({
                    ...data,
                    skinAndColor: {
                      ...data.skinAndColor,
                      jewelryHarmony: e.target
                        .value as QuestionnaireData['skinAndColor']['jewelryHarmony'],
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="gold">Emas (Gold)</option>
                <option value="silver">Perak (Silver)</option>
                <option value="rose_gold">Rose Gold</option>
                <option value="both">Keduanya terlihat cocok</option>
                <option value="dont_know">Saya tidak tahu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">Warna Mata Alami</label>
              <select
                value={data.skinAndColor.naturalEyeColor}
                onChange={(e) =>
                  onChange({
                    ...data,
                    skinAndColor: { ...data.skinAndColor, naturalEyeColor: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="dark_brown_black">Cokelat sangat gelap / hitam</option>
                <option value="warm_brown">Cokelat hangat / amber</option>
                <option value="hazel">Hazel</option>
                <option value="gray_blue_green">Abu-abu / Biru / Hijau</option>
                <option value="dont_know">Saya tidak tahu</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">
              Bahan Hijab yang Paling Nyaman Anda Pakai
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {HIJAB_FABRICS.map((fabric) => {
                const active = data.skinAndColor.preferredHijabFabrics.includes(fabric);
                return (
                  <button
                    key={fabric}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        skinAndColor: {
                          ...data.skinAndColor,
                          preferredHijabFabrics: toggleMulti(
                            data.skinAndColor.preferredHijabFabrics,
                            fabric
                          ),
                        },
                      })
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                      active
                        ? 'border-espresso bg-espresso text-ivory'
                        : 'border-espresso/15 bg-ivory text-charcoal hover:bg-beige'
                    }`}
                  >
                    {fabric}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">
              Warna Hijab / Pakaian yang Sering Membuat Wajah Anda Dipuji Cerah
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((color) => {
                const active = data.skinAndColor.preferredClothingColors.includes(color);
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        skinAndColor: {
                          ...data.skinAndColor,
                          preferredClothingColors: toggleMulti(
                            data.skinAndColor.preferredClothingColors,
                            color
                          ),
                        },
                      })
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                      active
                        ? 'border-espresso bg-espresso text-ivory'
                        : 'border-espresso/15 bg-ivory text-charcoal hover:bg-beige'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sectionIndex === 2) {
    // SECTION C — MODEST FASHION & HIJAB PREFERENCES
    return (
      <div className="surface-paper rounded-3xl p-7 sm:p-9">
        <p className="editorial-kicker">BAGIAN C · PREFERENSI HIJAB &amp; MODEST FASHION</p>
        <h2 className="mt-2 font-editorial text-3xl text-espresso">
          Gaya Berbusana Modest &amp; Keseharian Anda
        </h2>
        <p className="mt-2 text-sm text-muted">
          Pilih estetika yang paling mencerminkan diri Anda (bisa lebih dari satu).
        </p>

        <div className="mt-7 space-y-6">
          <div>
            <label className="block text-xs font-medium text-espresso">
              Gaya Fashion Pilihan (10 Gaya Utama)
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {FASHION_STYLES.map((style) => {
                const active = data.fashionPreferences.preferredStyles.includes(style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        fashionPreferences: {
                          ...data.fashionPreferences,
                          preferredStyles: toggleMulti(
                            data.fashionPreferences.preferredStyles,
                            style
                          ),
                        },
                      })
                    }
                    className={`rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                      active
                        ? 'border-espresso bg-espresso text-ivory'
                        : 'border-espresso/15 bg-ivory text-charcoal hover:bg-beige'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">Aktivitas Harian Utama</label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {DAILY_ACTIVITIES.map((act) => {
                const active = data.fashionPreferences.dailyActivities.includes(act);
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        fashionPreferences: {
                          ...data.fashionPreferences,
                          dailyActivities: toggleMulti(
                            data.fashionPreferences.dailyActivities,
                            act
                          ),
                        },
                      })
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                      active
                        ? 'border-espresso bg-espresso text-ivory'
                        : 'border-espresso/15 bg-ivory text-charcoal hover:bg-beige'
                    }`}
                  >
                    {act}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-espresso">
                Gaya Hijab Harian yang Disukai
              </label>
              <select
                value={data.fashionPreferences.hijabStylePreference}
                onChange={(e) =>
                  onChange({
                    ...data,
                    fashionPreferences: {
                      ...data.fashionPreferences,
                      hijabStylePreference: e.target
                        .value as QuestionnaireData['fashionPreferences']['hijabStylePreference'],
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="clean_square_voal">Segiempat Voal Rapi (Clean Look)</option>
                <option value="draped_pashmina">Pashmina Drape Lembut</option>
                <option value="syari_long">Syar’i / Menutup Dada Panjang</option>
                <option value="instant_practical">Hijab Instan / Praktis Harian</option>
                <option value="versatile">Fleksibel (Segiempat &amp; Pashmina)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">
                Potongan Busana Modest yang Paling Nyaman
              </label>
              <select
                value={data.fashionPreferences.preferredFit}
                onChange={(e) =>
                  onChange({
                    ...data,
                    fashionPreferences: {
                      ...data.fashionPreferences,
                      preferredFit: e.target
                        .value as QuestionnaireData['fashionPreferences']['preferredFit'],
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="modest_tailored">Modest Tailored (Rapi, longgar &amp; terstruktur)</option>
                <option value="flowy_syari">Flowy Syar’i (Gamis / Abaya / Rok longgar anggun)</option>
                <option value="balanced">Seimbang (Tunik rapi + palazzo/rok mengalir)</option>
                <option value="structured_layering">Layering Outer &amp; Long Blazer</option>
                <option value="relaxed_chic">Relaxed Chic / Santai longgar modern</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-espresso">
                Inspirasi Modest Fashion (Brand, Tokoh, atau Mood)
              </label>
              <input
                type="text"
                value={data.fashionPreferences.fashionInspiration}
                onChange={(e) =>
                  onChange({
                    ...data,
                    fashionPreferences: {
                      ...data.fashionPreferences,
                      fashionInspiration: e.target.value,
                    },
                  })
                }
                placeholder="Contoh: Quiet Luxury Modest, Buttonscarves, Nada Puspita, Kami, Parisian modest..."
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-espresso">Warna Favorit</label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {COLOR_OPTIONS.slice(0, 9).map((c) => {
                  const active = data.fashionPreferences.favoriteColors.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          fashionPreferences: {
                            ...data.fashionPreferences,
                            favoriteColors: toggleMulti(data.fashionPreferences.favoriteColors, c),
                          },
                        })
                      }
                      className={`rounded-full border px-3 py-1 text-[11px] ${
                        active
                          ? 'border-espresso bg-espresso text-ivory'
                          : 'border-espresso/15 bg-ivory text-charcoal'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">Warna yang Dihindari</label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {COLOR_OPTIONS.slice(0, 10).map((c) => {
                  const active = data.fashionPreferences.avoidedColors.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          fashionPreferences: {
                            ...data.fashionPreferences,
                            avoidedColors: toggleMulti(data.fashionPreferences.avoidedColors, c),
                          },
                        })
                      }
                      className={`rounded-full border px-3 py-1 text-[11px] ${
                        active
                          ? 'border-nude-deep bg-nude/50 text-espresso font-medium'
                          : 'border-espresso/15 bg-ivory text-charcoal'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sectionIndex === 3) {
    // SECTION D — MAKEUP PREFERENCES
    return (
      <div className="surface-paper rounded-3xl p-7 sm:p-9">
        <p className="editorial-kicker">BAGIAN D · PREFERENSI MAKEUP</p>
        <h2 className="mt-2 font-editorial text-3xl text-espresso">Kebiasaan &amp; Selera Riasan</h2>
        <p className="mt-2 text-sm text-muted">
          Rekomendasi makeup kami fokus pada warna, undertone, dan keharmonisan dengan warna hijab
          tanpa bias merek tertentu.
        </p>

        <div className="mt-7 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-espresso">
                Gaya Makeup Keseharian
              </label>
              <select
                value={data.makeupPreferences.routineType}
                onChange={(e) =>
                  onChange({
                    ...data,
                    makeupPreferences: {
                      ...data.makeupPreferences,
                      routineType: e.target
                        .value as QuestionnaireData['makeupPreferences']['routineType'],
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="minimal_daily">Minimal Daily (No-makeup makeup)</option>
                <option value="natural_polished">Natural Polished (Rapi &amp; segar)</option>
                <option value="versatile">Fleksibel (Harian ringan + Glam saat acara)</option>
                <option value="full_glam">Full Glam &amp; Terdefinisi</option>
                <option value="no_makeup">Sangat jarang / Tidak memakai makeup</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">
                Intensitas Warna Makeup Pilihan
              </label>
              <select
                value={data.makeupPreferences.intensity}
                onChange={(e) =>
                  onChange({
                    ...data,
                    makeupPreferences: {
                      ...data.makeupPreferences,
                      intensity: e.target
                        .value as QuestionnaireData['makeupPreferences']['intensity'],
                    },
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              >
                <option value="sheer">Tipis &amp; transparan (Sheer)</option>
                <option value="soft_medium">Lembut hingga sedang</option>
                <option value="defined">Tegas &amp; terstruktur</option>
                <option value="bold">Berani &amp; statement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">Preferensi Lipstik</label>
              <input
                type="text"
                value={data.makeupPreferences.lipstickPreference}
                onChange={(e) =>
                  onChange({
                    ...data,
                    makeupPreferences: {
                      ...data.makeupPreferences,
                      lipstickPreference: e.target.value,
                    },
                  })
                }
                placeholder="Contoh: Nude rose, velvet matte transferproof, tinted lip balm..."
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-espresso">
                Preferensi Foundation / Base
              </label>
              <input
                type="text"
                value={data.makeupPreferences.foundationPreference}
                onChange={(e) =>
                  onChange({
                    ...data,
                    makeupPreferences: {
                      ...data.makeupPreferences,
                      foundationPreference: e.target.value,
                    },
                  })
                }
                placeholder="Contoh: Skin tint satin, cushion ringan, semi-matte..."
                className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-ivory px-4 py-3 text-sm focus:border-espresso focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-espresso">
              Tantangan Makeup yang Sering Dialami
            </label>
            <div className="mt-2.5 space-y-2">
              {MAKEUP_CONCERNS.map((concern) => {
                const active = data.makeupPreferences.makeupConcerns.includes(concern);
                return (
                  <label
                    key={concern}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-xs transition-colors ${
                      active
                        ? 'border-espresso bg-beige/60 text-espresso font-medium'
                        : 'border-espresso/12 bg-ivory text-charcoal/85 hover:bg-ivory-deep'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        onChange({
                          ...data,
                          makeupPreferences: {
                            ...data.makeupPreferences,
                            makeupConcerns: toggleMulti(
                              data.makeupPreferences.makeupConcerns,
                              concern
                            ),
                          },
                        })
                      }
                      className="rounded border-espresso/30 text-espresso focus:ring-espresso"
                    />
                    <span>{concern}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SECTION E — PERSONAL STYLE GOALS
  return (
    <div className="surface-paper rounded-3xl p-7 sm:p-9">
      <p className="editorial-kicker">BAGIAN E · TUJUAN GAYA PERSONAL</p>
      <h2 className="mt-2 font-editorial text-3xl text-espresso">
        Apa yang Ingin Anda Tingkatkan?
      </h2>
      <p className="mt-2 text-sm text-muted">
        Ceritakan harapan Anda agar rekomendasi warna hijab, gaya lipatan, makeup, dan 10+ outfit
        modest benar-benar relevan dengan keseharian Anda.
      </p>

      <div className="mt-7 space-y-6">
        <div>
          <label className="block text-xs font-medium text-espresso">Tujuan Utama Anda</label>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            {STYLE_GOALS.map((goal) => {
              const active = data.styleGoals.primaryGoals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      styleGoals: {
                        ...data.styleGoals,
                        primaryGoals: toggleMulti(data.styleGoals.primaryGoals, goal),
                      },
                    })
                  }
                  className={`rounded-2xl border p-4 text-left text-xs leading-relaxed transition-all ${
                    active
                      ? 'border-espresso bg-espresso text-ivory'
                      : 'border-espresso/12 bg-ivory text-charcoal hover:bg-beige/50'
                  }`}
                >
                  {goal}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-espresso">
            Catatan Tambahan untuk Konsultan AI Kami (Opsional)
          </label>
          <textarea
            rows={4}
            value={data.styleGoals.personalNotes}
            onChange={(e) =>
              onChange({
                ...data,
                styleGoals: { ...data.styleGoals, personalNotes: e.target.value },
              })
            }
            placeholder="Contoh: Saya sedang mencari kombinasi warna hijab & outer untuk kerja kantor dan acara kondangan yang tetap syar'i namun terlihat modern..."
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-ivory p-4 text-sm text-charcoal focus:border-espresso focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
