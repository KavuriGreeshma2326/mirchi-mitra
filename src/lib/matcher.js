// Turns what the phone heard into one outcome the app can act on.
// Voice input is messy, so this file handles accents (spelling variants and near matches),
// mixed Telugu and English, numbers said as words, and low-confidence results.

export const LOW_CONFIDENCE = 0.6;

// Every spelling we expect for each variety. Add new spellings here after phone tests.
export const KEYWORDS = {
  teja: ['తేజ', 'తెజ', 'టేజా', 'teja', 'tej', 's17', 's 17'],
  334: [
    '334',
    'మూడు వందల ముప్పై నాలుగు',
    'మూడొందల ముప్పై నాలుగు',
    'మూడు ముప్పై నాలుగు',
    'three hundred thirty four',
    'three hundred and thirty four',
    'three thirty four',
    'three three four',
  ],
  byadgi: [
    'బ్యాడిగి', 'బ్యాడగి', 'బ్యాడ్గి', 'బ్యాడిగీ',
    'byadgi', 'byadagi', 'byadigi', 'badagi', 'bedgi',
  ],
};

const RATE_WORDS = [
  'రేటు', 'రేట్', 'రేట్లు', 'ధర', 'ధరలు', 'ఎంత', 'మిర్చి',
  'rate', 'price', 'cost', 'how much', 'chilli', 'chili', 'mirchi',
];

const PREDICT_WORDS = [
  'పెరుగుతుందా', 'తగ్గుతుందా', 'పెరుగుతుందో', 'తగ్గుతుందో', 'పెరుగుతుంది', 'తగ్గుతుంది', 'పెరిగే', 'తగ్గే',
  'will it rise', 'will it go', 'go up', 'going up', 'go down', 'going down', 'forecast', 'predict',
];

const YES_WORDS = ['అవును', 'అవునండి', 'ఔను', 'ఔనండి', 'హా', 'యెస్', 'yes', 'yeah', 'yep', 'ya', 'ok', 'okay', 'correct', 'right', 'sure'];
const NO_WORDS = ['కాదు', 'కాదండి', 'లేదు', 'లేదండి', 'వద్దు', 'నో', 'no', 'nope', 'wrong', 'not'];

// Telugu number words, used for quantities such as "ఇరవై ఐదు క్వింటాళ్లు" (25 quintals).
const NUMBER_WORDS = {
  ఒక: 1, ఒకటి: 1, రెండు: 2, మూడు: 3, నాలుగు: 4, ఐదు: 5, అయిదు: 5, ఆరు: 6, ఏడు: 7, ఎనిమిది: 8, తొమ్మిది: 9,
  పది: 10, పదకొండు: 11, పన్నెండు: 12, పదమూడు: 13, పద్నాలుగు: 14, పదిహేను: 15, పదహారు: 16, పదిహేడు: 17,
  పద్దెనిమిది: 18, పంతొమ్మిది: 19, పందొమ్మిది: 19,
  ఇరవై: 20, ముప్పై: 30, నలభై: 40, యాభై: 50, అరవై: 60, డెబ్బై: 70, ఎనభై: 80, తొంభై: 90,
};
const HUNDRED_WORDS = ['వంద', 'వందల', 'వందలు'];

