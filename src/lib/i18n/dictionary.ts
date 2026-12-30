import type { Locale } from '@/types/persona';

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
    subtitle: string;
  };
  nav: {
    howItWorks: string;
    discover: string;
    sampleReport: string;
    pricing: string;
    faq: string;
    dashboard: string;
    admin: string;
    login: string;
    startAnalysis: string;
    logout: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    trustItems: string[];
  };
  howItWorks: {
    kicker: string;
    title: string;
    subtitle: string;
    steps: { number: string; title: string; description: string }[];
  };
  discover: {
    kicker: string;
    title: string;
    subtitle: string;
    pillars: {
      tag: string;
      title: string;
      description: string;
      highlights: string[];
    }[];
  };
  previews: {
    colorKicker: string;
    colorTitle: string;
    colorBody: string;
    modestKicker: string;
    modestTitle: string;
    modestBody: string;
    faceKicker: string;
    faceTitle: string;
    faceBody: string;
    makeupKicker: string;
    makeupTitle: string;
    makeupBody: string;
    fashionKicker: string;
    fashionTitle: string;
    fashionBody: string;
  };
  sampleSection: {
    kicker: string;
    title: string;
    subtitle: string;
    disclaimer: string;
    tabs: {
      color: string;
      faceHijab: string;
      modest: string;
      makeup: string;
      outfits: string;
    };
  };
  pricing: {
    kicker: string;
    title: string;
    subtitle: string;
    cta: string;
    paymentNote: string;
  };
  faq: {
    kicker: string;
    title: string;
    items: { q: string; a: string }[];
  };
  footer: {
    description: string;
    platform: string;
    legal: string;
    privacy: string;
    terms: string;
    disclaimer: string;
    copyright: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  id: {
    brand: {
      name: 'PERSONA',
      tagline: 'Temukan Warnamu. Definisikan Gayamu.',
      subtitle: 'Discover Your Colors. Define Your Style.',
    },
    nav: {
      howItWorks: 'Cara Kerja',
      discover: 'Analisis',
      sampleReport: 'Contoh Laporan',
      pricing: 'Paket Harga',
      faq: 'FAQ',
      dashboard: 'Dasbor Saya',
      admin: 'Admin',
      login: 'Masuk',
      startAnalysis: 'Mulai Analisis',
      logout: 'Keluar',
    },
    hero: {
      kicker: 'ATELIER WARNA, HIJAB & MODEST STYLE BERBASIS AI',
      headline: 'Discover the Colors That Make You Shine.',
      subheadline:
        'Dirancang khusus untuk wanita berhijab — temukan palet warna personal, warna & gaya hijab sesuai bentuk wajah, riasan wajah, serta panduan busana modest berbasis AI. Cukup dengan 1 foto wajah berhijab, tanpa foto tubuh.',
      primaryCta: 'Temukan Gaya Personal Saya',
      secondaryCta: 'Lihat Cara Kerjanya',
      trustItems: [
        'Cukup 1 Foto Wajah Berhijab (Tanpa Foto Badan)',
        '12 Sub-Musim Warna + Palet Hijab HEX',
        'Laporan Editorial & PDF Siap Unduh',
      ],
    },
    howItWorks: {
      kicker: 'PROSES KURASI',
      title: 'Empat Langkah Mudah & Nyaman untuk Wanita Berhijab',
      subtitle:
        'Privat, santun, dan transparan — cukup foto wajah berkerudung netral tanpa perlu foto tubuh maupun lepas hijab.',
      steps: [
        {
          number: '01',
          title: 'Unggah 1 Foto Wajah Berhijab',
          description:
            'Kenakan hijab warna netral di dekat jendela dengan pencahayaan alami tanpa filter agar pembacaan rona kulit dan wajah akurat.',
        },
        {
          number: '02',
          title: 'Lengkapi Kuesioner Gaya Modest',
          description:
            'Ceritakan bahan & gaya hijab favorit, preferensi potongan busana modest, kebiasaan makeup, dan tujuan penampilan Anda.',
        },
        {
          number: '03',
          title: 'Analisis Visual & Profil AI',
          description:
            'Sistem Gemini Vision mengevaluasi harmoni warna kulit, rekomendasi hijab, struktur wajah, serta 10+ padu padan modest.',
        },
        {
          number: '04',
          title: 'Buka Laporan & Unduh PDF',
          description:
            'Selesaikan pembayaran melalui QRIS, Virtual Account, atau E-Wallet untuk membuka dossier gaya online, PDF editorial, dan salinan email.',
        },
      ],
    },
    discover: {
      kicker: 'APA YANG AKAN ANDA TEMUKAN',
      title: 'Enam Dimensi Penampilan Modest dalam Satu Dossier',
      subtitle:
        'Lebih dari sekadar tes warna — PERSONA menyatukan warna hijab, gaya lipatan, makeup, dan busana modest ke dalam panduan harian yang praktis.',
      pillars: [
        {
          tag: '01 · Personal Color & Hijab',
          title: 'Musim Warna & Palet Hijab HEX',
          description:
            'Pemetaan undertone (warm, cool, neutral), kedalaman kulit, tingkat kontras, 12 sub-musim warna, serta warna hijab paling mencerahkan.',
          highlights: ['12 warna utama + kode HEX', 'Warna hijab terbaik & netral', 'Warna bros & perhiasan'],
        },
        {
          tag: '02 · Face & Hijab Framing',
          title: 'Bentuk Wajah & Gaya Hijab Ideal',
          description:
            'Rekomendasi gaya lipatan voal & pashmina, bahan hijab terbaik, ciput/inner, bingkai kacamata, bros hijab, hingga bentuk alis.',
          highlights: ['Draping voal & pashmina', 'Pilihan bahan & warna ciput', 'Kacamata, bros & alis'],
        },
        {
          tag: '03 · Modest Wardrobe Guide',
          title: 'Siluet & Busana Modest Personal',
          description:
            'Panduan potongan tunik, kulot/palazzo, rok A-line, gamis, dan outer panjang berdasarkan tinggi badan & kenyamanan Anda — tanpa foto tubuh.',
          highlights: ['Tunik, blus & gamis modest', 'Layering blazer & outer', 'Tips proporsi vertikal'],
        },
        {
          tag: '04 · Beauty Palette',
          title: 'Rekomendasi Makeup Personal',
          description:
            'Panduan undertone foundation, swatch warna lipstik (termasuk tips anti-transfer), blush, eyeshadow, highlighter, dan riasan harian/malam.',
          highlights: ['Swatch warna + HEX', 'Daily & evening look', 'Teknik kontur & eyeliner'],
        },
        {
          tag: '05 · Hijab Outfit Lookbook',
          title: '10+ Formula Kombinasi Outfit Hijab',
          description:
            'Inspirasi padu padan lengkap dari warna hijab hingga sepatu untuk kerja, kasual, kondangan/formal, dan akhir pekan.',
          highlights: ['10+ kombinasi hijab-friendly', 'Karakter kain & motif', 'Aksesori & tas pelengkap'],
        },
        {
          tag: '06 · Style Identity',
          title: 'Arketipe Gaya Modest Personal',
          description:
            'Sintesis akhir dari palet warna, hijab, dan kepribadian Anda menjadi panduan capsule wardrobe muslimah yang konsisten.',
          highlights: ['Arketipe gaya unik', 'Pilar capsule wardrobe hijab', 'Langkah aksi 30 hari'],
        },
      ],
    },
    previews: {
      colorKicker: 'ANALISIS WARNA PERSONAL & HIJAB',
      colorTitle: 'Warna Hijab yang Langsung Menerangi Wajah Anda',
      colorBody:
        'Warna kerudung berada paling dekat dengan wajah sehingga paling menentukan apakah kulit tampak cerah atau kusam. Kami memetakan harmoni Anda ke 12 sub-musim lengkap dengan palet warna hijab terbaik, warna netral, dan logam bros/perhiasan.',
      modestKicker: 'PANDUAN BUSANA MODEST (TANPA FOTO TUBUH)',
      modestTitle: 'Siluet Santun, Rapi & Nyaman Sesuai Preferensi Anda',
      modestBody:
        'Tidak perlu mengunggah foto seluruh badan. Berdasarkan tinggi badan, aktivitas, dan kenyamanan potongan pada kuesioner, kami kurasikan pilihan tunik, palazzo, rok plisket, gamis A-line, serta outer panjang yang anggun.',
      faceKicker: 'BENTUK WAJAH & GAYA HIJAB',
      faceTitle: 'Bingkai Wajah Sempurna dari Lipatan Hijab hingga Kacamata',
      faceBody:
        'Temukan gaya lipatan segiempat voal dan pashmina yang menyeimbangkan dahi dan rahang, bahan hijab paling rapi, warna ciput/inner, bingkai kacamata nyaman di sisi hijab, bros, serta lengkung alis ideal.',
      makeupKicker: 'REKOMENDASI MAKEUP',
      makeupTitle: 'Harmoni Pigmen untuk Riasan Harian & Acara Formal',
      makeupBody:
        'Dari undertone foundation hingga gradasi lipstik, blush, eyeshadow, dan highlighter dengan kode warna HEX yang menyatu dengan palet hijab Anda — objektif tanpa bias merek.',
      fashionKicker: 'REKOMENDASI MODEST FASHION',
      fashionTitle: 'Sepuluh Kombinasi Outfit Hijab Siap Pakai',
      fashionBody:
        'Setiap laporan menyertakan minimal 10 kombinasi busana modest lengkap dengan pasangan warna & bahan hijab untuk kerja, kasual, formal/kondangan, hingga akhir pekan.',
    },
    sampleSection: {
      kicker: 'CONTOH LAPORAN PERSONAL',
      title: 'Intip Kualitas Dossier Hijab & Modest PERSONA',
      subtitle:
        'Berikut adalah contoh laporan untuk profil Soft Autumn agar Anda dapat melihat kedalaman analisis sebelum memulai.',
      disclaimer:
        'Contoh di bawah ini adalah profil ilustratif. Laporan Anda akan dihasilkan secara unik dari foto wajah berhijab dan kuesioner Anda sendiri oleh mesin AI PERSONA.',
      tabs: {
        color: 'Warna & Hijab',
        faceHijab: 'Wajah & Gaya Hijab',
        modest: 'Busana Modest',
        makeup: 'Makeup',
        outfits: 'Outfit Hijab',
      },
    },
    pricing: {
      kicker: 'PAKET ANALISIS',
      title: 'Pilih Kedalaman Panduan Warna & Hijab Anda',
      subtitle:
        'Unggah 1 foto wajah berhijab dan lihat pratinjau analisis terlebih dahulu. Anda hanya membayar saat siap membuka dossier lengkap.',
      cta: 'Pilih Paket & Mulai',
      paymentNote:
        'Pembayaran aman & terverifikasi otomatis mendukung QRIS, Virtual Account (BCA, Mandiri, BNI, BRI), GoPay, ShopeePay, OVO, dan Transfer Bank.',
    },
    faq: {
      kicker: 'PERTANYAAN UMUM',
      title: 'Hal yang Sering Ditanyakan',
      items: [
        {
          q: 'Apakah saya harus mengunggah foto seluruh badan atau melepas hijab?',
          a: 'Tidak perlu sama sekali. PERSONA dirancang khusus untuk wanita berhijab: Anda cukup mengunggah 1 foto wajah dalam keadaan berhijab warna netral (seperti ivory, krem, atau abu-abu lembut). Kami tidak meminta foto tubuh maupun analisis rambut.',
        },
        {
          q: 'Apakah hasil analisis AI bersifat mutlak secara ilmiah?',
          a: 'Tidak. Pencahayaan ruangan, kamera ponsel, dan warna kerudung saat berfoto dapat memengaruhi observasi visual. Setiap laporan menyertakan tingkat keyakinan (confidence level), membedakan observasi foto dari kuesioner, dan memberi tahu bila foto perlu diulang.',
        },
        {
          q: 'Bagaimana keamanan dan privasi foto wajah saya?',
          a: 'Foto wajah Anda diperlakukan sebagai data pribadi sensitif di Firebase Storage privat yang hanya dapat diakses akun Anda dan sistem analisis backend. Foto tidak pernah digunakan untuk melatih model AI tanpa persetujuan terpisah, dan Anda dapat menghapus foto atau akun kapan saja.',
        },
        {
          q: 'Metode pembayaran apa saja yang didukung di Indonesia?',
          a: 'Kami mendukung QRIS, Virtual Account (BCA, Mandiri, BNI, BRI, Permata), E-Wallet (GoPay, ShopeePay, OVO, DANA), serta Transfer Bank melalui Midtrans/Xendit dengan verifikasi webhook sisi server.',
        },
        {
          q: 'Apakah saya bisa mengunduh laporan dalam format PDF?',
          a: 'Ya. Paket Complete Hijab & Style Analysis dan Premium Modest Style Report menyertakan laporan PDF bergaya majalah editorial lengkap dengan swatch warna hijab & makeup (kode HEX) yang dapat diunduh kapan saja dan dikirim otomatis ke email Anda.',
        },
      ],
    },
    footer: {
      description:
        'Platform analisis warna personal, hijab, makeup, dan modest fashion berbasis AI khusus wanita berhijab — cukup dari 1 foto wajah berhijab.',
      platform: 'Platform',
      legal: 'Privasi & Ketentuan',
      privacy: 'Kebijakan Privasi',
      terms: 'Syarat & Ketentuan',
      disclaimer:
        'Hasil analisis PERSONA adalah panduan gaya personal berbasis AI, bukan diagnosis medis atau aturan mutlak.',
      copyright: 'Hak cipta dilindungi.',
    },
  },
  en: {
    brand: {
      name: 'PERSONA',
      tagline: 'Discover Your Colors. Define Your Style.',
      subtitle: 'Temukan Warnamu. Definisikan Gayamu.',
    },
    nav: {
      howItWorks: 'How It Works',
      discover: 'Discover',
      sampleReport: 'Sample Report',
      pricing: 'Pricing',
      faq: 'FAQ',
      dashboard: 'My Dashboard',
      admin: 'Admin',
      login: 'Sign In',
      startAnalysis: 'Start Analysis',
      logout: 'Sign Out',
    },
    hero: {
      kicker: 'AI PERSONAL COLOR, HIJAB & MODEST STYLE ATELIER',
      headline: 'Discover the Colors That Make You Shine.',
      subheadline:
        'Crafted thoughtfully for hijab-wearing women — discover your seasonal color palette, flattering hijab shades and draping styles, makeup hues, and modest outfits from a single hijab-on face photo. No body photo required.',
      primaryCta: 'Discover My Personal Style',
      secondaryCta: 'See How It Works',
      trustItems: [
        '1 Hijab-On Face Photo Only (No Body Photo)',
        '12 Color Seasons + Curated Hijab HEX Palette',
        'Editorial Online & Downloadable PDF Report',
      ],
    },
    howItWorks: {
      kicker: 'THE CURATION PROCESS',
      title: 'Four Comfortable Steps Built for Hijab-Wearing Women',
      subtitle:
        'Private, modest, and transparent — simply upload a natural daylight face photo in a neutral hijab without body photos or hair analysis.',
      steps: [
        {
          number: '01',
          title: 'Upload 1 Hijab-On Face Photo',
          description:
            'Wear a neutral hijab (ivory, beige, or soft gray) in natural window light with no filters for accurate undertone reading.',
        },
        {
          number: '02',
          title: 'Complete Your Modest Profile',
          description:
            'Share your favorite hijab fabrics, draping styles, modest clothing cuts, makeup habits, and styling goals.',
        },
        {
          number: '03',
          title: 'AI Visual & Style Analysis',
          description:
            'Gemini Vision evaluates your color season, hijab palette, facial framing, makeup shades, and 10+ modest outfits.',
        },
        {
          number: '04',
          title: 'Unlock Report & Editorial PDF',
          description:
            'Complete verified payment via QRIS, Virtual Account, or E-Wallet to unlock your online dossier, PDF booklet, and email copy.',
        },
      ],
    },
    discover: {
      kicker: 'WHAT YOU WILL DISCOVER',
      title: 'Six Dimensions of Modest Elegance in One Dossier',
      subtitle:
        'More than a seasonal quiz — PERSONA unifies your hijab palette, draping geometry, makeup, and modest wardrobe into daily guidance.',
      pillars: [
        {
          tag: '01 · Personal Color & Hijab',
          title: 'Color Season & Hijab HEX Palette',
          description:
            'Undertone (warm, cool, neutral), skin depth, contrast level, 12-season mapping, and your most luminous hijab shades.',
          highlights: ['12 signature colors + HEX', 'Best & neutral hijab shades', 'Brooch & jewelry metals'],
        },
        {
          tag: '02 · Face & Hijab Framing',
          title: 'Face Shape & Hijab Styling',
          description:
            'Tailored square voal and pashmina draping styles, ideal fabrics, inner cap shades, glasses frames, brooches, and brows.',
          highlights: ['Voal & pashmina draping', 'Hijab fabrics & inner caps', 'Eyewear, brooches & brows'],
        },
        {
          tag: '03 · Modest Wardrobe Guide',
          title: 'Modest Silhouettes (No Body Photo)',
          description:
            'Questionnaire-guided tunics, wide-leg trousers, A-line skirts, abayas/dresses, and long outerwear tailored to your comfort.',
          highlights: ['Tunics, blouses & dresses', 'Long blazers & layering', 'Vertical flow styling'],
        },
        {
          tag: '04 · Beauty Palette',
          title: 'Makeup Color Architecture',
          description:
            'Foundation undertone direction, hijab-friendly lipstick, blush, eyeshadow, and highlighter swatches with daily & evening routines.',
          highlights: ['Color swatches + HEX', 'Daily & evening looks', 'Contour & eyeliner tips'],
        },
        {
          tag: '05 · Hijab Outfit Lookbook',
          title: '10+ Modest & Hijab Outfit Formulas',
          description:
            'Complete modest looks from hijab to footwear across work, casual, formal, and weekend occasions.',
          highlights: ['10+ hijab-paired looks', 'Modest textiles & patterns', 'Curated accessories'],
        },
        {
          tag: '06 · Style Identity',
          title: 'Personal Modest Style Archetype',
          description:
            'A cohesive signature identity synthesizing your color palette, hijab direction, and capsule wardrobe pillars.',
          highlights: ['Signature modest archetype', 'Hijab capsule wardrobe', '30-day action steps'],
        },
      ],
    },
    previews: {
      colorKicker: 'PERSONAL COLOR & HIJAB ANALYSIS',
      colorTitle: 'Hijab Colors That Illuminate Your Complexion Effortlessly',
      colorBody:
        'Your hijab sits closest to your face and directly shapes how radiant your skin looks. We map your harmony across 12 seasons with curated hijab shades, wearable neutrals, and brooch/jewelry metals.',
      modestKicker: 'MODEST WARDROBE GUIDE (NO BODY PHOTO)',
      modestTitle: 'Graceful Modest Silhouettes Tailored to Your Preferences',
      modestBody:
        'No full-body photo needed. Using your height and comfort preferences from the questionnaire, receive tailored direction for tunics, palazzos, pleated skirts, modest dresses, and long blazers.',
      faceKicker: 'FACE SHAPE & HIJAB STYLING',
      faceTitle: 'Framing Your Face from Hijab Draping to Eyewear',
      faceBody:
        'Discover square voal and pashmina draping methods that balance forehead and jawline proportions, breathable hijab fabrics, inner cap shades, glasses frames, brooches, and brows.',
      makeupKicker: 'MAKEUP RECOMMENDATIONS',
      makeupTitle: 'Harmonious Pigments for Everyday & Formal Polish',
      makeupBody:
        'From foundation undertones to curated blush, lipstick, eyeshadow, and highlighter shades with HEX references — objective shade guidance aligned with your hijab palette.',
      fashionKicker: 'MODEST FASHION RECOMMENDATIONS',
      fashionTitle: 'Ten Complete Hijab-Friendly Outfit Formulas',
      fashionBody:
        'Every complete dossier includes at least ten modest outfit combinations paired with specific hijab shades and textiles for work, casual, formal, and weekend moments.',
    },
    sampleSection: {
      kicker: 'SAMPLE PERSONAL REPORT',
      title: 'Explore the Depth of a PERSONA Modest Editorial Dossier',
      subtitle:
        'Preview an illustrative Soft Autumn hijab dossier below to see the exact format and depth you will unlock.',
      disclaimer:
        'This showcase is an illustrative editorial sample. Your personal report is uniquely generated from your own hijab-on face photo and questionnaire.',
      tabs: {
        color: 'Color & Hijab',
        faceHijab: 'Face & Hijab Style',
        modest: 'Modest Guide',
        makeup: 'Makeup',
        outfits: 'Hijab Outfits',
      },
    },
    pricing: {
      kicker: 'PRICING PLANS',
      title: 'Choose the Depth of Your Color & Hijab Dossier',
      subtitle:
        'Upload 1 hijab-on face photo and preview your analysis first. Pay only when you are ready to unlock the full report.',
      cta: 'Choose Plan & Start',
      paymentNote:
        'Verified server-side Indonesian checkout supporting QRIS, Virtual Accounts (BCA, Mandiri, BNI, BRI), GoPay, ShopeePay, OVO, and Bank Transfer.',
    },
    faq: {
      kicker: 'FREQUENTLY ASKED QUESTIONS',
      title: 'Everything You Should Know',
      items: [
        {
          q: 'Do I need to upload a full-body photo or remove my hijab?',
          a: 'Never. PERSONA is designed specifically for hijab-wearing women: only 1 face photo wearing a neutral-colored hijab is required. We do not collect body photos or perform hair analysis.',
        },
        {
          q: 'Are AI visual style results scientifically absolute?',
          a: 'No. Lighting, camera white balance, and hijab color cast can influence visual estimates. Every report states confidence levels, separates visual observations from questionnaire answers, and asks for a clearer photo if needed.',
        },
        {
          q: 'How is my face photo protected?',
          a: 'Your face photo is stored in a private Firebase Storage bucket accessible only to your account and backend analysis. Photos are never used for AI model training without separate opt-in consent, and can be deleted anytime.',
        },
        {
          q: 'Which Indonesian payment methods are supported?',
          a: 'We support QRIS, Virtual Accounts, GoPay, ShopeePay, OVO, and Bank Transfers via Midtrans or Xendit, with strict server-side webhook verification.',
        },
        {
          q: 'Will I receive a downloadable PDF report?',
          a: 'Yes. Complete Hijab & Style Analysis and Premium Modest Style Report packages include a multi-page editorial PDF with HEX color swatches plus secure email delivery.',
        },
      ],
    },
    footer: {
      description:
        'AI-powered personal color, hijab styling, makeup, and modest fashion platform thoughtfully designed for hijab-wearing women.',
      platform: 'Platform',
      legal: 'Privacy & Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      disclaimer:
        'PERSONA provides personalized AI style guidance, not medical diagnosis or absolute rules.',
      copyright: 'All rights reserved.',
    },
  },
};
