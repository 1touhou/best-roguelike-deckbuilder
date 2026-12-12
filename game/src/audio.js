// Synthesized sound: every effect and the ambient pad are WebAudio
// oscillators and filtered noise — no audio files ship with the game.

let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.15, freq = 1200, q = 0.8, delay = 0, type = 'bandpass' } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  draw() { noise(0.09, { gain: 0.05, freq: 2600 }); },
  playCard() { noise(0.12, { gain: 0.1, freq: 1800 }); tone(520, 0.1, { type: 'triangle', gain: 0.06 }); },
  attack() { noise(0.16, { gain: 0.18, freq: 700, type: 'lowpass' }); tone(160, 0.18, { type: 'sawtooth', gain: 0.1, slideTo: 60 }); },
  heavyHit() { noise(0.3, { gain: 0.28, freq: 420, type: 'lowpass' }); tone(90, 0.35, { type: 'sine', gain: 0.3, slideTo: 40 }); },
  block() { tone(340, 0.14, { type: 'square', gain: 0.05 }); tone(510, 0.12, { type: 'square', gain: 0.04, delay: 0.03 }); },
  poison() { tone(700, 0.25, { type: 'sine', gain: 0.08, slideTo: 240 }); noise(0.2, { gain: 0.05, freq: 3200 }); },
  burn() { noise(0.35, { gain: 0.14, freq: 900 }); tone(220, 0.3, { type: 'sawtooth', gain: 0.05, slideTo: 440 }); },
  hurt() { tone(200, 0.22, { type: 'sawtooth', gain: 0.12, slideTo: 90 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.3, { type: 'sine', gain: 0.09, delay: i * 0.09 })); },
  gold() { tone(1320, 0.12, { type: 'triangle', gain: 0.1 }); tone(1760, 0.2, { type: 'triangle', gain: 0.09, delay: 0.07 }); },
  relic() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.45, { type: 'triangle', gain: 0.11, delay: i * 0.11 })); },
  potion() { tone(600, 0.18, { type: 'sine', gain: 0.1, slideTo: 980 }); noise(0.15, { gain: 0.05, freq: 2400 }); },
  endTurn() { tone(392, 0.16, { type: 'triangle', gain: 0.09 }); tone(294, 0.22, { type: 'triangle', gain: 0.09, delay: 0.1 }); },
  enemyDie() { tone(320, 0.5, { type: 'sawtooth', gain: 0.1, slideTo: 50 }); noise(0.45, { gain: 0.12, freq: 500, type: 'lowpass' }); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.6, { type: 'triangle', gain: 0.13, delay: i * 0.16 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.7, { type: 'triangle', gain: 0.12, delay: i * 0.22 })); },
  click() { tone(760, 0.06, { type: 'triangle', gain: 0.06 }); },
  denied() { tone(180, 0.16, { type: 'square', gain: 0.07 }); },
};

// A slow two-oscillator pad with a wandering filter: flooded-library hush.
export function startAmbient() {
  if (!ensureAudio() || ambientNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const oscs = [110, 164.8, 220].map((f) => {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.connect(filter);
    o.start();
    return o;
  });
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  filter.connect(gain).connect(master);
  ambientNodes = { oscs, lfo, gain };
}
