// Lists every line Qi Yi can speak, with its clip key, as JSON on stdout.
// Run: node --experimental-strip-types scripts/voice-lines.ts > /tmp/lines.json
import { SITS, sitTimeline } from '../src/content/sits.ts';
import { moveTimeline } from '../src/content/moves.ts';
import { PATTERNS, breathTimeline } from '../src/lib/breath.ts';
import { co2Table, o2Table, tableTimeline } from '../src/lib/tables.ts';
import { voiceKey } from '../src/lib/voicekey.ts';

const texts = new Set<string>();
const add = (tl: { voice?: { text: string }[] }) => tl.voice?.forEach((v) => texts.add(v.text.trim()));
for (const s of SITS) for (const m of s.mins) add(sitTimeline(s, m));
for (const p of PATTERNS) for (const m of p.mins) add(breathTimeline(p, m));
for (const pb of [40, 90, 200]) {
  add(tableTimeline(co2Table(pb)));
  add(tableTimeline(o2Table(pb)));
}
add(moveTimeline());
console.log(JSON.stringify([...texts].map((text) => ({ key: voiceKey(text), text })), null, 1));
