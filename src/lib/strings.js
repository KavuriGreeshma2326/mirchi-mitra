// Every Telugu line the app says or shows lives here, so the wording can be changed in one place.
export const T = {
  appName: 'మిర్చి మిత్ర',
  prompt: 'ఏ రకం మిర్చి రేటు కావాలి? తేజ, 334, బ్యాడిగి?',
  tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
  listening: 'వింటున్నాను…',
  thinking: 'ఆలోచిస్తున్నాను…',
  speaking: 'చెబుతున్నాను…',
  heardLabel: 'విన్నది',
  replay: 'మళ్ళీ వినండి',
  demoBadge: 'DEMO DATA, నమూనా ధరలు',
  perQuintal: 'క్వింటాలుకు',
  chartLabel: 'గత 8 వారాల ధరలు',

  // The answer, in the order the spec gives it.
  rateLine: (name, rate) => `${name} రేటు ఈ రోజు క్వింటాలుకు ${rate} రూపాయలు.`,
  avgLine: (avg) => `గత నాలుగు వారాల సగటు ${avg} రూపాయలు.`,
  totalLine: (qty, total) => `${qty} క్వింటాళ్లకు సుమారు ${total} రూపాయలు.`,
  adviceAbove: (pct) => `సగటు కంటే ${pct} శాతం ఎక్కువ. అమ్మడం గురించి ఆలోచించవచ్చు.`,
  adviceBelow: (pct) => `సగటు కంటే ${pct} శాతం తక్కువ. నిల్వ చేసే వీలుంటే కొన్ని రోజులు ఆగవచ్చు.`,
  adviceNear: 'సగటుకు దగ్గరగా ఉంది. మీ అవసరాన్ని బట్టి నిర్ణయించండి.',
  disclaimer: 'ఇది సూచన మాత్రమే, హామీ కాదు.',

  // When things go wrong.
  noSpeech: 'ఏమీ వినపడలేదు. మళ్ళీ చెప్పండి.',
  noise: 'సరిగా వినపడలేదు. ఫోన్ దగ్గరగా పెట్టి మళ్ళీ చెప్పండి.',
  askVariety: 'ఏ రకం? తేజ, 334, బ్యాడిగి?',
  confirm: (name) => `${name} రేటేనా?`,
  pressButton: 'బటన్ నొక్కండి',
  noPredict: 'ఎప్పుడు పెరుగుతుందో నేను చెప్పలేను. గత వారాల రేట్లు చెప్తాను.',
  onlyChilli: 'నేను మిర్చి రేట్లు మాత్రమే చెప్పగలను.',
  micDenied: 'మైక్ అనుమతి ఇవ్వండి, లేదా బటన్ నొక్కండి.',
  unsupported: 'ఈ బ్రౌజర్ లో మాట గుర్తింపు లేదు. Chrome వాడండి, లేదా బటన్ నొక్కండి.',
  noVoice: 'ఈ ఫోన్ లో తెలుగు వాయిస్ లేదు. జవాబు రాతలో చూపిస్తున్నాను.',
  offline: 'ఇంటర్నెట్ లేదా మాట గుర్తింపు సేవ అందడం లేదు. మళ్ళీ నొక్కండి, లేదా బటన్ నొక్కండి.',
};
