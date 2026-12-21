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
    bodyKicker: string;
    bodyTitle: string;
    bodyBody: string;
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
      body: string;
      face: string;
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
      kicker: 'ATELIER WARNA & GAYA PERSONAL BERBASIS AI',
      headline: 'Discover the Colors That Make You Shine.',
      subheadline:
        'Pahami keunikan kecantikan Anda melalui analisis personal color, bentuk tubuh, bentuk wajah, makeup, dan panduan fashion berbasis AI yang terkurasi bak konsultan gaya pribadi.',
      primaryCta: 'Temukan Gaya Personal Saya',
      secondaryCta: 'Lihat Cara Kerjanya',
      trustItems: [
        '12 Sub-Kategori Musim Warna',
        'Laporan Editorial & PDF Siap Unduh',
        'Privasi Foto Terenkripsi & Kendali Penuh',
      ],
    },
    howItWorks: {
      kicker: 'PROSES KURASI',
      title: 'Empat Langkah Menuju Lemari Pakaian yang Selaras',
      subtitle:
        'Dirancang sederhana, privat, dan transparan — memadukan observasi visual dengan preferensi gaya hidup Anda.',
      steps: [
        {
          number: '01',
          title: 'Unggah Foto Natural',
          description:
            'Ikuti panduan pencahayaan alami kami untuk mengunggah foto wajah dan seluruh tubuh tanpa filter agar pembacaan rona kulit akurat.',
        },
        {
          number: '02',
          title: 'Lengkapi Kuesioner Personal',
          description:
            'Ceritakan reaksi kulit terhadap matahari, preferensi perhiasan, gaya busana harian, kebiasaan makeup, dan tujuan penampilan Anda.',
        },
        {
          number: '03',
          title: 'Analisis Visual & Profil AI',
          description:
            'Sistem Gemini Vision mengevaluasi harmonisasi warna, proporsi siluet, serta fitur wajah dengan indikator tingkat keyakinan yang jujur.',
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
      title: 'Enam Dimensi Penampilan dalam Satu Dossier Personal',
      subtitle:
        'Lebih dari sekadar tes warna — PERSONA menyatukan seluruh elemen estetika Anda ke dalam panduan yang bisa langsung dipraktikkan.',
      pillars: [
        {
          tag: '01 · Personal Color',
          title: 'Musim Warna & Palet HEX',
          description:
            'Pemetaan undertone (warm, cool, neutral), kedalaman kulit, tingkat kontras, serta 12 sub-musim warna lengkap dengan kode HEX.',
          highlights: ['Warna terbaik & netral', 'Warna yang perlu dihindari', 'Perhiasan & warna rambut'],
        },
        {
          tag: '02 · Body Proportions',
          title: 'Proporsi Tubuh & Siluet',
          description:
            'Estimasi proporsi bahu, pinggang, dan pinggul tanpa asumsi berat badan semata untuk menemukan potongan busana yang paling harmonis.',
          highlights: ['Atasan, bawahan & dress', 'Potongan outer & jaket', 'Tips keseimbangan siluet'],
        },
        {
          tag: '03 · Face Architecture',
          title: 'Bentuk Wajah & Hair Styling',
          description:
            'Rekomendasi potongan rambut, poni, bingkai kacamata, anting, hingga lengkung alis yang membingkai proporsi wajah Anda.',
          highlights: ['Haircut & gaya poni', 'Bingkai kacamata ideal', 'Anting & bentuk alis'],
        },
        {
          tag: '04 · Beauty Palette',
          title: 'Rekomendasi Makeup Personal',
          description:
            'Panduan undertone foundation, swatch warna lipstik, blush, eyeshadow, highlighter, serta riasan harian dan acara malam.',
          highlights: ['Swatch warna + HEX', 'Daily & evening look', 'Teknik kontur & eyeliner'],
        },
        {
          tag: '05 · Wardrobe Curation',
          title: '10+ Formula Kombinasi Outfit',
          description:
            'Inspirasi padu padan siap pakai untuk kantor, kasual, formal, dan akhir pekan beserta pilihan bahan kain dan motif.',
          highlights: ['10+ kombinasi terkurasi', 'Karakter kain & motif', 'Aksesori pelengkap'],
        },
        {
          tag: '06 · Style Identity',
          title: 'Arketipe Gaya Personal',
          description:
            'Sintesis akhir dari warna, proporsi, dan kepribadian Anda menjadi identitas gaya yang konsisten dan mudah diterapkan.',
          highlights: ['Arketipe gaya unik', 'Pilar capsule wardrobe', 'Langkah aksi terstruktur'],
        },
      ],
    },
    previews: {
      colorKicker: 'ANALISIS WARNA PERSONAL',
      colorTitle: 'Palet yang Menerangi Wajah Tanpa Usaha Berlebih',
      colorBody:
        'Setiap kulit memiliki kehangatan, kejernihan, dan kontras unik. Kami mengelompokkan harmoni warna Anda ke dalam 12 sub-musim (Spring, Summer, Autumn, Winter) lengkap dengan warna netral andalan, logam perhiasan, hingga saran warna rambut.',
      bodyKicker: 'ANALISIS BENTUK TUBUH',
      bodyTitle: 'Potongan Busana yang Mengikuti Garis Alami Anda',
      bodyBody:
        'Bukan tentang mengubah tubuh, melainkan memahami proporsi bahu, pinggang, dan garis vertikal. Dapatkan rekomendasi spesifik untuk potongan leher, pinggang celana, struktur blazer, serta gaun yang menciptakan siluet seimbang.',
      faceKicker: 'ANALISIS BENTUK WAJAH',
      faceTitle: 'Bingkai Wajah yang Tepat dari Rambut hingga Kacamata',
      faceBody:
        'Temukan potongan rambut yang menyeimbangkan rahang dan dahi, bentuk poni yang melembutkan sudut wajah, desain bingkai kacamata, serta bentuk anting dan alis yang menonjolkan karakter alami Anda.',
      makeupKicker: 'REKOMENDASI MAKEUP',
      makeupTitle: 'Harmoni Pigmen untuk Riasan Harian & Acara Malam',
      makeupBody:
        'Dari undertone foundation hingga gradasi lipstik, blush, eyeshadow, dan highlighter dengan referensi kode warna HEX — disajikan sebagai panduan warna yang objektif tanpa bias merek tertentu.',
      fashionKicker: 'REKOMENDASI FASHION',
      fashionTitle: 'Sepuluh Kombinasi Outfit yang Langsung Dapat Dikenakan',
      fashionBody:
        'Setiap laporan menyertakan kombinasi outfit lengkap untuk suasana kerja, kasual, formal, hingga akhir pekan — memadukan warna palet Anda dengan bahan kain, motif, dan aksesori yang tepat.',
    },
    sampleSection: {
      kicker: 'CONTOH LAPORAN PERSONAL',
      title: 'Intip Kualitas Dossier Editorial PERSONA',
      subtitle:
        'Berikut adalah contoh laporan untuk profil Soft Autumn agar Anda dapat melihat kedalaman analisis sebelum memulai.',
      disclaimer:
        'Contoh di bawah ini adalah profil ilustratif. Laporan Anda akan dihasilkan secara unik dari foto dan kuesioner Anda sendiri oleh mesin AI PERSONA.',
      tabs: {
        color: 'Palet Warna',
        body: 'Bentuk Tubuh',
        face: 'Bentuk Wajah',
        makeup: 'Makeup',
        outfits: 'Kombinasi Outfit',
      },
    },
    pricing: {
      kicker: 'PAKET ANALISIS',
      title: 'Pilih Kedalaman Panduan Gaya Anda',
      subtitle:
        'Unggah foto dan lihat pratinjau analisis terlebih dahulu. Anda hanya membayar saat siap membuka dossier lengkap.',
      cta: 'Pilih Paket & Mulai',
      paymentNote:
        'Pembayaran aman & terverifikasi otomatis mendukung QRIS, Virtual Account (BCA, Mandiri, BNI, BRI), GoPay, ShopeePay, OVO, dan Transfer Bank.',
    },
    faq: {
      kicker: 'PERTANYAAN UMUM',
      title: 'Hal yang Sering Ditanyakan',
      items: [
        {
          q: 'Apakah hasil analisis AI bersifat mutlak secara ilmiah?',
          a: 'Tidak. PERSONA selalu transparan bahwa pencahayaan ruangan, kamera ponsel, dan kualitas foto memengaruhi observasi visual. Setiap laporan menyertakan tingkat keyakinan (confidence level), membedakan observasi foto dari jawaban kuesioner, dan meminta foto ulang bila pencahayaan kurang ideal.',
        },
        {
          q: 'Bagaimana keamanan dan privasi foto wajah serta tubuh saya?',
          a: 'Foto Anda dianggap sebagai data pribadi sensitif, disimpan di penyimpanan Firebase privat yang hanya bisa diakses akun Anda dan sistem analisis backend. Kami tidak pernah menggunakan foto Anda untuk melatih model AI tanpa persetujuan terpisah, dan Anda dapat menghapus foto atau akun kapan saja.',
        },
        {
          q: 'Metode pembayaran apa saja yang didukung di Indonesia?',
          a: 'Kami mendukung QRIS, Virtual Account (BCA, Mandiri, BNI, BRI, Permata), E-Wallet (GoPay, ShopeePay, OVO, DANA), serta Transfer Bank melalui gateway pembayaran Midtrans/Xendit dengan verifikasi webhook sisi server.',
        },
        {
          q: 'Bagaimana jika pencahayaan foto saya ternyata kurang bagus?',
          a: 'Mesin visual kami mengecek kejernihan, bayangan keras, dan bias pencahayaan terlebih dahulu. Jika foto belum layak dianalisis, sistem akan memberi panduan spesifik untuk mengunggah ulang foto yang lebih optimal sebelum Anda membayar.',
        },
        {
          q: 'Apakah saya bisa mengunduh laporan dalam format PDF?',
          a: 'Ya. Paket Complete Personal Style Analysis dan Premium Style Report menyertakan laporan PDF bergaya majalah editorial lengkap dengan swatch warna HEX yang bisa diunduh kapan saja dan dikirim otomatis ke email Anda.',
        },
      ],
    },
    footer: {
      description:
        'Platform analisis warna dan gaya personal berbasis AI untuk membantu Anda membangun lemari pakaian dan riasan yang selaras dengan kecantikan alami.',
      platform: 'Platform',
      legal: 'Privasi & Ketentuan',
      privacy: 'Kebijakan Privasi',
      terms: 'Syarat & Ketentuan',
      disclaimer:
        'Hasil analisis PERSONA adalah panduan gaya personal berbasis AI, bukan diagnosis medis atau pengukuran antropometri mutlak.',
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
      kicker: 'AI-POWERED PERSONAL COLOR & STYLING ATELIER',
      headline: 'Discover the Colors That Make You Shine.',
      subheadline:
        'Understand your unique beauty with AI-powered personal color, body shape, face shape, makeup, and fashion analysis crafted with luxury editorial clarity.',
      primaryCta: 'Discover My Personal Style',
      secondaryCta: 'See How It Works',
      trustItems: [
        '12 Seasonal Color Subcategories',
        'Editorial Online & Downloadable PDF Report',
        'Encrypted Photo Privacy & Full Deletion Control',
      ],
    },
    howItWorks: {
      kicker: 'THE CURATION PROCESS',
      title: 'Four Refined Steps to an Effortless Wardrobe',
      subtitle:
        'Simple, private, and transparent — combining visual evaluation with your lived lifestyle preferences.',
      steps: [
        {
          number: '01',
          title: 'Upload Natural Photos',
          description:
            'Follow our daylight guidelines to upload unfiltered face and full-body photos so undertones and proportions read clearly.',
        },
        {
          number: '02',
          title: 'Complete Your Style Profile',
          description:
            'Share how your skin reacts to sunlight, jewelry preferences, wardrobe tastes, makeup habits, and personal goals.',
        },
        {
          number: '03',
          title: 'AI Visual & Profile Analysis',
          description:
            'Our Gemini Vision engine evaluates seasonal color harmony, silhouettes, and facial balance with honest confidence ratings.',
        },
        {
          number: '04',
          title: 'Unlock Report & Editorial PDF',
          description:
            'Complete secure payment via QRIS, Virtual Account, or E-Wallet to unlock your online dossier, PDF booklet, and email copy.',
        },
      ],
    },
    discover: {
      kicker: 'WHAT YOU WILL DISCOVER',
      title: 'Six Dimensions of Style in One Curated Dossier',
      subtitle:
        'More than a seasonal quiz — PERSONA unifies every element of your personal aesthetic into practical daily guidance.',
      pillars: [
        {
          tag: '01 · Personal Color',
          title: 'Color Season & HEX Palette',
          description:
            'Undertone (warm, cool, neutral), skin depth, contrast level, and 12-season mapping complete with exact HEX swatches.',
          highlights: ['Best colors & core neutrals', 'Colors to use carefully', 'Jewelry & hair color ideas'],
        },
        {
          tag: '02 · Body Proportions',
          title: 'Body Shape & Silhouettes',
          description:
            'Balanced proportion guidance—never relying on weight alone—to find necklines, rises, jackets, and dresses that flatter naturally.',
          highlights: ['Tops, bottoms & dresses', 'Tailored outerwear cuts', 'Visual balance tips'],
        },
        {
          tag: '03 · Face Architecture',
          title: 'Face Shape & Hair Framing',
          description:
            'Tailored recommendations for haircuts, bangs, eyewear frames, earring silhouettes, and eyebrow geometry.',
          highlights: ['Haircuts & bangs', 'Ideal glasses frames', 'Earrings & brow balance'],
        },
        {
          tag: '04 · Beauty Palette',
          title: 'Makeup Color Architecture',
          description:
            'Foundation undertone direction, lipstick, blush, eyeshadow, and highlighter swatches with daily and evening routines.',
          highlights: ['Color swatches + HEX', 'Daily & evening looks', 'Contour & eyeliner direction'],
        },
        {
          tag: '05 · Wardrobe Curation',
          title: '10+ Curated Outfit Formulas',
          description:
            'Ready-to-wear combinations across work, casual, formal, and weekend occasions paired with ideal fabrics and patterns.',
          highlights: ['10+ full outfit recipes', 'Fabrics & patterns', 'Curated accessories'],
        },
        {
          tag: '06 · Style Identity',
          title: 'Personal Style Archetype',
          description:
            'A cohesive signature identity synthesizing your palette, proportions, and preferences into a memorable wardrobe direction.',
          highlights: ['Signature archetype', 'Capsule wardrobe pillars', 'Actionable next steps'],
        },
      ],
    },
    previews: {
      colorKicker: 'PERSONAL COLOR ANALYSIS',
      colorTitle: 'Colors That Illuminate Your Complexion Effortlessly',
      colorBody:
        'Every complexion carries distinct warmth, clarity, and contrast. We map your harmony across 12 seasonal subcategories with wearable neutrals, jewelry metals, and hair color suggestions.',
      bodyKicker: 'BODY SHAPE ANALYSIS',
      bodyTitle: 'Silhouettes Tailored to Your Natural Proportions',
      bodyBody:
        'Rather than changing your body, understand shoulder-to-hip harmony and vertical flow with specific recommendations for tops, trousers, dresses, and structured jackets.',
      faceKicker: 'FACE SHAPE ANALYSIS',
      faceTitle: 'Framing Your Features from Hairline to Eyewear',
      faceBody:
        'Discover haircuts that balance forehead and jawline proportions, flattering bangs, glasses frames, earrings, and brow shapes tailored to your natural structure.',
      makeupKicker: 'MAKEUP RECOMMENDATIONS',
      makeupTitle: 'Harmonious Pigments for Everyday & Evening Polish',
      makeupBody:
        'From foundation undertones to curated blush, lipstick, eyeshadow, and highlighter shades with HEX references — objective shade guidance free from brand sponsorships.',
      fashionKicker: 'FASHION RECOMMENDATIONS',
      fashionTitle: 'Ten Complete Outfit Combinations Built for Real Life',
      fashionBody:
        'Every complete dossier includes at least ten wear-now outfit formulas spanning office, casual, formal, and weekend moments paired with ideal textiles and accessories.',
    },
    sampleSection: {
      kicker: 'SAMPLE PERSONAL REPORT',
      title: 'Explore the Depth of a PERSONA Editorial Dossier',
      subtitle:
        'Preview an illustrative Soft Autumn dossier below to see the exact format and rigor you will unlock.',
      disclaimer:
        'This showcase is an illustrative editorial sample. Your personal report is uniquely generated from your own uploaded photos and questionnaire.',
      tabs: {
        color: 'Color Palette',
        body: 'Body Shape',
        face: 'Face Shape',
        makeup: 'Makeup',
        outfits: 'Outfit Ideas',
      },
    },
    pricing: {
      kicker: 'PRICING PLANS',
      title: 'Choose the Depth of Your Styling Dossier',
      subtitle:
        'Complete your questionnaire and preview your analysis first. Pay only when you are ready to unlock the full report.',
      cta: 'Choose Plan & Start',
      paymentNote:
        'Verified server-side Indonesian checkout supporting QRIS, Virtual Accounts (BCA, Mandiri, BNI, BRI), GoPay, ShopeePay, OVO, and Bank Transfer.',
    },
    faq: {
      kicker: 'FREQUENTLY ASKED QUESTIONS',
      title: 'Everything You Should Know',
      items: [
        {
          q: 'Are AI visual style results scientifically absolute?',
          a: 'No. Lighting, camera white balance, and image quality can influence visual estimates. Every PERSONA report states confidence levels, separates visual observations from questionnaire answers, and asks for a clearer photo whenever needed.',
        },
        {
          q: 'How are my face and full-body photos protected?',
          a: 'Your photos are treated as sensitive personal data stored in private Firebase Storage buckets restricted to your account and backend analysis. Photos are never used for AI model training without separate explicit consent, and you can delete your photos or account anytime.',
        },
        {
          q: 'Which Indonesian payment methods are supported?',
          a: 'We support QRIS, Virtual Accounts, GoPay, ShopeePay, OVO, and Bank Transfers via Midtrans or Xendit, with strict server-side webhook signature verification before unlocking reports.',
        },
        {
          q: 'What happens if my photo lighting is unsuitable?',
          a: 'Our vision model checks image clarity, heavy filters, and harsh shadows first. If a photo is unsuitable, you will receive clear guidance to re-upload a better photo before purchasing.',
        },
        {
          q: 'Will I receive a downloadable PDF report?',
          a: 'Yes. Complete Personal Style Analysis and Premium Style Report packages include a professionally laid-out editorial PDF with HEX color swatches plus secure email delivery.',
        },
      ],
    },
    footer: {
      description:
        'AI-powered personal color and styling platform designed to help you curate a wardrobe and beauty routine aligned with your natural radiance.',
      platform: 'Platform',
      legal: 'Privacy & Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      disclaimer:
        'PERSONA provides personalized AI style guidance, not medical diagnosis or exact physical measurements.',
      copyright: 'All rights reserved.',
    },
  },
};
