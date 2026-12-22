// Script tools: romanize, convert Devanagari to Telugu, split into aksharas.
// Telugu (U+0C00) and Devanagari (U+0900) share one layout, so one table serves both.

const V = { 5:'a',6:'ā',7:'i',8:'ī',9:'u',0xa:'ū',0xb:'ṛ',0xe:'e',0xf:'ē',0x10:'ai',0x12:'o',0x13:'ō',0x14:'au' };
const S = { 0x3e:'ā',0x3f:'i',0x40:'ī',0x41:'u',0x42:'ū',0x43:'ṛ',0x46:'e',0x47:'ē',0x48:'ai',0x4a:'o',0x4b:'ō',0x4c:'au' };
const C = { 0x15:'k',0x16:'kh',0x17:'g',0x18:'gh',0x19:'ṅ',0x1a:'c',0x1b:'ch',0x1c:'j',0x1d:'jh',0x1e:'ñ',0x1f:'ṭ',0x20:'ṭh',0x21:'ḍ',0x22:'ḍh',0x23:'ṇ',
  0x24:'t',0x25:'th',0x26:'d',0x27:'dh',0x28:'n',0x2a:'p',0x2b:'ph',0x2c:'b',0x2d:'bh',0x2e:'m',0x2f:'y',0x30:'r',0x31:'ṟ',0x32:'l',0x33:'ḷ',0x35:'v',0x36:'ś',0x37:'ṣ',0x38:'s',0x39:'h' };
const NASAL = { k:'ṅ', g:'ṅ', c:'ñ', j:'ñ', ṭ:'ṇ', ḍ:'ṇ', t:'n', d:'n', p:'m', b:'m' };

const block = cp => cp >= 0xc00 && cp < 0xc80 ? 0xc00 : cp >= 0x900 && cp < 0x980 ? 0x900 : 0;

export function romanize(text) {
  const out = [];
  let open = false; // a consonant is waiting for its vowel
  let deva = false;
  const close = () => { if (open) out.push('a'); open = false; };
  for (const ch of text) {
    const cp = ch.codePointAt(0), b = block(cp), k = cp - b;
    if (cp === 0x200c || cp === 0x200d) continue;
    if (cp === 0x964 || cp === 0x965) { close(); out.push('.'); continue; }
    if (!b) { close(); out.push(ch); continue; }
    deva = b === 0x900;
    if (C[k]) { close(); out.push(C[k]); open = true; }
    else if (S[k]) { out.push(S[k]); open = false; }
    else if (k === 0x4d) open = false;
    else if (V[k]) { close(); out.push(V[k]); }
    else if (k === 2) { close(); out.push('\u0001' + (deva ? 'ṃ' : 'm')); }
    else if (k === 3) { close(); out.push('ḥ'); }
    else if (k === 0x3d) { close(); out.push('’'); }
  }
  close();
  let s = out.join('');
  // anusvara takes the shape of the next consonant inside a word
  s = s.replace(/\u0001(.)([kgcjṭḍtdpb])/g, (_, m, c) => NASAL[c] + c).replace(/\u0001(.)/g, '$1');
  // IAST writes Sanskrit e and o without a length mark, because they are always long
  if (deva) s = s.replace(/ē/g, 'e').replace(/ō/g, 'o');
  return s.replace(/\.$/, '');
}

// Lets a Telugu voice read Sanskrit with every vowel sounded.
export const toTelugu = t => [...t].map(ch => {
  const cp = ch.codePointAt(0);
  if (cp === 0x964 || cp === 0x965) return '.';
  return cp >= 0x900 && cp < 0x964 ? String.fromCodePoint(cp + 0x300) : ch;
}).join('');

const RX = /[\u0C15-\u0C39](?:\u0C4D[\u200C\u200D]?[\u0C15-\u0C39])*(?:[\u0C3E-\u0C4C]|\u0C4D\u200C?)?[\u0C00-\u0C03]*|[\u0C05-\u0C14][\u0C00-\u0C03]*|[\u0915-\u0939](?:\u094D[\u0915-\u0939])*(?:[\u093E-\u094C]|\u094D)?[\u0900-\u0903]*|[\u0904-\u0914][\u0900-\u0903]*/g;
export const aksharas = t => t.match(RX) || [];

// Letters and signs a text needs, as single characters (virama and joiners left out).
export const parts = t => [...new Set([...t].filter(ch => {
  const b = block(ch.codePointAt(0)), k = ch.codePointAt(0) - b;
  return b && k !== 0x4d && k !== 0x64 && k !== 0x65;
}))];

// Joined consonants in a text: అమ్మ has మ్మ.
export const clusters = t => t.match(/[\u0C15-\u0C39](?:\u0C4D[\u0C15-\u0C39])+|[\u0915-\u0939](?:\u094D[\u0915-\u0939])+/g) || [];

export const bare = t => t.replace(/[।॥.,?!“”"]/g, '').trim();
