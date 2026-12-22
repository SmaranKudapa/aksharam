// The shared sound grid. One row = one sound, with its letter in both scripts.
// Order = teaching order (chosen so real words become readable early).
// [key, Telugu, Devanagari, how it sounds, unit it is introduced in]
// Use null when a script does not have the sound.

export const VOWELS = [
  // key, Telugu letter, Telugu sign, Devanagari letter, Devanagari sign, sound, unit
  ['a',  'అ', '',   'अ', '',   'the “u” in cup', 1],
  ['ā',  'ఆ', 'ా',  'आ', 'ा',  'the “a” in father', 1],
  ['i',  'ఇ', 'ి',  'इ', 'ि',  'the “i” in sit', 2],
  ['ī',  'ఈ', 'ీ',  'ई', 'ी',  'the “ee” in see', 2],
  ['u',  'ఉ', 'ు',  'उ', 'ु',  'the “u” in put', 3],
  ['ū',  'ఊ', 'ూ',  'ऊ', 'ू',  'the “oo” in moon', 3],
  ['e',  'ఎ', 'ె',  null, null, 'the “e” in bed, short', 4],
  ['ē',  'ఏ', 'ే',  'ए', 'े',  'the “ay” in day, held steady', 4],
  ['o',  'ఒ', 'ొ',  null, null, 'the “o” in obey, short', 4],
  ['ō',  'ఓ', 'ో',  'ओ', 'ो',  'the “o” in go, held steady', 4],
  ['ai', 'ఐ', 'ై',  'ऐ', 'ै',  'the “ai” in aisle', 7],
  ['au', 'ఔ', 'ౌ',  'औ', 'ौ',  'the “ow” in cow', 7],
  ['ṛ',  'ఋ', 'ృ',  'ऋ', 'ृ',  'a quick “ru”', 10],
];

export const CONSONANTS = [
  ['na', 'న', 'न', 'n, tongue on the teeth', 1],
  ['ma', 'మ', 'म', '“m” in mother', 1],
  ['ra', 'ర', 'र', 'r, one light tap', 1],
  ['ka', 'క', 'क', '“k” in skip, no puff', 2],
  ['la', 'ల', 'ल', '“l” in light', 2],
  ['ta', 'త', 'त', 'soft t, tongue on the teeth', 2],
  ['pa', 'ప', 'प', '“p” in spin, no puff', 3],
  ['va', 'వ', 'व', 'between v and w', 3],
  ['sa', 'స', 'स', '“s” in sun', 3],
  ['da', 'ద', 'द', 'soft d, tongue on the teeth', 4],
  ['ga', 'గ', 'ग', '“g” in go', 4],
  ['ya', 'య', 'य', '“y” in yes', 4],
  ['ca', 'చ', 'च', '“ch” in much, no puff', 5],
  ['ja', 'జ', 'ज', '“j” in jug', 5],
  ['ba', 'బ', 'ब', '“b” in bat', 5],
  ['ha', 'హ', 'ह', '“h” in ahead', 5],
  ['ṭa', 'ట', 'ट', 't, tongue curled back', 6],
  ['ḍa', 'డ', 'ड', 'd, tongue curled back', 6],
  ['ṇa', 'ణ', 'ण', 'n, tongue curled back', 6],
  ['ḷa', 'ళ', null, 'l, tongue curled back', 6],
  ['śa', 'శ', 'श', '“sh” in ship', 7],
  ['ṣa', 'ష', 'ष', 'sh, tongue curled back', 7],
  ['kha', 'ఖ', 'ख', 'k with a strong puff', 8],
  ['gha', 'ఘ', 'घ', 'g, breathy', 8],
  ['cha', 'ఛ', 'छ', 'ch with a strong puff', 8],
  ['jha', 'ఝ', 'झ', 'j, breathy', 8],
  ['tha', 'థ', 'थ', 'soft t with a puff', 9],
  ['dha', 'ధ', 'ध', 'soft d, breathy', 9],
  ['pha', 'ఫ', 'फ', 'p with a puff', 9],
  ['bha', 'భ', 'भ', 'b, breathy', 9],
  ['ṭha', 'ఠ', 'ठ', 'curled t with a puff', 9],
  ['ḍha', 'ఢ', 'ढ', 'curled d, breathy', 9],
  ['ṅa', 'ఙ', 'ङ', '“ng” in sing', 10],
  ['ña', 'ఞ', 'ञ', '“ny” in canyon', 10],
];

export const MARKS = [
  // key, Telugu, Devanagari, sound, unit. Shown on ka/a.
  ['aṃ', 'అం', 'अं', 'a nasal hum', 6],
  ['aḥ', 'అః', 'अः', 'a soft breath that echoes the vowel', 7],
];

