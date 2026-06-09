const KEY_FREQUENCIES: Record<string, number> = {
  // Natural notes
  C: 261.63,
  D: 293.66,
  E: 329.63,
  F: 349.23,
  G: 392.0,
  A: 440.0,
  B: 493.88,

  // Sharps
  "C#": 277.18,
  "D#": 311.13,
  "F#": 369.99,
  "G#": 415.3,
  "A#": 466.16,

  // Flats (alternate spellings)
  Db: 277.18,
  Eb: 311.13,
  Gb: 369.99,
  Ab: 415.3,
  Bb: 466.16,

  // Written-out flat names (e.g. stored as "B Flat" in DB)
  "C Flat": 246.94,
  "D Flat": 277.18,
  "E Flat": 311.13,
  "F Flat": 329.63,
  "G Flat": 369.99,
  "A Flat": 415.3,
  "B Flat": 466.16,

  // Written-out sharp names
  "C Sharp": 277.18,
  "D Sharp": 311.13,
  "E Sharp": 369.99,
  "F Sharp": 369.99,
  "G Sharp": 415.3,
  "A Sharp": 466.16,
};

export function playKey(keyName: string, durationMs = 3000): void {
  const freq = KEY_FREQUENCIES[keyName] ?? KEY_FREQUENCIES[keyName.trim()];
  if (!freq) return;

  const ctx = new AudioContext();
  const duration = durationMs / 1000;

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(freq, ctx.currentTime);

  // Smooth fade-out so it doesn't click at the end
  gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + duration);

  oscillator.onended = () => ctx.close();
}
