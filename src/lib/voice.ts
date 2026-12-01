import type { Timeline } from './timeline';
import { SR, type VoiceClip } from './audio';
import { voiceKey } from './voicekey';

const cache = new Map<string, Float32Array>();
let decoder: BaseAudioContext | null = null;

function ctx(): BaseAudioContext | null {
  try {
    if (!decoder) {
      const OAC = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
      decoder = new OAC(1, 1, 22050);
    }
    return decoder;
  } catch {
    return null;
  }
}

function toMono(buf: AudioBuffer): Float32Array {
  const ch = buf.getChannelData(0);
  const ratio = buf.sampleRate / SR;
  const out = new Float32Array(Math.floor(ch.length / ratio));
  for (let i = 0; i < out.length; i++) {
    // average the source samples that fall into this output sample (simple low-pass + resample)
    const a = Math.floor(i * ratio);
    const b = Math.max(a + 1, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = a; j < b && j < ch.length; j++) sum += ch[j];
    out[i] = sum / (b - a);
  }
  return out;
}

async function clip(text: string): Promise<Float32Array | null> {
  const hit = cache.get(text);
  if (hit) return hit;
  const c = ctx();
  if (!c) return null;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}voice/${voiceKey(text)}.mp3`);
    if (!res.ok) return null;
    const data = await res.arrayBuffer();
    const decoded = await new Promise<AudioBuffer>((ok, bad) => {
      const p = c.decodeAudioData(data, ok, bad);
      if (p && typeof p.then === 'function') p.then(ok, bad);
    });
    const mono = toMono(decoded);
    cache.set(text, mono);
    return mono;
  } catch {
    return null;
  }
}

/** Loads the recorded voice for a session. Returns the clips found and the lines that were missing. */
export async function loadVoice(tl: Timeline): Promise<{ clips: VoiceClip[]; missing: string[] }> {
  const lines = tl.voice ?? [];
  const got = await Promise.all(lines.map((l) => clip(l.text)));
  const clips: VoiceClip[] = [];
  const missing: string[] = [];
  got.forEach((s, i) => (s ? clips.push({ at: lines[i].at, samples: s }) : missing.push(lines[i].text)));
  return { clips, missing };
}
