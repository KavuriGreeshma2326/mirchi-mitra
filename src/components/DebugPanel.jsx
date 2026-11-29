// Hidden panel (open the app with ?debug=1). Use it on the phone to see exactly what the
// recognizer heard, so the keyword list in src/lib/matcher.js can be tuned.
export default function DebugPanel({ recognitionSupported, synth, phase, info, lastError }) {
  return (
    <section className="rounded-2xl border-2 border-dashed border-neutral-400 p-3 text-base" aria-label="debug">
      <h2 className="font-bold">DEBUG</h2>
      <ul className="mt-2 space-y-1 break-words">
        <li>Speech recognition supported: {String(recognitionSupported)}</li>
        <li>Speech synthesis supported: {String(synth.supported)}</li>
        <li>Telugu voice available: {String(synth.voiceAvailable)}{synth.voice ? ` (${synth.voice.name})` : ''}</li>
        <li>Voices found on this device: {synth.voices.length}</li>
        <li>Phase: {phase}</li>
        <li>Browser says online: {String(navigator.onLine)}</li>
        <li>Last recognition error: {lastError || 'none'}</li>
        {info ? (
          <>
            <li>Confidence: {info.confidence === null ? 'unknown' : info.confidence.toFixed(2)}</li>
            {info.alternatives.map((alt, index) => (
              <li key={`${index}-${alt}`}>
                Heard {index + 1}: {alt}
              </li>
            ))}
            <li>Result: {JSON.stringify(info.result)}</li>
          </>
        ) : (
          <li>Nothing heard yet.</li>
        )}
      </ul>
    </section>
  );
}
