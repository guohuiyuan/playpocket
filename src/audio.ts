let context: AudioContext | undefined;
export function audio() {
  if (!context) context = new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}
export function tone(note: number, duration = 0.52, delay = 0) {
  const ctx = audio(),
    now = ctx.currentTime + delay,
    o = ctx.createOscillator(),
    gain = ctx.createGain();
  o.frequency.value = 440 * 2 ** ((note - 69) / 12);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.23, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  o.connect(gain).connect(ctx.destination);
  o.start(now);
  o.stop(now + duration + 0.02);
  return o;
}
