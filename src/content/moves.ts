import type { Chapter, Segment, Timeline, VoiceLine } from '../lib/timeline';

// "Wake the body": five one-minute movements to get the blood flowing in the
// morning, from traditional Chinese practice. Shaking and arm swinging (shuai
// shou) are classic qigong warm-ups; "Hold up the sky" and "Hands climb the
// feet" are from the Ba Duan Jin, the Eight Brocades; then a hundred jumps.

export interface Move {
  id: string;
  title: string;
  detail: string;
  figure: 'shake' | 'swing' | 'sky' | 'fold' | 'jump';
  intro: string;
  cues: [number, string][];
  /** seconds between beats, if the move has a rhythm */
  beat?: number;
  /** breathing rhythm [in, out] in seconds, if the move follows the breath */
  breath?: [number, number, string, string];
}

export const MOVES: Move[] = [
  {
    id: 'shake',
    title: 'Shake it out',
    detail: 'Bounce on your heels. Let arms, shoulders and hands shake loose.',
    figure: 'shake',
    intro: 'Shake it out. Feet hip-width apart, knees soft. Bounce gently on your heels, and let your arms, shoulders and hands shake loose.',
    cues: [
      [28, 'Let the shaking travel up. Loose jaw. Breathe out through your mouth.'],
      [48, 'Shake out anything you do not need today.'],
    ],
    beat: 0.5,
  },
  {
    id: 'swing',
    title: 'Swing the arms',
    detail: 'Turn side to side. Arms swing like empty sleeves and tap your body.',
    figure: 'swing',
    intro: 'Swing the arms. Turn your waist from side to side, and let your arms swing around you like empty sleeves, hands gently tapping your body.',
    cues: [
      [28, 'Let the hips lead. The arms just follow.'],
      [50, 'Ten more swings.'],
    ],
    beat: 1,
  },
  {
    id: 'sky',
    title: 'Hold up the sky',
    detail: 'Fingers laced, palms up. Breathe in and press up, breathe out and float down.',
    figure: 'sky',
    intro: 'Hold up the sky, from the Eight Brocades. Interlace your fingers in front of you, palms up.',
    cues: [
      [50, 'Last two. Reach a little higher.'],
    ],
    breath: [4, 4, 'Breathe in, and press your hands up to the sky.', 'Breathe out, and float them down.'],
  },
  {
    id: 'fold',
    title: 'Hands climb the feet',
    detail: 'Fold from the hips, hands sliding down your legs. Roll up slowly. Knees can bend.',
    figure: 'fold',
    intro: 'Hands climb the feet, also from the Eight Brocades. Reach up, then fold forward from the hips. Knees can bend. Never bounce.',
    cues: [
      [52, 'Last one. Roll up slowly, head comes up last.'],
    ],
    breath: [5, 5, 'Breathe out, and fold down, hands sliding toward your feet.', 'Breathe in, and roll up through the spine.'],
  },
  {
    id: 'jump',
    title: 'One hundred jumps',
    detail: 'Small, light hops on the balls of your feet, with the beat. Knees sore? March instead.',
    figure: 'jump',
    intro: 'One hundred jumps. Small, light hops on the balls of your feet, like skipping rope. If your knees or back are sore, march on the spot. Go with the beat.',
    cues: [
      [35, 'Halfway. Keep it light.'],
      [54, 'Ten more.'],
    ],
    beat: 0.49,
  },
];

export const MOVE_SECS = 60;
const INTRO_SECS = 11;

export function moveTimeline(moves: Move[] = MOVES): Timeline {
  const segments: Segment[] = [];
  const ticks: Timeline['ticks'] = [];
  const voice: VoiceLine[] = [];
  const chapters: Chapter[] = [];
  moves.forEach((m, i) => {
    const t0 = i * MOVE_SECS;
    const t1 = t0 + MOVE_SECS;
    chapters.push({ start: t0, end: t1, title: m.title, detail: m.detail, figure: m.figure });
    voice.push({ at: t0 + 0.8, text: m.intro });
    for (const [at, text] of m.cues) voice.push({ at: t0 + at, text });
    // the intro is a settling-in phase
    segments.push({ kind: 'still', label: m.title, start: t0, end: t0 + INTRO_SECS, size: 0.55 });
    let t = t0 + INTRO_SECS;
    if (m.breath) {
      const [a, b, sayA, sayB] = m.breath;
      let n = 0;
      while (t + a + b <= t1 + 0.01) {
        const first = m.id === 'fold' ? 'out' : 'in';
        const second = first === 'in' ? 'out' : 'in';
        segments.push({ kind: first, label: m.title, start: t, end: t + a, size: first === 'in' ? 1 : 0.4 });
        segments.push({ kind: second, label: m.title, start: t + a, end: t + a + b, size: second === 'in' ? 1 : 0.4 });
        if (n < 2) {
          voice.push({ at: t + 0.1, text: sayA });
          voice.push({ at: t + a + 0.1, text: sayB });
        }
        t += a + b;
        n++;
      }
      if (t < t1) segments.push({ kind: 'still', label: m.title, start: t, end: t1, size: 0.55 });
    } else {
      segments.push({ kind: 'still', label: m.title, start: t, end: t1, size: 0.55 });
      if (m.beat) for (let b = t; b < t1 - 0.2; b += m.beat) ticks.push({ at: b, kind: 'beat' });
    }
  });
  const total = moves.length * MOVE_SECS;
  voice.push({ at: total - 0.5, text: 'Stand still. Feel your blood moving. Breathe.' });
  return { total: total + 4, segments: [...segments, { kind: 'still', label: 'Stand still', start: total, end: total + 4, size: 0.6 }], prompts: [], ticks, bed: 'none', voice, chapters: [...chapters, { start: total, end: total + 4, title: 'Stand still', detail: 'Feel your blood moving.', figure: 'sky' }] };
}
