// Harbour sounds, synthesised: no audio files, nothing fetched. A soft
// water loop under short cues for the cast, the bite and the landing.
let ctx = null;
let muted = false;
let waterGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  // Looping filtered noise, breathing slowly, for water against the piles.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  waterGain = ctx.createGain();
  waterGain.gain.value = muted ? 0 : 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(waterGain.gain);
  src.connect(filter).connect(waterGain).connect(ctx.destination);
  src.start();
  lfo.start();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function splashCue(big) {
  if (!ctx || muted) return;
  const dur = big ? 0.45 : 0.22;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = big ? 700 : 1100;
  const g = ctx.createGain();
  g.gain.value = big ? 0.22 : 0.1;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
}

export const cue = {
  cast: () => tone(620, 0.28, 'sine', 0.05, 180),
  plop: () => splashCue(false),
  nibble: () => tone(880, 0.09, 'triangle', 0.06),
  bite: () => { tone(1174, 0.16, 'triangle', 0.14); tone(1568, 0.2, 'triangle', 0.12, null, 0.09); },
  hook: () => splashCue(true),
  landed: () => { splashCue(true); [523, 659, 784].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.11)); },
  escaped: () => tone(392, 0.4, 'sine', 0.1, 196),
  coin: () => { tone(1318, 0.12, 'square', 0.045); tone(1760, 0.22, 'square', 0.04, null, 0.07); },
  denied: () => tone(220, 0.18, 'square', 0.05, 185),
};

export function toggleMute() {
  muted = !muted;
  if (waterGain) waterGain.gain.value = muted ? 0 : 0.05;
  return muted;
}
export function isMuted() { return muted; }
