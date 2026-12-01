// Renders a whole session to a WAV exactly as the app does, for listening tests.
// Run: node --experimental-strip-types scripts/render-sample.ts <move|sit:<id>:<mins>|breathe:<id>:<mins>|co2:<pb>> out.wav
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { SR, encodeWav, renderSession, type VoiceClip } from '../src/lib/audio.ts';
import { voiceKey } from '../src/lib/voicekey.ts';
import { SITS, sitTimeline } from '../src/content/sits.ts';
import { moveTimeline } from '../src/content/moves.ts';
import { PATTERNS, breathTimeline } from '../src/lib/breath.ts';
import { co2Table, tableTimeline } from '../src/lib/tables.ts';

const [spec, out] = process.argv.slice(2);
const [kind, id, n] = spec.split(':');
const tl =
  kind === 'move' ? moveTimeline()
  : kind === 'sit' ? sitTimeline(SITS.find((s) => s.id === id)!, Number(n))
  : kind === 'breathe' ? breathTimeline(PATTERNS.find((p) => p.id === id)!, Number(n))
  : tableTimeline(co2Table(Number(id)));

const clips: VoiceClip[] = (tl.voice ?? []).map((v) => {
  const raw = execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-i', `public/voice/${voiceKey(v.text)}.mp3`, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-']);
  return { at: v.at, samples: new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4) };
});
const wav = encodeWav(renderSession(tl, { bed: true, cues: true }, clips));
writeFileSync(out, Buffer.from(await wav.arrayBuffer()));
console.log(`${spec}: ${Math.round(tl.total)} s, ${clips.length} voice lines`);
