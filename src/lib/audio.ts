import type { Timeline } from './timeline';

// Sessions are rendered into a single audio file before they start.
// An <audio> element keeps playing when the screen is locked, so the whole
// practice can be done with the phone face down and eyes closed.

export const SR = 11025;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647 - 0.5;
  };
}

function addChime(buf: Float32Array, at: number, freq: number, amp: number, decay = 2.2) {
  const partials: [number, number][] = [
    [1, 1],
    [2.76, 0.32],
    [5.4, 0.12],
  ];
  const start = Math.floor(at * SR);
  const len = Math.min(buf.length - start, Math.floor(decay * 2.5 * SR));
  for (const [m, g] of partials) {
    if (freq * m > SR * 0.45) continue; // would alias
    const w = (2 * Math.PI * freq * m) / SR;
    const d = decay / Math.sqrt(m);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.006) * Math.exp(-t / d);
      buf[start + i] += amp * g * env * Math.sin(w * i);
    }
  }
}

function addTone(buf: Float32Array, at: number, f0: number, f1: number, dur: number, amp: number) {
  const start = Math.floor(at * SR);
  const len = Math.min(buf.length - start, Math.floor(dur * SR));
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const p = i / len;
    ph += (2 * Math.PI * (f0 + (f1 - f0) * p)) / SR;
    const env = Math.sin(Math.PI * p) ** 2;
    buf[start + i] += amp * env * Math.sin(ph);
  }
}

/** A breath-like wash of filtered noise that swells on the inhale and ebbs on the exhale. */
function addBed(buf: Float32Array, tl: Timeline) {
  const r = rng(7);
  let lp = 0;
  let lp2 = 0;
  let segI = 0;
  const segs = tl.segments;
  for (let i = 0; i < buf.length; i++) {
    const t = i / SR;
    while (segI < segs.length - 1 && t >= segs[segI].end) segI++;
    const s = segs[segI];
    const p = Math.min(1, Math.max(0, (t - s.start) / (s.end - s.start || 1)));
    let level: number;
    if (tl.bed === 'ocean') {
      // slow, irregular swell like distant surf
      level = 0.18 + 0.14 * Math.sin((2 * Math.PI * t) / 11) + 0.06 * Math.sin((2 * Math.PI * t) / 4.3 + 1);
    } else if (s.kind === 'in') level = 0.12 + 0.5 * Math.sin((Math.PI / 2) * p);
    else if (s.kind === 'out') level = 0.12 + 0.5 * Math.cos((Math.PI / 2) * p);
    else level = 0.05;
    const cutoff = tl.bed === 'ocean' ? 0.05 : s.kind === 'in' ? 0.05 + 0.07 * p : 0.06;
    lp += cutoff * (r() - lp);
    lp2 += cutoff * (lp - lp2);
    buf[i] += lp2 * level * 3.2;
  }
}

export function renderSession(tl: Timeline, opts: { bed: boolean; cues: boolean }): Float32Array {
  const tail = 6;
  const buf = new Float32Array(Math.ceil((tl.total + tail) * SR));
  if (opts.bed && tl.bed !== 'none') addBed(buf, tl);
  addChime(buf, 0.05, 196, 0.32, 3);
  if (opts.cues) {
    for (const s of tl.segments) {
      if (s.start === 0) continue;
      if (s.kind === 'in' && tl.bed !== 'breath') addTone(buf, s.start, 262, 392, 0.7, 0.18);
      if (s.kind === 'hold' && tl.bed === 'none') addChime(buf, s.start, 165, 0.4, 2.4);
      if (s.kind === 'rest') {
        addTone(buf, s.start, 294, 440, 0.45, 0.25);
        addTone(buf, s.start + 0.5, 392, 587, 0.45, 0.22);
      }
      if (s.kind === 'in' && tl.bed === 'breath') addChime(buf, s.start, 523, 0.05, 0.6);
    }
    for (const p of tl.prompts) if (p.at > 1) addChime(buf, p.at, 392, 0.09, 1.4);
    for (const k of tl.ticks) addChime(buf, k.at, k.kind === 'pip' ? 880 : 660, k.kind === 'pip' ? 0.12 : 0.07, 0.25);
  }
  addChime(buf, tl.total, 196, 0.34, 3.2);
  addChime(buf, tl.total + 0.05, 294, 0.14, 3);
  // soft limiter
  for (let i = 0; i < buf.length; i++) buf[i] = Math.tanh(buf[i] * 1.2) * 0.85;
  return buf;
}

export function encodeWav(samples: Float32Array): Blob {
  const n = samples.length;
  const view = new DataView(new ArrayBuffer(44 + n * 2));
  const w = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF');
  view.setUint32(4, 36 + n * 2, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SR, true);
  view.setUint32(28, SR * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  w(36, 'data');
  view.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 0x7fff, true);
  return new Blob([view.buffer], { type: 'audio/wav' });
}

// Live sounds for the open-ended personal-best test.
let ctx: AudioContext | null = null;
export function liveCtx(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
export function liveChime(freq: number, amp = 0.2, decay = 1.6) {
  const a = liveCtx();
  if (!a) return;
  const t = a.currentTime;
  for (const [m, g] of [
    [1, 1],
    [2.76, 0.3],
  ]) {
    const o = a.createOscillator();
    const gn = a.createGain();
    o.frequency.value = freq * m;
    gn.gain.setValueAtTime(0, t);
    gn.gain.linearRampToValueAtTime(amp * g, t + 0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(gn);
    gn.connect(a.destination);
    o.start(t);
    o.stop(t + decay + 0.1);
  }
}

/** iOS only lets speech start from a tap; call this inside the Play handler. */
export function primeSpeech() {
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
}

export function speak(text: string) {
  try {
    if (!('speechSynthesis' in window) || document.visibilityState !== 'visible') return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.88;
    u.pitch = 0.95;
    u.volume = 0.9;
    window.speechSynthesis.speak(u);
  } catch {
    /* voice is a nicety */
  }
}

export function buzz(ms: number | number[]) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported on iOS */
  }
}