// Lower-case, strip punctuation and invisible joiners, keep decimals like 2.5.
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/(\d)\.(\d)/g, '$1\u0001$2')
    .replace(/[.,!?;:"'()[\]{}|\\/<>~`@#$%^&*_+=\-–—…।]/g, ' ')
    .replace(/\u0001/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text) {
  const norm = normalize(text);
  return norm ? norm.split(' ').length : 0;
}

export function levenshtein(a, b) {
  const s = Array.from(a);
  const t = Array.from(b);
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;
  let previous = Array.from({ length: t.length + 1 }, (_, j) => j);
  for (let i = 1; i <= s.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= t.length; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return previous[t.length];
}

function includesKeyword(norm, keyword) {
  const k = normalize(keyword);
  if (!k) return false;
  if (/^[a-z0-9 ]+$/.test(k)) {
    // Digits and English words must match as whole words, so "334" never matches "1334".
    return new RegExp(`(^|[^a-z0-9])${k}([^a-z0-9]|$)`).test(norm);
  }
  return norm.includes(k);
}

// Varieties named in this text, by exact keyword.
export function exactVarieties(norm) {
  const found = new Set();
  Object.entries(KEYWORDS).forEach(([key, words]) => {
    if (words.some((word) => includesKeyword(norm, word))) found.add(key);
  });
  return found;
}

// Single-word keywords we are willing to compare spelling against (not numbers).
const NEAR_CANDIDATES = Object.entries(KEYWORDS).flatMap(([key, words]) =>
  words
    .filter((word) => !/\s/.test(word) && !/^\d+$/.test(word) && Array.from(word).length >= 3)
    .map((word) => [key, word]),
);

// A close but not exact spelling, for example "టేజ" for "తేజ". Returns a variety only
// when exactly one variety is the closest.
export function nearVariety(norm) {
  let best = Infinity;
  let keys = new Set();
  norm.split(' ').forEach((token) => {
    if (Array.from(token).length < 3) return;
    NEAR_CANDIDATES.forEach(([key, word]) => {
      const limit = Array.from(word).length <= 4 ? 1 : 2;
      const distance = levenshtein(token, word);
      if (distance === 0 || distance > limit) return;
      if (distance < best) {
        best = distance;
        keys = new Set([key]);
      } else if (distance === best) {
        keys.add(key);
      }
    });
  });
  return keys.size === 1 ? [...keys][0] : null;
}

function wordsToNumber(words) {
  let total = 0;
  let current = 0;
  words.forEach((word) => {
    if (HUNDRED_WORDS.includes(word)) {
      total += (current || 1) * 100;
      current = 0;
    } else if (NUMBER_WORDS[word] !== undefined) {
      current += NUMBER_WORDS[word];
    }
  });
  return total + current;
}

// "20 క్వింటాళ్లు", "2.5 quintals", "ఇరవై ఐదు క్వింటాళ్లు" -> a number, otherwise null.
export function parseQuantity(text) {
  const norm = normalize(text);
  const digits = norm.match(/(\d+(?:\.\d+)?)\s*(?:క్వింటా\S*|quintals?|qtls?)/u);
  if (digits) {
    const value = Number(digits[1]);
    return value > 0 ? value : null;
  }
  const tokens = norm.split(' ');
  const unitIndex = tokens.findIndex((t) => t.startsWith('క్వింటా') || /^(quintals?|qtls?)$/.test(t));
  if (unitIndex <= 0) return null;
  const words = [];
  for (let i = unitIndex - 1; i >= 0 && words.length < 4; i -= 1) {
    const token = tokens[i];
    if (NUMBER_WORDS[token] !== undefined || HUNDRED_WORDS.includes(token)) words.unshift(token);
    else break;
  }
  if (words.length === 0) return null;
  return wordsToNumber(words) || null;
}

// Hindi, Tamil, Urdu and other scripts count as "not understood". Telugu and English do not.
function hasForeignScript(text) {
  return /[\u0600-\u06FF\u0900-\u097F\u0980-\u0BFF\u0C80-\u0DFF]/u.test(text);
}

function hasAny(norm, words) {
  return words.some((word) => norm.includes(word));
}

// Outcomes:
//   noSpeech    nothing was heard
//   noise       heard something, but not clearly enough to use
//   answer      a variety was heard clearly (may carry quantity and predict flags)
//   confirm     a variety was probably heard: ask "is it ...?" first
//   askVariety  it sounds like a rate question but no variety was heard
//   offTopic    understood, but it is not about chilli rates
export function interpret(alternatives, confidence = null) {
  const alts = (alternatives || []).map((a) => String(a ?? '').trim()).filter(Boolean);
  if (alts.length === 0) return { type: 'noSpeech' };

  const norms = alts.map(normalize);
  const predict = norms.some((n) => hasAny(n, PREDICT_WORDS));
  const quantity = alts.map(parseQuantity).find((q) => q) ?? null;
  const lowConfidence = confidence !== null && confidence < LOW_CONFIDENCE;

  // 1. Exact keyword, checking every alternative in rank order.
  for (let i = 0; i < norms.length; i += 1) {
    const found = exactVarieties(norms[i]);
    if (found.size > 1) return { type: 'askVariety', predict };
    if (found.size === 1) {
      const key = [...found][0];
      // A match that only shows up in a lower-ranked alternative, or in a shaky
      // result, is confirmed with the farmer before answering.
      if (i > 0 || lowConfidence) return { type: 'confirm', key, predict, quantity };
      return { type: 'answer', key, predict, quantity };
    }
  }

  // 2. A close spelling.
  for (let i = 0; i < norms.length; i += 1) {
    const key = nearVariety(norms[i]);
    if (key) return { type: 'confirm', key, predict, quantity };
  }

  // 3. No variety found.
  if (hasForeignScript(alts[0])) return { type: 'noise' };
  if (lowConfidence) return { type: 'noise' };
  if (countWords(alts[0]) < 2) return { type: 'noise' };
  if (predict || hasAny(norms[0], RATE_WORDS)) return { type: 'askVariety', predict };
  return { type: 'offTopic' };
}

// Used after "is it Teja?": answers 'yes', 'no' or 'unclear'.
export function interpretYesNo(alternatives) {
  const tokens = (alternatives || []).flatMap((a) => normalize(a).split(' ')).filter(Boolean);
  if (tokens.some((t) => NO_WORDS.includes(t))) return 'no';
  if (tokens.some((t) => YES_WORDS.includes(t))) return 'yes';
  return 'unclear';
}