// Conjuncts: [cluster, sound, example word, meaning, unit]
export const CONJUNCTS = {
  te: [
    ['మ్మ', 'mma', 'అమ్మ', 'mother', 8], ['న్న', 'nna', 'నాన్న', 'father', 8],
    ['క్క', 'kka', 'అక్క', 'elder sister', 8], ['ల్ల', 'lla', 'ఇల్లు', 'house', 9],
    ['ప్ప', 'ppa', 'పప్పు', 'dal', 9], ['త్త', 'tta', 'కొత్త', 'new', 9],
    ['ద్ద', 'dda', 'పెద్ద', 'big', 10], ['చ్చ', 'cca', 'పచ్చ', 'green, raw', 10],
    ['ట్ట', 'ṭṭa', 'చెట్టు', 'tree', 10], ['వ్వ', 'vva', 'పువ్వు', 'flower', 11],
    ['ళ్ళ', 'ḷḷa', 'నీళ్ళు', 'water', 11], ['స్త', 'sta', 'పుస్తకం', 'book', 11],
    ['స్క', 'ska', 'నమస్కారం', 'hello', 12], ['ప్ర', 'pra', 'ప్రేమ', 'love', 12],
    ['త్ర', 'tra', 'రాత్రి', 'night', 12], ['ద్ర', 'dra', 'నిద్ర', 'sleep', 13],
    ['ర్య', 'rya', 'సూర్యుడు', 'sun', 13], ['ద్య', 'dya', 'విద్య', 'learning', 13],
    ['న్య', 'nya', 'ధన్యవాదాలు', 'thanks', 14], ['ర్థ', 'rtha', 'అర్థం', 'meaning', 14],
    ['ష్ట', 'ṣṭa', 'ఇష్టం', 'liking', 14], ['శ్న', 'śna', 'ప్రశ్న', 'question', 15],
    ['స్న', 'sna', 'స్నేహం', 'friendship', 15], ['క్ష', 'kṣa', 'అక్షరం', 'letter', 16],
    ['జ్ఞ', 'jña', 'జ్ఞానం', 'knowledge', 16], ['శ్ర', 'śra', 'శ్రమ', 'hard work', 16],
  ],
  sa: [
    ['स्त', 'sta', 'नमस्ते', 'hello', 8], ['त्र', 'tra', 'अत्र', 'here', 8],
    ['प्र', 'pra', 'प्रश्नः', 'question', 8], ['न्न', 'nna', 'अन्नम्', 'food', 9],
    ['द्य', 'dya', 'अद्य', 'today', 9], ['त्य', 'tya', 'सत्यम्', 'truth', 9],
    ['स्य', 'sya', 'तस्य', 'his', 10], ['त्व', 'tva', 'त्वम्', 'you', 10],
    ['क्ष', 'kṣa', 'वृक्षः', 'tree', 10], ['ज्ञ', 'jña', 'ज्ञानम्', 'knowledge', 11],
    ['श्र', 'śra', 'श्रमः', 'effort', 11], ['र्य', 'rya', 'सूर्यः', 'sun', 11],
    ['न्द्र', 'ndra', 'चन्द्रः', 'moon', 12], ['ष्ट', 'ṣṭa', 'इष्टम्', 'desired', 12],
    ['ष्ण', 'ṣṇa', 'कृष्णः', 'black; Krishna', 12], ['ह्य', 'hya', 'ह्यः', 'yesterday', 13],
    ['श्व', 'śva', 'श्वः', 'tomorrow', 13], ['क्त', 'kta', 'रक्तः', 'red', 13],
    ['ग्न', 'gna', 'अग्निः', 'fire', 14], ['र्म', 'rma', 'धर्मः', 'duty, order', 14],
    ['द्ध', 'ddha', 'बुद्धिः', 'intellect', 14], ['द्व', 'dva', 'द्वारम्', 'door', 15],
    ['ह्न', 'hna', 'चिह्नम्', 'sign', 15], ['श्च', 'śca', 'पश्चिमः', 'west', 15],
    ['त्त', 'tta', 'उत्तरम्', 'answer', 16], ['स्थ', 'stha', 'स्थानम्', 'place', 16],
  ],
};

// Letters learners mix up. Quizzes pick wrong answers from these first.
export const LOOKALIKES = {
  te: ['పఫషవ', 'ధథదఢడ', 'చఛఘ', 'యమ', 'నసవ', 'రఠఱ', 'లఅఆ', 'బభ', 'ఒఓఔ', 'ఉఊఎ', 'ఎఏఐ', 'కతశ', 'గశ', 'టఆ', 'ఇఈ', 'ఋమయ', 'జఙఞ', 'ణఞ', 'హఝ', 'ఖఘ', 'ళశ'],
  sa: ['भमझ', 'घधछ', 'वबक', 'पषय', 'थयध', 'डङइई', 'टठढद', 'रसख', 'तनलग', 'जञच', 'उऊ', 'एऐ', 'ओऔआअ', 'णश', 'हङड', 'फप', 'ऋक'],
};


// The order letters are taught in. Built so that each new letter opens up as many real words as possible,
// keeps look-alikes apart, and brings joined letters in only once their halves are familiar.
export const ORDER = {
  te: 'అ న ద క కి ప అం కు డ ల వ త మ మా ర ఎ గ కీ ట చ ఏ కే న్న క్క స కె య స్త మ్మ కూ ఇ ప్ప ఉ కో ల్ల బ ధ కొ ఆ శ ద్ర వ్వ ద్ద ళ ళ్ళ చ్చ త్ర కై భ ష హ జ ప్ర స్క న్య స్న ఒ త్త ఈ థ ర్థ ద్య ట్ట ర్య ణ ష్ట ఊ శ్న క్ష ఓ ఐ కౌ ఖ ఔ ఛ ఝ ఫ ఠ ఘ ఢ ఋ కృ ఙ శ్ర ఞ జ్ఞ',
  sa: 'म त श मा क न द कि व य र भ की प स ह ल अ अः ध कु ग त्र आ ख ष स्त के ण क्ष ठ कू उ प्र क्त कृ ए द्व ज को द्य श्व च छ त्व ब ञ त्त ष्ण श्र र्य ट ष्ट घ इ थ फ न्न औ ह्य न्द्र अं स्य ग्न ई ऊ ओ ऐ ड कै झ ढ त्य कौ ऋ ङ ज्ञ र्म द्ध ह्न श्च स्थ',
};
