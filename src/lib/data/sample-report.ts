import type { AIAnalysisResult, ConfidenceSummary } from '@/types/persona';

/**
 * ILLUSTRATIVE EDITORIAL SAMPLE ONLY
 * Used exclusively for the Landing Page "Sample Personal Report" showcase
 * (and clearly-marked development preview when NEXT_PUBLIC_DEV_DEMO_MODE=true).
 * NEVER returned as a production AI result.
 */
export const SAMPLE_EDITORIAL_CLIENT = {
  fullName: 'Alya Kirana',
  analysisDate: '18 Desember 2026',
  packageName: 'Premium Style Report',
};

export const SAMPLE_EDITORIAL_CONFIDENCE: ConfidenceSummary = {
  overall: 'high',
  personalColor: 'high',
  bodyShape: 'moderate',
  faceShape: 'high',
  lightingNotes:
    'Pencahayaan alami dari jendela samping terlihat merata tanpa filter warna kuat; keseimbangan white-balance tergolong baik untuk estimasi undertone dan kontras.',
  imageQualityIssues: [],
  needsBetterPhoto: false,
};

export const SAMPLE_EDITORIAL_ANALYSIS: AIAnalysisResult = {
  personalIntroduction:
    'Alya, penampilan alami Anda memancarkan kehangatan yang lembut, tenang, dan berkelas. Harmoni antara rona kulit medium-warm, rambut cokelat espresso alami, serta tingkat kontras rendah-hingga-sedang menjadikan palet Soft Autumn sebagai ruang paling elegan untuk menonjolkan kilau alami wajah Anda.',
  methodologyNote:
    'Analisis ini memadukan observasi visual dari foto ber-pencahayaan alami dengan preferensi pribadi pada kuesioner Anda. Hasil ini bersifat panduan gaya personal—bukan pengukuran ilmiah mutlak—karena pencahayaan dan kamera tetap dapat memengaruhi nuansa warna.',
  visualVsQuestionnaireDistinction: {
    visualObservations: [
      'Rona dasar kulit tampak mengarah ke neutral-warm dengan sentuhan keemasan halus di bawah cahaya alami.',
      'Kontras antara warna rambut, alis, mata, dan kulit berada pada tingkat rendah hingga sedang (lembut dan menyatu).',
      'Garis bahu dan pinggul tampak proporsional dengan definisi pinggang alami yang halus.',
      'Struktur wajah memperlihatkan dahi dan rahang seimbang dengan dagu membulat lembut (estimasi Oval).',
    ],
    questionnaireInputs: [
      'Menyukai perhiasan emas lembut dan champagne gold dibanding perak mengilap.',
      'Gaya pilihan utama: Minimalist, Old Money, dan Elegant untuk aktivitas kerja kreatif & pertemuan klien.',
      'Preferensi makeup harian yang natural-polished dengan lipstik bernuansa rosewood dan terracotta lembut.',
    ],
  },
  personalColor: {
    undertone: 'warm',
    skinDepth: 'medium',
    contrastLevel: 'medium',
    saturationPreference: 'muted',
    mainSeason: 'Autumn',
    subcategory: 'Soft Autumn',
    explanation:
      'Sebagai Soft Autumn, kekuatan warna Anda terletak pada rona hangat yang diredam (muted warm tones)—seperti pasir hangat, dusty rose, sage olive, camel, dan terracotta lembut. Warna-warna terlalu neon atau putih salju dingin cenderung membuat wajah terlihat lelah, sementara warna bernuansa bumi yang lembut langsung menghidupkan rona kulit.',
    bestColors: [
      { name: 'Warm Terracotta', hex: '#B86B52', usageNote: 'Blazer, dress statement, atau blus sutra' },
      { name: 'Dusty Rosewood', hex: '#B57B74', usageNote: 'Atasan dekat wajah & aksen riasan' },
      { name: 'Muted Sage', hex: '#8A967E', usageNote: 'Kemeja linen, outer santai, rok midi' },
      { name: 'Warm Camel', hex: '#C19A6B', usageNote: 'Trench coat, tas kulit, loafers' },
      { name: 'Soft Ochre', hex: '#C9A25B', usageNote: 'Rajut ringan atau scarf sutra' },
      { name: 'Muted Teal', hex: '#4F7778', usageNote: 'Gaun malam elegan & atasan kerja' },
      { name: 'Spiced Apricot', hex: '#D49A7A', usageNote: 'Blus drape feminin & knit top' },
      { name: 'Warm Moss', hex: '#646F52', usageNote: 'Celana tailored & jaket utilitas rapi' },
    ],
    colorsToAvoid: [
      { name: 'Optic Stark White', hex: '#FFFFFF', usageNote: 'Terlalu tajam; ganti dengan Warm Ivory #F6F1E7' },
      { name: 'Electric Fuchsia', hex: '#FF1493', usageNote: 'Terlalu jenuh dan dingin, mendominasi wajah' },
      { name: 'Jet Cool Black', hex: '#0A0A0A', usageNote: 'Jauhkan dari area leher; pilih Espresso #493A34' },
      { name: 'Icy Cyan', hex: '#7DF9FF', usageNote: 'Membuat rona hangat kulit tampak kusam' },
    ],
    recommendedNeutrals: [
      { name: 'Warm Ivory', hex: '#F6F1E7', usageNote: 'Pengganti putih untuk kemeja & camisole' },
      { name: 'Oatmeal Sand', hex: '#DDD1C0', usageNote: 'Knitwear, celana lebar, setelan linen' },
      { name: 'Soft Taupe', hex: '#A59588', usageNote: 'Celana kerja, blazer ringan, tas harian' },
      { name: 'Espresso Brown', hex: '#493A34', usageNote: 'Pengganti hitam untuk blazer, sepatu & ikat pinggang' },
    ],
    bestJewelryColors: [
      'Brushed Gold (emas doff/satin)',
      'Champagne Gold',
      'Antique Brass lembut',
      'Mutiara cream/warm ivory (bukan putih kebiruan)',
    ],
    suggestedHairColors: [
      { name: 'Warm Espresso', hex: '#3D2B24', usageNote: 'Alami, mewah, mempertahankan kontras lembut' },
      { name: 'Soft Chestnut', hex: '#634133', usageNote: 'Memberi dimensi hangat saat terkena matahari' },
      { name: 'Honey Caramel Balayage', hex: '#9C734B', usageNote: 'Highlight halus di bagian ujung untuk gerak visual' },
    ],
    fullPalette: [
      { name: 'Warm Ivory', hex: '#F6F1E7' },
      { name: 'Oatmeal Sand', hex: '#DDD1C0' },
      { name: 'Nude Blush', hex: '#D8B9AD' },
      { name: 'Spiced Apricot', hex: '#D49A7A' },
      { name: 'Dusty Rosewood', hex: '#B57B74' },
      { name: 'Warm Terracotta', hex: '#B86B52' },
      { name: 'Warm Camel', hex: '#C19A6B' },
      { name: 'Soft Ochre', hex: '#C9A25B' },
      { name: 'Muted Sage', hex: '#8A967E' },
      { name: 'Warm Moss', hex: '#646F52' },
      { name: 'Muted Teal', hex: '#4F7778' },
      { name: 'Espresso Brown', hex: '#493A34' },
    ],
  },
  bodyShape: {
    estimatedCategory: 'Hourglass',
    proportionsExplanation:
      'Estimasi visual menunjukkan keseimbangan alami antara lebar bahu dan pinggul dengan lengkung pinggang yang terdefinisi lembut. Kunci styling terbaik Anda adalah mempertahankan garis pinggang yang rapi tanpa siluet kotak yang menyembunyikan proporsi alami.',
    complementaryCuts: [
      'Potongan pinggang berdefinisi (belted, wrap, atau tailored dart)',
      'Garis leher V-neck lembut, scoop neck, dan sweetheart halus',
      'Kain dengan drape jatuh lembut yang mengikuti garis tubuh tanpa terlalu ketat',
    ],
    recommendedTops: [
      'Blus sutra wrap-front dalam warna Warm Ivory atau Spiced Apricot',
      'Knit top rib halus berkerah V atau square neck',
      'Kemeja linen lembut yang dimasukkan (French tuck) ke celana high-waist',
    ],
    recommendedBottoms: [
      'Celana tailored high-waist berpipa lebar (wide-leg fluid drape)',
      'Rok midi A-line atau bias-cut satin yang jatuh elegan',
      'Celana straight-leg dengan lipit depan minimalis',
    ],
    recommendedDresses: [
      'Wrap midi dress dengan ikat pinggang kain senada',
      'Slip dress bias-cut dipadukan blazer lembut di bahu',
      'Fit-and-flare dress berpotongan bersih tanpa detail berlebihan',
    ],
    recommendedJackets: [
      'Single-breasted tailored blazer sepanjang tulang pinggul atas',
      'Trench coat ringan bertali pinggang warna Warm Camel',
      'Cropped tweed atau cardigan lembut dengan kancing terstruktur',
    ],
    recommendedSilhouettes: [
      'Fluid Tailoring (rapi di bahu & pinggang, mengalir di bagian bawah)',
      'Monokrom tonal berlapis untuk efek jenjang yang tenang',
    ],
    stylingSuggestions: [
      'Gunakan ikat pinggang kulit tipis warna espresso atau camel saat memakai outer longgar.',
      'Hindari atasan boxy tebal yang berakhir tepat di bagian terlebar pinggul.',
      'Pilih kerah terbuka atau kancing atas terbuka satu tingkat untuk menjaga proporsi leher tetap jenjang.',
    ],
  },
  faceShape: {
    estimatedCategory: 'Oval',
    explanation:
      'Proporsi panjang wajah Anda sekitar satu setengah kali lebar tulang pipi dengan garis rahang melengkung lembut. Bentuk wajah Oval sangat fleksibel untuk berbagai potongan rambut dan bingkai kacamata dengan fokus menjaga keseimbangan alami.',
    recommendedHairstyles: [
      'Long soft layers dengan blow-out natural bervolume ringan',
      'Collarbone lob (long bob) dengan belahan samping lembut',
      'Low chignon santai dengan beberapa helai tipis membingkai pipi',
    ],
    recommendedHaircuts: [
      'Face-framing layers dimulai dari bawah tulang pipi',
      'Textured collarbone cut untuk tampilan chic modern',
    ],
    recommendedBangs: [
      'Curtain bangs tipis yang menyatu ke samping',
      'Long side-swept fringe (hindari poni lurus terlalu berat yang menutup proporsi dahi)',
    ],
    recommendedGlasses: [
      'Bingkai tortoiseshell hangat berbentuk soft cat-eye atau oval tipis',
      'Kacamata logam champagne gold berprofil ramping dengan lebar sejajar tulang pipi',
    ],
    recommendedEarrings: [
      'Sculptural gold hoops berukuran kecil-sedang',
      'Anting mutiara drop memanjang untuk acara formal',
      'Stud emas organik bergaya minimalis',
    ],
    eyebrowRecommendations: [
      'Bentuk lengkung lembut alami (soft angled arch) yang mengikuti tulang alis.',
      'Gunakan pensil alis warna soft warm brown atau taupe—hindari hitam pekat agar ekspresi tetap lembut.',
    ],
  },
  makeup: {
    foundationUndertone:
      'Neutral-Warm hingga Golden-Peach lembut dengan hasil akhir satin-skin (natural radiant, bukan matte kering).',
    blushColors: [
      { name: 'Muted Terracotta Peach', hex: '#D08B73', usageNote: 'Memberi rona sehat natural di tulang pipi' },
      { name: 'Soft Dusty Rose', hex: '#C28B88', usageNote: 'Cocok untuk riasan kantor & harian feminin' },
      { name: 'Warm Apricot Nude', hex: '#D89E82', usageNote: 'Tampilan sun-kissed lembut untuk akhir pekan' },
    ],
    lipstickColors: [
      { name: 'Rosewood MLBB', hex: '#A76661', usageNote: 'Warna andalan harian yang menyatu dengan bibir' },
      { name: 'Spiced Cinnamon', hex: '#9B5647', usageNote: 'Elegan untuk rapat penting & makan malam' },
      { name: 'Soft Coral Nude', hex: '#C97F6C', usageNote: 'Segar dan ramah untuk suasana siang hari' },
      { name: 'Muted Berry Fig', hex: '#7D4249', usageNote: 'Aksen glamor lembut untuk acara malam' },
    ],
    eyeshadowColors: [
      { name: 'Champagne Sand', hex: '#E1CDB8', usageNote: 'Base kelopak untuk efek cerah halus' },
      { name: 'Warm Taupe', hex: '#9C8574', usageNote: 'Transisi lipatan mata yang natural' },
      { name: 'Soft Bronze', hex: '#8A6248', usageNote: 'Dimensi sudut luar mata untuk acara malam' },
      { name: 'Espresso Cocoa', hex: '#4D362D', usageNote: 'Pengganti eyeliner hitam di garis bulu mata' },
    ],
    eyelinerSuggestions: [
      'Cokelat espresso atau warm bronze dengan teknik tightlining tipis agar mata tajam tanpa terlihat keras.',
      'Hindari wing eyeliner hitam pekat yang terlalu tebal untuk riasan harian.',
    ],
    highlighterShades: [
      { name: 'Warm Champagne Glow', hex: '#EAD7BE', usageNote: 'Kilau lembut menyatu dengan kulit' },
      { name: 'Soft Pearl Gold', hex: '#E3C9A4', usageNote: 'Aksen halus di tulang pipi atas & sudut mata' },
    ],
    contourRecommendations:
      'Gunakan bronzer/kontur warna warm taupe lembut (bukan abu-abu dingin atau oranye mencolok) tipis di bawah tulang pipi dan sepanjang garis rambut.',
    dailyMakeupLook:
      'Skin tint satin neutral-warm, alis cokelat lembut disisir rapi, blush cream Soft Dusty Rose di pipi tengah-atas, tightline cokelat espresso, dan lipstik velvet Rosewood MLBB.',
    eveningMakeupLook:
      'Kompleksi bercahaya dengan highlighter Warm Champagne, gradasi eyeshadow Warm Taupe & Soft Bronze di sudut luar, bulu mata lentik natural, serta bibir Spiced Cinnamon atau Muted Berry Fig.',
  },
  fashion: {
    bestClothingColors: [
      { name: 'Warm Ivory', hex: '#F6F1E7' },
      { name: 'Oatmeal Sand', hex: '#DDD1C0' },
      { name: 'Warm Camel', hex: '#C19A6B' },
      { name: 'Dusty Rosewood', hex: '#B57B74' },
      { name: 'Muted Sage', hex: '#8A967E' },
      { name: 'Espresso Brown', hex: '#493A34' },
    ],
    recommendedSilhouettes: [
      'Tailored fluid blazer + celana high-waist lebar',
      'Wrap silhouette dengan lipatan halus di pinggang',
      'Layering tonal monokrom hangat (ivory → oatmeal → camel → espresso)',
    ],
    fabricCharacteristics: [
      'Linen campuran, katun poplin lembut, sutra matte/crepe, kasmir ringan, dan wol halus bertekstur organik.',
      'Hindari bahan plastik mengilap atau satin sintetis bernuansa neon yang memantulkan cahaya dingin.',
    ],
    recommendedPatterns: [
      'Garis tipis halus (soft pinstripe), houndstooth cokelat-krem, motif floral cat air ber-kontras rendah, dan tekstur tenun alami.',
    ],
    recommendedAccessories: [
      'Tas kulit terstruktur warna cognac, taupe, atau espresso.',
      'Sepatu pointed-toe mules atau loafers suede hangat.',
      'Jam tangan rantai champagne gold berdial krem dan scarf sutra tonal.',
    ],
    workOutfits: [
      'Blazer linen Oatmeal Sand + camisole Warm Ivory + celana tailored Soft Taupe.',
      'Blus sutra Dusty Rosewood + rok midi lipit Espresso Brown + pumps kulit nude.',
    ],
    casualOutfits: [
      'Knit top V-neck Muted Sage + celana katun high-waist Warm Ivory + loafers suede camel.',
      'Kemeja linen Spiced Apricot di-tuck santai + denim ecru + tas bahu kulit cokelat hangat.',
    ],
    formalOutfits: [
      'Bias-cut satin midi dress Muted Teal + anting mutiara champagne gold + clutch espresso.',
      'Wrap gown crepe Warm Terracotta + sandal hak ramping emas lembut.',
    ],
    weekendOutfits: [
      'Dress midi katun berikat pinggang Oatmeal Sand + sandal kulit tan + kacamata tortoiseshell.',
      'Cardigan rajut lembut Warm Camel + tank Warm Ivory + celana linen lebar Warm Moss.',
    ],
    outfitCombinations: [
      {
        title: 'The Sunlit Executive',
        occasion: 'Work',
        top: 'Camisole sutra matte Warm Ivory',
        bottomOrDress: 'Celana wide-leg tailored Soft Taupe',
        outerwear: 'Single-breasted blazer linen Oatmeal Sand',
        footwear: 'Slingback hak rendah kulit Espresso',
        accessories: 'Anting hoop emas doff & jam tangan champagne gold',
        paletteHexes: ['#F6F1E7', '#DDD1C0', '#A59588', '#493A34'],
        stylingNote: 'Harmoni monokrom tonal yang memberi kesan berwibawa namun tetap lembut.',
      },
      {
        title: 'Rosewood Studio Meeting',
        occasion: 'Work',
        top: 'Blus drape lengan panjang Dusty Rosewood',
        bottomOrDress: 'Rok midi A-line Espresso Brown',
        footwear: 'Pointed flats suede camel',
        accessories: 'Ikat pinggang tipis emas-cokelat & tote kulit structured',
        paletteHexes: ['#B57B74', '#493A34', '#C19A6B'],
        stylingNote: 'Dusty Rosewood dekat wajah langsung mencerahkan rona kulit Soft Autumn.',
      },
      {
        title: 'Sage & Ivory Precision',
        occasion: 'Work',
        top: 'Kemeja crepe Muted Sage kerah terbuka',
        bottomOrDress: 'Celana cigarette high-waist Warm Ivory',
        outerwear: 'Cardigan tipis bahu warna Espresso',
        footwear: 'Loafers kulit cokelat tua',
        accessories: 'Anting stud emas organik',
        paletteHexes: ['#8A967E', '#F6F1E7', '#493A34'],
        stylingNote: 'Perpaduan segar namun tetap profesional untuk hari kerja aktif.',
      },
      {
        title: 'Effortless Gallery Afternoon',
        occasion: 'Casual',
        top: 'Knit V-neck rib ringan Spiced Apricot',
        bottomOrDress: 'Celana denim ecru potongan straight high-waist',
        footwear: 'Mules kulit Warm Camel',
        accessories: 'Tas selempang kulit taupe & kacamata tortoiseshell',
        paletteHexes: ['#D49A7A', '#F6F1E7', '#C19A6B'],
        stylingNote: 'Kesan santai ala Scandinavian minimalism dengan sentuhan hangat.',
      },
      {
        title: 'Coffee & Linen',
        occasion: 'Casual',
        top: 'Kemeja linen santai Warm Ivory (French tuck)',
        bottomOrDress: 'Celana kulot linen Warm Moss',
        footwear: 'Sandal kulit flat warna cognac',
        accessories: 'Gelang tipis brushed gold & tas anyam kulit',
        paletteHexes: ['#F6F1E7', '#646F52', '#C19A6B'],
        stylingNote: 'Tekstur alami linen menyatu sempurna dengan kelembutan warna Soft Autumn.',
      },
      {
        title: 'Soft Caramel Layering',
        occasion: 'Casual',
        top: 'Atasan katun rib Oatmeal Sand',
        bottomOrDress: 'Rok midi satin bias-cut Espresso',
        outerwear: 'Jaket cropped suede Warm Camel',
        footwear: 'Ankle boots rendah suede taupe',
        accessories: 'Kalung rantai halus brushed gold',
        paletteHexes: ['#DDD1C0', '#493A34', '#C19A6B'],
        stylingNote: 'Kontras tekstur lembut antara katun, satin, dan suede.',
      },
      {
        title: 'Velvet Teal Soirée',
        occasion: 'Formal',
        top: 'Terusan midi satin bias-cut',
        bottomOrDress: 'Gaun Muted Teal berkerah cowl lembut',
        outerwear: 'Selendang kasmir tipis Warm Ivory',
        footwear: 'Strappy heels champagne gold',
        accessories: 'Anting mutiara drop & clutch suede espresso',
        paletteHexes: ['#4F7778', '#F6F1E7', '#493A34'],
        stylingNote: 'Muted Teal menghadirkan kesan mewah yang tak terduga tanpa terlihat dingin.',
      },
      {
        title: 'Terracotta Evening Grace',
        occasion: 'Formal',
        top: 'Wrap dress crepe panjang',
        bottomOrDress: 'Gaun Warm Terracotta bertali pinggang ramping',
        footwear: 'Sandal hak tipis brushed gold',
        accessories: 'Anting emas sculptural & cincin koktail mutiara hangat',
        paletteHexes: ['#B86B52', '#C19A6B', '#F6F1E7'],
        stylingNote: 'Siluet wrap menonjolkan proporsi pinggang dengan sangat anggun.',
      },
      {
        title: 'Sunday Brunch in Ivory',
        occasion: 'Weekend',
        top: 'Wrap midi dress katun poplin',
        bottomOrDress: 'Dress Oatmeal Sand dengan ikat pinggang kain',
        footwear: 'Espadrilles atau sandal kulit tan',
        accessories: 'Kacamata bingkai tortoiseshell & tas bahu kecil camel',
        paletteHexes: ['#DDD1C0', '#C19A6B', '#F6F1E7'],
        stylingNote: 'Nyaman sepanjang hari namun tetap fotogenik di bawah cahaya matahari.',
      },
      {
        title: 'Golden Hour Resort',
        occasion: 'Weekend',
        top: 'Tank rajut halus Soft Ochre',
        bottomOrDress: 'Celana palazzo linen Warm Ivory',
        outerwear: 'Kemeja luar linen terbuka Dusty Rosewood',
        footwear: 'Sandal slide kulit cokelat hangat',
        accessories: 'Scarf sutra di tas & anting hoop kecil emas',
        paletteHexes: ['#C9A25B', '#F6F1E7', '#B57B74'],
        stylingNote: 'Palet hangat yang sangat menyatu untuk liburan dan akhir pekan santai.',
      },
    ],
  },
  personalStyleProfile: {
    archetypeTitle: 'The Quiet Warmth Minimalist',
    tagline: 'Tenang, hangat, berstruktur lembut — kemewahan yang tidak perlu berteriak.',
    summary:
      'Identitas gaya Anda memadukan kelembutan palet Soft Autumn dengan garis fluid-tailoring yang menghargai proporsi Hourglass dan keanggunan wajah Oval. Fokus pada bahan alami, palet tonal bumi, serta detail emas lembut untuk tampilan yang konsisten dan timeless.',
    keyWardrobePillars: [
      'Ganti hitam pekat & putih optik di dekat wajah dengan Espresso Brown dan Warm Ivory.',
      'Investasi pada 3 outer berpotongan pinggang rapi (blazer oatmeal, trench camel, cardigan espresso).',
      'Utamakan bahan alami bertekstur lembut (linen, sutra matte, kasmir, suede) dan perhiasan brushed gold.',
    ],
    actionableNextSteps: [
      'Audit lemari: pisahkan warna terlalu dingin/neon dan padukan dengan scarf atau inner warna Warm Ivory.',
      'Bangun kapsul 12 potong dari 4 warna netral + 3 warna aksen (Rosewood, Sage, Terracotta).',
      'Simpan kartu palet HEX dari laporan PDF di ponsel Anda sebagai panduan cepat saat berbelanja.',
    ],
  },
};
