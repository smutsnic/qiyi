import type { Segment, Timeline } from './timeline';

export interface Phase {
  label: string;
  secs: number;
  kind: 'in' | 'out' | 'hold';
  size: number;
  speak: string;
}

export interface Pattern {
  id: string;
  name: string;
  tag: string;
  rhythm: string;
  why: string;
  how: string;
  color: string;
  art: 'sun' | 'waves' | 'moon' | 'stone' | 'ripple' | 'horizon';
  phases: Phase[];
  defaultMins: number;
  mins: number[];
}

const IN = (secs: number, size = 1, label = 'Breathe in'): Phase => ({ label, secs, kind: 'in', size, speak: label === 'Sip in more' ? 'Sip in a little more.' : 'Breathe in.' });
const OUT = (secs: number, size = 0.42, label = 'Breathe out'): Phase => ({ label, secs, kind: 'out', size, speak: secs >= 6 ? 'Long, slow breath out.' : 'Breathe out.' });
const HOLD = (secs: number, size: number): Phase => ({ label: 'Hold', secs, kind: 'hold', size, speak: 'Hold.' });

export const PATTERNS: Pattern[] = [
  {
    id: 'coherent',
    name: 'Balance',
    tag: 'Coherent breathing',
    rhythm: '5.5 in · 5.5 out',
    why: 'About five and a half breaths a minute, in and out through the nose with no pauses. This slow, even pace is the one studied for heart rate variability, and it settles the nervous system without making you sleepy.',
    how: 'Breathe through your nose. Let the breath fill your belly first, then your chest. Keep it soft, never forced.',
    color: 'var(--c-sea)',
    art: 'waves',
    phases: [IN(5.5), OUT(5.5)],
    defaultMins: 5,
    mins: [3, 5, 10, 15],
  },
  {
    id: 'sigh',
    name: 'Reset',
    tag: 'Physiological sigh',
    rhythm: '2 in · 1 sip · 6 out',
    why: 'A full inhale through the nose, a short second sip on top, then a long exhale through the mouth. It is the quickest way to take the edge off stress, after a wipeout, before a heat or in traffic.',
    how: 'Two inhales through the nose, the second one small, to fully open the lungs. Then let it all go slowly through the mouth.',
    color: 'var(--c-sun)',
    art: 'sun',
    phases: [IN(2, 0.86), IN(1, 1, 'Sip in more'), OUT(6)],
    defaultMins: 1,
    mins: [1, 2, 3, 5],
  },
  {
    id: 'box',
    name: 'Focus',
    tag: 'Box breathing',
    rhythm: '4 · 4 · 4 · 4',
    why: 'Four counts in, hold, out, hold. The even sides steady attention and slow the heart, which is why it is used before pressure moments. A good primer before paddling out.',
    how: 'Nose in, nose out. Keep the holds relaxed, with your throat and shoulders soft, not clenched.',
    color: 'var(--c-teal)',
    art: 'horizon',
    phases: [IN(4), HOLD(4, 1), OUT(4), HOLD(4, 0.42)],
    defaultMins: 3,
    mins: [2, 3, 5, 10],
  },
  {
    id: 'unwind',
    name: 'Unwind',
    tag: '4 · 7 · 8 breathing',
    rhythm: '4 in · 7 hold · 8 out',
    why: 'Popularised by Dr Andrew Weil. The long hold and longer exhale make it a wind-down, for the evening or after a heavy day. Not a breath-hold exercise; keep it gentle.',
    how: 'In through the nose for four, hold for seven, out through the mouth for eight. Start with a few minutes.',
    color: 'var(--c-night)',
    art: 'moon',
    phases: [IN(4), HOLD(7, 1), OUT(8)],
    defaultMins: 2,
    mins: [1, 2, 4, 6],
  },
  {
    id: 'breatheup',
    name: 'Breathe-up',
    tag: 'Before breath-hold training',
    rhythm: '4 in · 8 out',
    why: 'The relaxed breathing freedivers use before a hold. A long exhale lowers your heart rate. It is the opposite of hyperventilating, which is dangerous before any hold.',
    how: 'Calm belly breaths. Exhale twice as long as you inhale. You should feel relaxed and slightly bored, never light-headed.',
    color: 'var(--c-lilac)',
    art: 'ripple',
    phases: [IN(4), OUT(8, 0.38)],
    defaultMins: 2,
    mins: [2, 3, 5],
  },
];

export const cycleSecs = (p: Pattern) => p.phases.reduce((a, x) => a + x.secs, 0);

export function breathTimeline(p: Pattern, mins: number): Timeline {
  const cyc = cycleSecs(p);
  const rounds = Math.max(1, Math.round((mins * 60) / cyc));
  const segments: Segment[] = [];
  let t = 0;
  for (let r = 0; r < rounds; r++) {
    for (const ph of p.phases) {
      segments.push({ kind: ph.kind, label: ph.label, start: t, end: t + ph.secs, size: ph.size, round: r + 1, speak: ph.speak });
      t += ph.secs;
    }
  }
  // Voice the first two cycles, then let the sound carry it; a cue near the end.
  const voice = segments.filter((x) => (x.round ?? 1) <= 2).map((x) => ({ at: x.start + 0.15, text: x.speak! }));
  if (rounds > 3) voice.push({ at: segments.filter((x) => x.round === rounds)[0].start + 0.15, text: 'Last breath.' });
  return { total: t, segments, prompts: [], ticks: [], bed: 'breath', voice };
}
