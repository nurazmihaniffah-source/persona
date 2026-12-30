import type { AIAnalysisResult, ConfidenceSummary } from '@/types/persona';

/**
 * ILLUSTRATIVE EDITORIAL SAMPLE ONLY (Hijab & Modest Fashion Edition)
 * Used exclusively for the Landing Page "Sample Personal Report" showcase
 * and clearly-labeled local development preview.
 * NEVER returned as a production AI result.
 */
export const SAMPLE_EDITORIAL_CLIENT = {
  fullName: 'Alya Kirana',
  analysisDate: '30 Desember 2026',
  packageName: 'Premium Modest Style Report',
};

export const SAMPLE_EDITORIAL_CONFIDENCE: ConfidenceSummary = {
  overall: 'high',
  personalColor: 'high',
  faceShape: 'high',
  lightingNotes:
    'Pencahayaan alami dari jendela samping terlihat merata dengan kerudung netral tanpa filter warna kuat; keseimbangan white-balance sangat baik untuk estimasi undertone, tingkat kontras, dan bingkai wajah.',
  imageQualityIssues: [],
  needsBetterPhoto: false,
};

export const SAMPLE_EDITORIAL_ANALYSIS: AIAnalysisResult = {
  personalIntroduction:
    'Alya, penampilan alami Anda memancarkan kehangatan yang lembut, tenang, dan anggun. Harmoni antara rona kulit medium-warm serta tingkat kontras rendah-hingga-sedang menjadikan palet Soft Autumn sebagai ruang paling elegan untuk memilih warna hijab, busana modest, dan riasan yang langsung menerangi wajah Anda.',
  methodologyNote:
    'Analisis ini memadukan observasi visual dari foto wajah berhijab ber-pencahayaan alami dengan preferensi gaya modest pada kuesioner Anda—tanpa memerlukan foto bentuk tubuh maupun analisis rambut. Hasil ini bersifat panduan gaya personal, bukan pengukuran ilmiah mutlak.',
  visualVsQuestionnaireDistinction: {
    visualObservations: [
      'Rona dasar kulit wajah tampak mengarah ke neutral-warm dengan sentuhan keemasan halus di bawah cahaya alami.',
      'Kontras antara warna kulit, alis, dan mata berada pada tingkat rendah hingga sedang (lembut dan menyatu).',
      'Struktur wajah memperlihatkan proporsi dahi dan rahang seimbang dengan dagu membulat lembut (estimasi Oval).',
    ],
    questionnaireInputs: [
      'Menyukai perhiasan dan bros bernuansa brushed gold serta champagne gold dibanding perak mengilap.',
      'Gaya pilihan utama: Minimalist, Old Money, dan Elegant dengan siluet modest rapi & flowy untuk kerja kreatif.',
      'Preferensi hijab harian: Voal segiempat rapi & Pashmina ceruty/silk bernuansa hangat lembut.',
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
      'Sebagai Soft Autumn, kekuatan warna Anda terletak pada rona hangat yang lembut (muted warm tones)—seperti ivory hangat, oatmeal, dusty rosewood, sage olive, camel, dan terracotta lembut. Warna kerudung yang terlalu putih terang kebiruan atau hitam pekat dapat membuat area bawah mata tampak lelah, sedangkan hijab bernuansa bumi lembut langsung membuat wajah terlihat segar dan bercahaya.',
    bestColors: [
      { name: 'Warm Terracotta', hex: '#B86B52', usageNote: 'Blazer panjang, tunik statement, atau gamis acara khusus' },
      { name: 'Dusty Rosewood', hex: '#B57B74', usageNote: 'Hijab andalan dekat wajah & blus sutra modest' },
      { name: 'Muted Sage', hex: '#8A967E', usageNote: 'Kemeja tunik linen, pashmina siang hari, rok A-line' },
      { name: 'Warm Camel', hex: '#C19A6B', usageNote: 'Long blazer, trench modest, tas kulit & loafers' },
      { name: 'Soft Ochre', hex: '#C9A25B', usageNote: 'Aksen pashmina hangat atau inner knit lembut' },
      { name: 'Muted Teal', hex: '#4F7778', usageNote: 'Dress modest malam & setelan formal elegan' },
      { name: 'Spiced Apricot', hex: '#D49A7A', usageNote: 'Tunik drape feminin & hijab voal cerah lembut' },
      { name: 'Warm Moss', hex: '#646F52', usageNote: 'Celana palazzo tailored & outer utilitas rapi' },
    ],
    colorsToAvoid: [
      { name: 'Optic Stark White', hex: '#FFFFFF', usageNote: 'Hindari untuk hijab; ganti dengan Warm Ivory #F6F1E7' },
      { name: 'Electric Fuchsia', hex: '#FF1493', usageNote: 'Terlalu jenuh & dingin, mengalahkan kehangatan kulit' },
      { name: 'Jet Cool Black', hex: '#0A0A0A', usageNote: 'Ganti hijab hitam pekat dengan Espresso Brown #493A34' },
      { name: 'Icy Cyan', hex: '#7DF9FF', usageNote: 'Membuat rona kulit hangat tampak pucat atau abu-abu' },
    ],
    recommendedNeutrals: [
      { name: 'Warm Ivory', hex: '#F6F1E7', usageNote: 'Pengganti putih terbaik untuk hijab voal, ciput & inner tunik' },
      { name: 'Oatmeal Sand', hex: '#DDD1C0', usageNote: 'Pashmina harian, setelan linen modest, kulot lebar' },
      { name: 'Soft Taupe', hex: '#A59588', usageNote: 'Celana kerja longgar, outer ringan, tas harian' },
      { name: 'Espresso Brown', hex: '#493A34', usageNote: 'Pengganti hitam paling mewah untuk hijab, blazer & sepatu' },
    ],
    bestJewelryColors: [
      'Brushed Gold (emas doff/satin) untuk bros hijab & jam tangan',
      'Champagne Gold untuk peniti magnet & aksen tas',
      'Antique Brass lembut',
      'Mutiara cream/warm ivory (bukan putih kebiruan)',
    ],
    suggestedHijabColors: [
      { name: 'Warm Ivory Voal', hex: '#F6F1E7', usageNote: 'Reflektor alami yang langsung mencerahkan wajah' },
      { name: 'Oatmeal Sand Pashmina', hex: '#DDD1C0', usageNote: 'Netral paling serbaguna untuk segala warna baju' },
      { name: 'Dusty Rosewood Silk', hex: '#B57B74', usageNote: 'Memberi efek rona segar tanpa makeup tebal' },
      { name: 'Warm Mocha Espresso', hex: '#493A34', usageNote: 'Alternatif jauh lebih harmonis daripada hijab hitam pekat' },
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
  modestWardrobeGuide: {
    styleDirectionTitle: 'Fluid Modest Tailoring (Anggun, Rapi & Tidak Membentuk Tubuh)',
    proportionExplanation:
      'Disusun berdasarkan preferensi potongan modest, tinggi badan, dan aktivitas harian pada kuesioner Anda (tanpa analisis foto tubuh). Fokus utama adalah menciptakan garis vertikal yang rapi, jatuh kain yang mengalir lembut, serta layering ringan yang tetap santun dan proporsional.',
    complementaryCuts: [
      'Potongan A-line dan straight-drape yang mengalir longgar tanpa tampak kebesaran',
      'Garis layering vertikal dari long blazer atau outer terbuka untuk efek jenjang alami',
      'Kain bernapas dengan drape lembut agar busana modest jatuh rapi dan elegan',
    ],
    recommendedTopsAndTunics: [
      'Tunik kemeja berkerah bersih warna Warm Ivory atau Spiced Apricot sepanjang paha atas',
      'Blus lengan panjang berdetail manset rapi dengan bahan crepe matte atau katun poplin',
      'Knit modest berpotongan lurus longgar (bukan ketat) untuk layering bersama outer',
    ],
    recommendedBottomsAndSkirts: [
      'Celana palazzo / wide-leg high-waist berlipit depan yang jatuh rapi hingga mata kaki',
      'Rok A-line atau rok plisket halus (micro-pleats) warna Espresso Brown atau Soft Taupe',
      'Celana culotte linen longgar dengan potongan lurus yang nyaman dipakai seharian',
    ],
    recommendedModestDresses: [
      'Abaya / gamis potongan A-line minimalis dengan detail lipit lembut di bahu',
      'Maxi dress crepe dengan tali pinggang kain opsional yang diikat longgar',
      'Dress modest dua lapis (inner + outer cape tipis) dalam palet tonal senada',
    ],
    recommendedOuterwear: [
      'Long tailored blazer sepanjang paha atas warna Warm Camel atau Oatmeal Sand',
      'Trench coat ringan berbahan katun-linen untuk kesan Parisian modest chic',
      'Long cardigan rajut halus tanpa kerah bertekstur lembut',
    ],
    recommendedSilhouettes: [
      'Column Layering (inner & celana warna senada + outer panjang kontras lembut)',
      'Monokrom Tonal Hangat (Warm Ivory + Oatmeal + Camel + Espresso)',
    ],
    stylingSuggestions: [
      'Samakan rona hijab dengan warna celana atau outer agar keseluruhan siluet modest terlihat menyatu dan jenjang.',
      'Pilih panjang tunik yang sedikit di atas atau di bawah bagian terlebar pinggul agar proporsi tetap ringan.',
      'Gunakan bahan tidak menerawang yang memiliki berat jatuh sedang (medium drape) sehingga tidak menempel di tubuh.',
    ],
  },
  faceAndHijab: {
    estimatedCategory: 'Oval',
    explanation:
      'Estimasi struktur wajah Anda menunjukkan proporsi Oval yang seimbang antara dahi, tulang pipi, dan lengkung dagu. Bentuk wajah ini sangat fleksibel untuk berbagai gaya lipatan hijab segiempat maupun pashmina dengan fokus menjaga bingkai wajah tetap bersih dan ringan.',
    recommendedHijabStyles: [
      'Clean Square Voal dengan lipatan dahi tegak alami dan ujung disematkan rapi menutup dada',
      'Soft Draped Pashmina dengan satu sisi menjuntai lembut di bahu untuk kesan editorial',
      'Clean Neck-Tuck Pashmina saat mengenakan blazer berkerah agar area leher tampak jenjang',
      'Syar’i Soft-Pad / Khimar berpotongan V lembut di bagian depan yang tetap ringan di pipi',
    ],
    recommendedHijabFabrics: [
      'Ultrafine Voal Matte (mudah dibentuk tegak di dahi dan tidak memantulkan kilau dingin)',
      'Pashmina Ceruty Babydoll atau Viscose Modal (jatuh lembut mengikuti gerak tanpa kaku)',
      'Matte Silk / Satin Silk doff untuk acara formal & kondangan',
    ],
    recommendedInnerCaps: [
      'Ciput rajut atau kaos katun adem model ninja/arabian dengan garis lurus tipis di dahi',
      'Pilih warna ciput Warm Ivory, Nude Beige, atau Espresso (hindari ciput hitam pekat di bawah hijab terang)',
    ],
    recommendedGlasses: [
      'Bingkai tortoiseshell hangat berbentuk soft cat-eye atau oval ramping yang nyaman diselipkan di sisi hijab',
      'Bingkai logam champagne gold tipis dengan gagang ringan agar tidak menekan pelipis di balik ciput',
    ],
    recommendedHijabAccessories: [
      'Bros mutiara warm ivory ukuran kecil-sedang di sisi bahu atau dada',
      'Pin magnet brushed gold tanpa jarum agar serat voal & sutra tetap awet',
      'Anting klip/loop hijab berdesain minimalis emas satin untuk acara formal',
    ],
    eyebrowRecommendations: [
      'Pertahankan lengkung lembut alami (soft angled arch) mengikuti tulang alis.',
      'Gunakan warna pensil/browcara soft warm brown atau taupe agar ekspresi wajah berhijab tetap ramah dan tidak keras.',
    ],
  },
  makeup: {
    foundationUndertone:
      'Neutral-Warm hingga Golden-Peach lembut dengan hasil akhir satin-skin (natural radiant dan tahan lama di iklim tropis).',
    blushColors: [
      { name: 'Muted Terracotta Peach', hex: '#D08B73', usageNote: 'Memberi rona sehat natural di tulang pipi' },
      { name: 'Soft Dusty Rose', hex: '#C28B88', usageNote: 'Cocok dipadukan dengan hijab Dusty Rosewood atau Ivory' },
      { name: 'Warm Apricot Nude', hex: '#D89E82', usageNote: 'Tampilan segar sun-kissed untuk siang hari' },
    ],
    lipstickColors: [
      { name: 'Rosewood MLBB', hex: '#A76661', usageNote: 'Warna andalan harian yang langsung menghidupkan wajah' },
      { name: 'Spiced Cinnamon', hex: '#9B5647', usageNote: 'Elegan saat memakai hijab Warm Camel atau Espresso' },
      { name: 'Soft Coral Nude', hex: '#C97F6C', usageNote: 'Segar dan ramah untuk suasana siang & kasual' },
      { name: 'Muted Berry Fig', hex: '#7D4249', usageNote: 'Aksen glamor lembut untuk acara formal & malam' },
    ],
    eyeshadowColors: [
      { name: 'Champagne Sand', hex: '#E1CDB8', usageNote: 'Base kelopak agar mata terlihat lebih cerah' },
      { name: 'Warm Taupe', hex: '#9C8574', usageNote: 'Transisi lipatan mata yang natural' },
      { name: 'Soft Bronze', hex: '#8A6248', usageNote: 'Dimensi sudut luar mata untuk acara malam' },
      { name: 'Espresso Cocoa', hex: '#4D362D', usageNote: 'Pengganti eyeliner hitam di garis bulu mata' },
    ],
    eyelinerSuggestions: [
      'Cokelat espresso atau warm bronze dengan teknik tightlining tipis agar mata tajam namun tetap lembut.',
      'Hindari wing eyeliner hitam pekat terlalu tebal agar harmonis dengan kelembutan palet Soft Autumn.',
    ],
    highlighterShades: [
      { name: 'Warm Champagne Glow', hex: '#EAD7BE', usageNote: 'Kilau halus menyatu di tulang pipi atas' },
      { name: 'Soft Pearl Gold', hex: '#E3C9A4', usageNote: 'Aksen lembut di sudut dalam mata' },
    ],
    contourRecommendations:
      'Gunakan kontur/bronzer warm taupe lembut tipis di bawah tulang pipi dan sisi hidung—hindari kontur abu-abu dingin yang bisa tampak kusam di dekat bingkai hijab hangat.',
    dailyMakeupLook:
      'Skin tint satin neutral-warm, alis cokelat lembut disisir rapi, blush cream Soft Dusty Rose, tightline cokelat espresso, dan lipstik velvet Rosewood MLBB (tidak mudah transfer ke hijab).',
    eveningMakeupLook:
      'Kompleksi bercahaya dengan highlighter Warm Champagne, gradasi eyeshadow Warm Taupe & Soft Bronze, bulu mata lentik natural, serta bibir Spiced Cinnamon atau Muted Berry Fig.',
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
      'Long tailored blazer + tunik lurus + celana palazzo high-waist',
      'Abaya / maxi dress A-line longgar berpadu pashmina jatuh lembut',
      'Layering tonal monokrom hangat (Warm Ivory → Oatmeal → Camel → Espresso)',
    ],
    fabricCharacteristics: [
      'Voal ultrafine, ceruty babydoll, linen campuran, katun poplin tidak menerawang, sutra matte/crepe, dan viscose ringan.',
      'Hindari bahan satin sintetis terlalu mengilap bernuansa dingin yang memantulkan cahaya keras ke wajah.',
    ],
    recommendedPatterns: [
      'Garis tipis halus (soft pinstripe), motif monogram tonal lembut pada voal, floral cat air ber-kontras rendah, dan tenun organik.',
    ],
    recommendedAccessories: [
      'Tas kulit terstruktur warna cognac, taupe, atau espresso.',
      'Sepatu pointed-toe flats, loafers suede hangat, atau kitten heels tertutup.',
      'Bros mutiara warm ivory, jam tangan champagne gold, dan pin magnet brushed gold.',
    ],
    workOutfits: [
      'Pashmina Oatmeal Sand + blazer panjang Warm Camel + tunik Warm Ivory + celana palazzo Soft Taupe.',
      'Voal Dusty Rosewood + blus sutra longgar Warm Ivory + rok A-line Espresso Brown.',
    ],
    casualOutfits: [
      'Voal Warm Ivory + tunik linen Muted Sage + celana kulot Oatmeal Sand + loafers camel.',
      'Pashmina Viscose Spiced Apricot + kemeja katun longgar Warm Ivory + celana lurus Warm Moss.',
    ],
    formalOutfits: [
      'Pashmina Matte Silk Warm Ivory + dress modest satin Muted Teal + bros mutiara champagne gold.',
      'Voal Lasercut Dusty Rosewood + gamis crepe Warm Terracotta berpotongan A-line.',
    ],
    weekendOutfits: [
      'Pashmina Jersey/Modal Oatmeal Sand + maxi dress katun longgar Soft Ochre + sandal mules kulit tan.',
      'Voal Muted Sage + cardigan panjang Warm Camel + inner Warm Ivory + rok plisket Espresso.',
    ],
    outfitCombinations: [
      {
        title: 'The Sunlit Modest Executive',
        occasion: 'Work',
        hijab: 'Pashmina Ceruty Oatmeal Sand (drape rapi ke dalam kerah)',
        top: 'Tunik kemeja matte crepe Warm Ivory',
        bottomOrDress: 'Celana palazzo tailored Soft Taupe',
        outerwear: 'Long single-breasted blazer Warm Camel',
        footwear: 'Pointed flats kulit Espresso Brown',
        accessories: 'Pin magnet brushed gold & jam tangan champagne gold',
        paletteHexes: ['#DDD1C0', '#F6F1E7', '#C19A6B', '#493A34'],
        stylingNote: 'Harmoni monokrom tonal yang memberi kesan profesional, tenang, dan berwibawa.',
      },
      {
        title: 'Rosewood Atelier Meeting',
        occasion: 'Work',
        hijab: 'Segiempat Voal Ultrafine Dusty Rosewood (menutup dada rapi)',
        top: 'Blus lengan balon lembut Warm Ivory',
        bottomOrDress: 'Rok midi-maxi A-line Espresso Brown',
        footwear: 'Kitten heels tertutup warna nude camel',
        accessories: 'Bros mutiara cream kecil di bahu kiri & tote kulit structured',
        paletteHexes: ['#B57B74', '#F6F1E7', '#493A34', '#C19A6B'],
        stylingNote: 'Hijab Dusty Rosewood dekat wajah langsung menghidupkan rona hangat Soft Autumn.',
      },
      {
        title: 'Sage & Ivory Precision',
        occasion: 'Work',
        hijab: 'Segiempat Voal Warm Ivory (clean square drape)',
        top: 'Kemeja tunik panjang Muted Sage',
        bottomOrDress: 'Celana tailored lurus Oatmeal Sand',
        outerwear: 'Vest panjang tanpa lengan warna Espresso',
        footwear: 'Loafers kulit cokelat tua',
        accessories: 'Tas kerja kulit taupe & kacamata tortoiseshell',
        paletteHexes: ['#F6F1E7', '#8A967E', '#DDD1C0', '#493A34'],
        stylingNote: 'Perpaduan segar namun tetap rapi untuk agenda rapat sepanjang hari.',
      },
      {
        title: 'Effortless Gallery Afternoon',
        occasion: 'Casual',
        hijab: 'Pashmina Viscose Modal Oatmeal Sand (loose soft drape)',
        top: 'Knit tunik longgar Spiced Apricot',
        bottomOrDress: 'Celana kulot lebar Warm Ivory',
        footwear: 'Mules tertutup kulit Warm Camel',
        accessories: 'Tas bahu kulit taupe & kacamata tortoiseshell',
        paletteHexes: ['#DDD1C0', '#D49A7A', '#F6F1E7', '#C19A6B'],
        stylingNote: 'Tampilan modest santai ala Scandinavian minimalism yang ringan dan adem.',
      },
      {
        title: 'Coffee & Linen Modest',
        occasion: 'Casual',
        hijab: 'Segiempat Voal Warm Ivory',
        top: 'Kemeja linen longgar Warm Ivory dengan manset rapi',
        bottomOrDress: 'Celana kulot linen Warm Moss',
        footwear: 'Flat sandals kulit cognac',
        accessories: 'Tas selempang kulit cokelat hangat & jam tangan emas doff',
        paletteHexes: ['#F6F1E7', '#646F52', '#C19A6B'],
        stylingNote: 'Tekstur alami linen menyatu sempurna dengan kelembutan warna Soft Autumn.',
      },
      {
        title: 'Soft Caramel Layering',
        occasion: 'Casual',
        hijab: 'Pashmina Ceruty Espresso Brown',
        top: 'Inner tunik katun halus Oatmeal Sand',
        bottomOrDress: 'Rok plisket halus (micro-pleats) Espresso Brown',
        outerwear: 'Jaket outer katun-suede Warm Camel',
        footwear: 'Loafers suede taupe',
        accessories: 'Bros mini brushed gold & tas crossbody krem',
        paletteHexes: ['#493A34', '#DDD1C0', '#C19A6B'],
        stylingNote: 'Menyamakan warna hijab dengan rok menciptakan garis vertikal yang sangat jenjang.',
      },
      {
        title: 'Velvet Teal Soirée',
        occasion: 'Formal',
        hijab: 'Pashmina Matte Silk Warm Ivory (drape anggun menutup dada)',
        top: 'Abaya / maxi dress modest berpotongan A-line',
        bottomOrDress: 'Gaun satin doff Muted Teal berdetail manset mutiara',
        footwear: 'Heels tertutup champagne gold',
        accessories: 'Bros mutiara warm ivory & clutch suede espresso',
        paletteHexes: ['#F6F1E7', '#4F7778', '#493A34'],
        stylingNote: 'Muted Teal menghadirkan nuansa formal mewah yang lembut untuk kondangan atau gala.',
      },
      {
        title: 'Terracotta Evening Grace',
        occasion: 'Formal',
        hijab: 'Segiempat Voal Lasercut Dusty Rosewood',
        top: 'Gamis modest crepe dengan layer cape lembut di bahu',
        bottomOrDress: 'Maxi dress Warm Terracotta mengalir longgar',
        footwear: 'Slingback tertutup warna brushed gold',
        accessories: 'Clutch kulit camel & pin bros emas organik',
        paletteHexes: ['#B57B74', '#B86B52', '#C19A6B'],
        stylingNote: 'Kombinasi dua warna hangat yang sangat fotogenik di acara keluarga & resepsi.',
      },
      {
        title: 'Sunday Brunch in Ivory',
        occasion: 'Weekend',
        hijab: 'Pashmina Viscose Soft Taupe',
        top: 'Maxi dress katun poplin longgar berkerah manis',
        bottomOrDress: 'Dress modest Oatmeal Sand dengan saku samping',
        footwear: 'Ballet flats kulit tan',
        accessories: 'Kacamata tortoiseshell & tas bahu kecil camel',
        paletteHexes: ['#A59588', '#DDD1C0', '#C19A6B'],
        stylingNote: 'Nyaman untuk aktivitas akhir pekan namun tetap terlihat rapi tanpa usaha berlebih.',
      },
      {
        title: 'Golden Hour Resort Modest',
        occasion: 'Weekend',
        hijab: 'Pashmina Ceruty Dusty Rosewood',
        top: 'Tunik katun ringan Soft Ochre',
        bottomOrDress: 'Celana palazzo linen Warm Ivory',
        outerwear: 'Outer kimono tipis terbuka Oatmeal Sand',
        footwear: 'Mules kulit cokelat hangat',
        accessories: 'Tas anyam kulit natural & pin magnet brushed gold',
        paletteHexes: ['#B57B74', '#C9A25B', '#F6F1E7', '#DDD1C0'],
        stylingNote: 'Palet hangat yang cerah dan menyatu untuk liburan santai bersama keluarga.',
      },
    ],
  },
  personalStyleProfile: {
    archetypeTitle: 'The Quiet Warmth Modest Minimalist',
    tagline: 'Anggun, hangat, santun, dan berkelas — keindahan modest yang tidak perlu berteriak.',
    summary:
      'Identitas gaya Anda memadukan kelembutan palet Soft Autumn dengan warna hijab bernuansa bumi hangat, lipatan hijab rapi untuk wajah Oval, serta potongan modest fluid-tailoring yang nyaman dan elegan.',
    keyWardrobePillars: [
      'Ganti hijab hitam pekat & putih kebiruan dengan 4 hijab netral utama: Warm Ivory, Oatmeal Sand, Dusty Rosewood, dan Espresso Brown.',
      'Investasi pada 3 outer modest panjang (long blazer camel, cardigan espresso, outer linen oatmeal) untuk efek layering jenjang.',
      'Utamakan bahan voal ultrafine, viscose modal, linen, dan crepe matte berpadu bros/pin brushed gold.',
    ],
    actionableNextSteps: [
      'Audit koleksi hijab: kelompokkan hijab warna hangat lembut di rak depan agar pilihan pagi hari lebih cepat.',
      'Bangun kapsul 12 potong busana modest dari 4 warna netral + 3 warna aksen (Rosewood, Sage, Terracotta).',
      'Simpan kartu palet HEX dari laporan PDF di ponsel Anda saat memilih warna hijab atau kain di toko.',
    ],
  },
};
