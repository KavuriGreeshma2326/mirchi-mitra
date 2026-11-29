import { describe, it, expect } from 'vitest';
import {
  interpret,
  interpretYesNo,
  parseQuantity,
  normalize,
  levenshtein,
  exactVarieties,
  nearVariety,
} from '../lib/matcher.js';

describe('interpret: a variety heard clearly', () => {
  it('finds Teja in the spec example, ignoring the sell and hold words', () => {
    expect(interpret(['ఈ రోజు తేజ రేటు ఎంత? అమ్మనా, ఆగనా?'], 0.9)).toMatchObject({ type: 'answer', key: 'teja' });
  });
  it('handles mixed Telugu and English', () => {
    expect(interpret(['ఈ రోజు 334 రేటు ఎంత cold storage లో పెట్టనా'], 0.9)).toMatchObject({ type: 'answer', key: '334' });
  });
  it('accepts single words, as in the spec tests', () => {
    expect(interpret(['334'], 0.9)).toMatchObject({ type: 'answer', key: '334' });
    expect(interpret(['బ్యాడిగి'], 0.9)).toMatchObject({ type: 'answer', key: 'byadgi' });
    expect(interpret(['తేజ రేటు ఎంత'], 0.9)).toMatchObject({ type: 'answer', key: 'teja' });
  });
  it('accepts 334 said as Telugu number words', () => {
    expect(interpret(['మూడు వందల ముప్పై నాలుగు రేటు'], 0.9)).toMatchObject({ key: '334' });
    expect(interpret(['మూడు ముప్పై నాలుగు రేటు'], 0.9)).toMatchObject({ key: '334' });
  });
  it('accepts an all-English sentence', () => {
    expect(interpret(['what is the teja rate today'], 0.9)).toMatchObject({ type: 'answer', key: 'teja' });
    expect(interpret(['three thirty four rate'], 0.9)).toMatchObject({ type: 'answer', key: '334' });
  });
  it('does not read 1334 or 3340 as 334', () => {
    expect(interpret(['1334 రేటు'], 0.9).type).toBe('askVariety');
    expect(interpret(['3340 రేటు'], 0.9).type).toBe('askVariety');
  });
  it('treats a missing confidence as unknown, not as low', () => {
    expect(interpret(['తేజ రేటు'], null).type).toBe('answer');
  });
});

describe('interpret: accents and misheard words', () => {
  it('confirms a close spelling instead of answering', () => {
    expect(interpret(['టేజ రేటు ఎంత'], 0.9)).toMatchObject({ type: 'confirm', key: 'teja' });
    expect(interpret(['tejaa rate'], 0.9)).toMatchObject({ type: 'confirm', key: 'teja' });
    expect(interpret(['byadgy rate'], 0.9)).toMatchObject({ type: 'confirm', key: 'byadgi' });
  });
  it('uses a lower-ranked alternative, but confirms it', () => {
    expect(interpret(['రేటు ఎంత', 'తేజ రేటు ఎంత'], 0.9)).toMatchObject({ type: 'confirm', key: 'teja' });
  });
  it('confirms an exact match when the recognizer was not confident', () => {
    expect(interpret(['తేజ రేటు'], 0.4)).toMatchObject({ type: 'confirm', key: 'teja' });
  });
  it('asks when two varieties are named', () => {
    expect(interpret(['తేజ లేదా 334 రేటు'], 0.9).type).toBe('askVariety');
  });
});

describe('interpret: when things go wrong', () => {
  it('reports silence', () => {
    expect(interpret([], null).type).toBe('noSpeech');
    expect(interpret(['   '], 0.9).type).toBe('noSpeech');
  });
  it('treats low confidence with no variety as noise', () => {
    expect(interpret(['ఈ రోజు రేటు'], 0.3).type).toBe('noise');
  });
  it('treats a single unknown word as noise', () => {
    expect(interpret(['అ'], 0.9).type).toBe('noise');
  });
  it('treats Hindi as not understood', () => {
    expect(interpret(['आज तेजा का भाव क्या है'], 0.9).type).toBe('noise');
  });
  it('asks which variety when it sounds like a rate question', () => {
    expect(interpret(['ఈ రోజు రేటు ఎంత'], 0.9).type).toBe('askVariety');
    expect(interpret(['what is the price today'], 0.9).type).toBe('askVariety');
  });
  it('flags rate predictions and still answers when a variety is named', () => {
    expect(interpret(['తేజ రేటు పెరుగుతుందా'], 0.9)).toMatchObject({ type: 'answer', key: 'teja', predict: true });
    expect(interpret(['రేటు పెరుగుతుందా'], 0.9)).toMatchObject({ type: 'askVariety', predict: true });
  });
  it('says it only does chilli rates for other topics', () => {
    expect(interpret(['ఈ రోజు వాతావరణం ఎలా ఉంది'], 0.9).type).toBe('offTopic');
  });
});

describe('quantity', () => {
  it('reads digits next to a quintal word', () => {
    expect(parseQuantity('20 క్వింటాళ్లు')).toBe(20);
    expect(parseQuantity('2.5 quintals')).toBe(2.5);
    expect(parseQuantity('20క్వింటాళ్లు')).toBe(20);
  });
  it('reads Telugu number words', () => {
    expect(parseQuantity('ఇరవై క్వింటాళ్లు')).toBe(20);
    expect(parseQuantity('ఇరవై ఐదు క్వింటాళ్లు')).toBe(25);
    expect(parseQuantity('వంద క్వింటాళ్లు')).toBe(100);
    expect(parseQuantity('రెండు వందల యాభై క్వింటాళ్లు')).toBe(250);
  });
  it('returns null when there is no quantity', () => {
    expect(parseQuantity('తేజ రేటు ఎంత')).toBeNull();
    expect(parseQuantity('334 రేటు')).toBeNull();
  });
  it('is carried through interpret', () => {
    expect(interpret(['తేజ రేటు 20 క్వింటాళ్లు'], 0.9)).toMatchObject({ key: 'teja', quantity: 20 });
  });
});

describe('yes or no after "is it Teja?"', () => {
  it('understands Telugu and English', () => {
    expect(interpretYesNo(['అవును'])).toBe('yes');
    expect(interpretYesNo(['yes'])).toBe('yes');
    expect(interpretYesNo(['కాదు'])).toBe('no');
    expect(interpretYesNo(['no no'])).toBe('no');
  });
  it('says unclear for anything else', () => {
    expect(interpretYesNo(['తేజ'])).toBe('unclear');
    expect(interpretYesNo([])).toBe('unclear');
  });
});

describe('helpers', () => {
  it('normalize strips punctuation and joiners but keeps decimals', () => {
    expect(normalize('  తేజ, రేటు?  ')).toBe('తేజ రేటు');
    expect(normalize('2.5 Quintals!')).toBe('2.5 quintals');
    expect(normalize('తేజ\u200c రేటు')).toBe('తేజ రేటు');
  });
  it('levenshtein counts code points', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('తేజ', 'టేజ')).toBe(1);
    expect(levenshtein('', 'abc')).toBe(3);
  });
  it('exactVarieties and nearVariety work on normalized text', () => {
    expect([...exactVarieties('తేజ రేటు')]).toEqual(['teja']);
    expect(nearVariety('టేజ రేటు')).toBe('teja');
    expect(nearVariety('వాతావరణం ఎలా')).toBeNull();
  });
});
