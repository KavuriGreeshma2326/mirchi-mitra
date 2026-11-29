# Mirchi Mitra (మిర్చి మిత్ర)

A Telugu voice assistant prototype for chilli farmers around Guntur. A farmer asks today's price by voice ("ఈ రోజు తేజ రేటు ఎంత? అమ్మనా, ఆగనా?") and hears, in Telugu, the rate, how it compares with the last four weeks, and a plain suggestion.

Built for the Scaler x Wispr Flow "Build for Bharat" hackathon, Round 2. Theme: Livelihoods and small business.

> **The prices are SAMPLE DATA, not real market prices.** The app says so on screen ("DEMO DATA, నమూనా ధరలు").

## Start it (one command)

```
docker compose up --build
```

Then open http://localhost:8080 in Chrome. No keys, accounts or environment variables are needed. Stop it with Ctrl+C.

## What it does

1. The app shows and says: "ఏ రకం మిర్చి రేటు కావాలి? తేజ, 334, బ్యాడిగి?"
2. The farmer taps the mic once and speaks, for example "ఈ రోజు తేజ రేటు ఎంత?" or mixed Telugu and English, such as "ఈ రోజు 334 రేటు ఎంత? cold storage లో పెట్టనా?"
3. The app shows what it heard, finds the variety (Teja, 334 or Byadgi), and answers aloud and in text in four short lines:
   - today's rate,
   - the average of the previous four weeks,
   - one rule-based line (3% or more above the average: "think about selling"; 3% or more below: "you can wait if you can store"; otherwise "close to average, decide by your need"),
   - "ఇది సూచన మాత్రమే, హామీ కాదు." (This is only a suggestion, not a guarantee.)
4. If the farmer also says a quantity ("20 క్వింటాళ్లు"), the app adds the approximate total.

The advice comes only from the fixed 3% rule and the sample data. There is no AI model in the loop, so the app cannot invent a price or give different advice for the same numbers.

## When things go wrong

| Situation | What the app does |
|---|---|
| Nothing heard for 6 seconds | Says "ఏమీ వినపడలేదు. మళ్ళీ చెప్పండి." and listens again |
| Noise, low confidence or an unclear word | Greys out the heard text, says "సరిగా వినపడలేదు. ఫోన్ దగ్గరగా పెట్టి మళ్ళీ చెప్పండి." |
| Accent or spelling variant | Checks all three recognizer alternatives against the keyword list; a close spelling or a shaky match is confirmed first ("తేజ రేటేనా?", answer yes or no) |
| Mixed Telugu and English, digits, number words | All accepted. A fully English sentence still gets the Telugu answer. Hindi or other scripts count as not understood |
| Variety not found | Asks "ఏ రకం? తేజ, 334, బ్యాడిగి?" and listens again |
| Two misses in a row | Shows three big variety buttons that give the same answer when tapped |
| "Will the rate go up?" | Says it cannot say when, then gives the past rates |
| Other topics | Says it only tells chilli rates |
| Mic blocked, no speech support, no Telugu voice, no internet | Shows the answer as Telugu text, explains in one short Telugu line, and shows the buttons |

## What it depends on

- **Browser speech recognition** (Web Speech API, Telugu). In Chrome this uses the browser's own speech service, so it needs an internet connection and could change or stop without notice. Fallback: the variety buttons.
- **A Telugu voice on the device** for spoken replies. Many Android phones have one (install Telugu voice data in the text-to-speech settings if not). Desktop Chrome often has none. Fallback: the answer is shown as text and the app says so.
- **The sample price file** `src/data/prices.json`. No paid or keyed service is used, so nothing here can get costly. To use real prices later, replace this file with data from a mandi price source and keep the same shape.

Browsers usually block speech before the first tap, so the opening question is shown at once and spoken when the farmer presses the speaker button.

## Debug panel

Open the app with `?debug=1` on the end of the address (for example `https://your-link/?debug=1`). It shows whether speech recognition and a Telugu voice are available, and exactly what the recognizer heard (all alternatives and the confidence). Use it on a phone to tune the keyword list in `src/lib/matcher.js`.

## Develop and test (needs Node 22)

```
npm ci
npm test
npm run dev
```

## Project layout

```
src/
  App.jsx                  the voice flow and state
  lib/
    matcher.js             keywords, near matches, quantities, what the phone heard -> an outcome
    data.js                today's rate, 4-week average, the 3% rule
    replies.js             builds the Telugu answer lines
    strings.js             every Telugu line the app says or shows
    format.js              Indian digit grouping, percentages
  hooks/
    useSpeechRecognition.js   Telugu speech recognition wrapper (6-second silence timer)
    useSpeechSynthesis.js     Telugu text-to-speech wrapper (only speaks with a real Telugu voice)
  components/              mic button, reply card, chart, tap buttons, debug panel
  data/prices.json         SAMPLE weekly prices (not real)
  __tests__/               unit and render tests
Dockerfile, docker-compose.yml   build the site and serve it with nginx on port 8080
```

## Known limits

- Built for Chrome on Android. Other browsers show the tap buttons.
- Prices are sample data. Nothing here is financial advice.
- One flow only: ask a rate, hear an answer. No accounts, no history, no real market feed yet.

## How this was built

Built during the hackathon (27 to 30 Nov 2026) with the help of an AI coding assistant (Claude). The design follows the Activity 2 specification submitted in Round 1.
