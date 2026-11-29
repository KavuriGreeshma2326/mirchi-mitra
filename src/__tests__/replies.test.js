import { describe, it, expect } from 'vitest';
import { analyse } from '../lib/data.js';
import { buildReply } from '../lib/replies.js';
import { T } from '../lib/strings.js';

describe('buildReply: the three spec cases', () => {
  it('Teja is above average, so it offers the selling line', () => {
    expect(buildReply(analyse('teja'))).toEqual([
      'తేజ రేటు ఈ రోజు క్వింటాలుకు 13,800 రూపాయలు.',
      'గత నాలుగు వారాల సగటు 13,200 రూపాయలు.',
      'సగటు కంటే 4.5 శాతం ఎక్కువ. అమ్మడం గురించి ఆలోచించవచ్చు.',
      'ఇది సూచన మాత్రమే, హామీ కాదు.',
    ]);
  });
  it('334 is below average, so it offers the waiting line', () => {
    expect(buildReply(analyse('334'))).toEqual([
      '334 రేటు ఈ రోజు క్వింటాలుకు 11,900 రూపాయలు.',
      'గత నాలుగు వారాల సగటు 12,300 రూపాయలు.',
      'సగటు కంటే 3.3 శాతం తక్కువ. నిల్వ చేసే వీలుంటే కొన్ని రోజులు ఆగవచ్చు.',
      'ఇది సూచన మాత్రమే, హామీ కాదు.',
    ]);
  });
  it('Byadgi is near average, so it offers the neutral line', () => {
    expect(buildReply(analyse('byadgi'))).toEqual([
      'బ్యాడిగి రేటు ఈ రోజు క్వింటాలుకు 16,500 రూపాయలు.',
      'గత నాలుగు వారాల సగటు 16,450 రూపాయలు.',
      'సగటుకు దగ్గరగా ఉంది. మీ అవసరాన్ని బట్టి నిర్ణయించండి.',
      'ఇది సూచన మాత్రమే, హామీ కాదు.',
    ]);
  });
});

describe('buildReply: extras', () => {
  it('adds the total after the average line when a quantity was heard', () => {
    const lines = buildReply(analyse('teja'), 20);
    expect(lines[2]).toBe('20 క్వింటాళ్లకు సుమారు 2,76,000 రూపాయలు.');
    expect(lines).toHaveLength(5);
  });
  it('puts the "I cannot predict" line first when asked about the future', () => {
    const lines = buildReply(analyse('teja'), null, { predict: true });
    expect(lines[0]).toBe(T.noPredict);
  });
  it('always ends with the disclaimer', () => {
    ['teja', '334', 'byadgi'].forEach((key) => {
      const lines = buildReply(analyse(key), 5, { predict: true });
      expect(lines[lines.length - 1]).toBe(T.disclaimer);
    });
  });
});
