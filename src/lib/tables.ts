import type { Segment, Timeline } from './timeline';

export interface Round {
  rest: number;
  hold: number;
}

/** Round to 5 s for comfortable numbers, but never round a short hold up past its target. */
const r5 = (s: number) => (s >= 20 ? Math.floor(s / 5) * 5 : Math.max(5, Math.floor(s)));

/** Tables need a meaningful baseline; very long holds belong with a coach. */
export const MIN_PB = 30;
export const MAX_HOLD = 240;

/**
 * CO2 table: the hold stays the same while the rest between holds shrinks.
 * Trains tolerance to the urge to breathe. Hold is half of your personal best.
 */
export function co2Table(pb: number): Round[] {
  const hold = Math.min(MAX_HOLD * 0.75, r5(pb * 0.5));
  return Array.from({ length: 8 }, (_, i) => ({ rest: Math.max(15, 120 - i * 15), hold }));
}

/**
 * O2 table: the rest stays at two minutes while the hold grows from
 * about half to about 80% of your personal best. Trains low-oxygen tolerance.
 */
export function o2Table(pb: number): Round[] {
  const lo = pb * 0.5;
  const hi = pb * 0.8;
  return Array.from({ length: 8 }, (_, i) => ({ rest: 120, hold: Math.min(MAX_HOLD, r5(lo + ((hi - lo) * i) / 7)) }));
}

export const RECOVERY_SECS = 60;

export function tableTimeline(rounds: Round[]): Timeline {
  const segments: Segment[] = [];
  const ticks: Timeline['ticks'] = [];
  const voice: NonNullable<Timeline['voice']> = [];
  let t = 0;
  rounds.forEach((r, i) => {
    voice.push({ at: t + 1.5, text: i === 0 ? 'Relaxed breathing. Let each breath out be longer than the breath in.' : 'Breathe. Three recovery breaths, then let it go soft.' });
    if (r.rest >= 16) voice.push({ at: t + r.rest - 11, text: 'Breathe out gently. Then one full, relaxed breath.' });
    voice.push({ at: t + r.rest + 0.2, text: `Round ${i + 1}. Hold.` });
    if (r.hold >= 45) voice.push({ at: t + r.rest + Math.round(r.hold / 2), text: 'Halfway. Stay loose.' });
    const n = i + 1;
    segments.push({ kind: 'rest', label: 'Breathe', start: t, end: t + r.rest, size: 0.62, round: n, speak: i === 0 ? 'Relaxed breathing. Exhale longer than you inhale.' : 'Breathe. Three recovery breaths, then relax.' });
    if (r.rest >= 20) ticks.push({ at: t + r.rest - 10, kind: 'tick' });
    for (const k of [3, 2, 1]) ticks.push({ at: t + r.rest - k, kind: 'pip' });
    t += r.rest;
    segments.push({ kind: 'hold', label: 'Hold', start: t, end: t + r.hold, size: 0.62, round: n, speak: `Round ${n}. Full relaxed breath. Hold.` });
    for (let s = 30; s < r.hold; s += 30) ticks.push({ at: t + s, kind: 'tick' });
    t += r.hold;
  });
  segments.push({ kind: 'rest', label: 'Recover', start: t, end: t + RECOVERY_SECS, size: 0.5, speak: 'Breathe. Table complete. Recovery breaths, then rest.' });
  voice.push({ at: t + 1.5, text: 'Breathe. The table is complete. Recovery breaths, then rest. No more holds today.' });
  t += RECOVERY_SECS;
  return { total: t, segments, prompts: [], ticks, bed: 'none', voice };
}

export const tableMins = (rounds: Round[]) => Math.round((rounds.reduce((a, r) => a + r.rest + r.hold, 0) + RECOVERY_SECS) / 60);

export const fmt = (s: number) => {
  s = Math.max(0, Math.round(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Which table to suggest today: alternate types, never two tables on one day. */
export function suggestTable(history: { date: string; table: 'co2' | 'o2' }[], today: string): 'co2' | 'o2' | 'rest' {
  if (history.some((h) => h.date === today)) return 'rest';
  const last = history[history.length - 1];
  return last?.table === 'co2' ? 'o2' : 'co2';
}
