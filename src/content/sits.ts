import type { Timeline } from '../lib/timeline';

export interface Sit {
  id: string;
  name: string;
  tag: string;
  mins: number[];
  why: string;
  color: string;
  art: 'sun' | 'waves' | 'moon' | 'stone' | 'ripple' | 'horizon';
  goal: 'flow' | 'calm' | 'hold' | 'screen';
  /** prompts as fractions of the session (0..1) so any length works */
  lines: [number, string][];
}

export const SITS: Sit[] = [
  {
    id: 'arrive',
    name: 'Arrive',
    tag: 'Before the phone, before the day',
    mins: [3, 5],
    why: 'A few minutes to land in your body before anything else gets your attention.',
    color: 'var(--c-sun)',
    art: 'sun',
    goal: 'screen',
    lines: [
      [0, 'Sit comfortably. Let your eyes close.'],
      [0.1, 'Feel your weight where you meet the chair or floor.'],
      [0.28, 'Notice the breath. No need to change it.'],
      [0.5, 'When the mind wanders, that is fine. Noticing is the practice.'],
      [0.72, 'Let one breath out be a little longer than the rest.'],
      [0.9, 'Slowly come back. Hear the room around you.'],
    ],
  },
  {
    id: 'paddle',
    name: 'Paddle-out primer',
    tag: 'Flow, before you surf',
    mins: [5, 8],
    why: 'Flow shows up when there is a clear aim, full attention and a challenge that matches your skill. This sets all three before you touch the water.',
    color: 'var(--c-sea)',
    art: 'waves',
    goal: 'flow',
    lines: [
      [0, 'Eyes closed. Three slow breaths, long on the way out.'],
      [0.12, 'Picture the lineup. The colour of the water, the sound of it.'],
      [0.26, 'See yourself paddling out. Relaxed shoulders, steady strokes.'],
      [0.4, 'Choose one clear aim for this session. Just one.'],
      [0.55, 'See the wave you want. Feel the drop, your feet, your eyes on the line ahead.'],
      [0.7, 'If you go down, you stay loose. You count, you wait, you come up.'],
      [0.84, 'Say your aim once more, quietly.'],
      [0.94, 'Open your eyes. Go play.'],
    ],
  },
  {
    id: 'holddown',
    name: 'Hold-down rehearsal',
    tag: 'Calm under the wave, on land',
    mins: [5],
    why: 'Mental rehearsal of a wipeout so your body learns to stay loose. Breathe normally the whole time; this is not a breath hold.',
    color: 'var(--c-night)',
    art: 'ripple',
    goal: 'hold',
    lines: [
      [0, 'Sit or lie down. Breathe normally throughout. No holding.'],
      [0.1, 'Picture a big set on the horizon. Notice your heart rate. Breathe out slowly.'],
      [0.24, 'You take your last breath, calm and full, and dive.'],
      [0.36, 'The wave takes you. Picture going limp, like seaweed. Arms protecting your head.'],
      [0.5, 'Count slowly. One. Two. Three. Each count is time you already know you have.'],
      [0.64, 'Darkness turns to green, then light. Follow your leash and the light up.'],
      [0.76, 'You surface. Recovery breaths. Look for the next wave. Calm.'],
      [0.9, 'Notice your body now. Loose, warm, ready.'],
    ],
  },
  {
    id: 'body',
    name: 'Body scan',
    tag: 'Let tension go, piece by piece',
    mins: [8, 12],
    why: 'Attention moves slowly from head to feet. Good when the mind is loud and the body is tight.',
    color: 'var(--c-teal)',
    art: 'stone',
    goal: 'calm',
    lines: [
      [0, 'Settle in. A few easy breaths.'],
      [0.07, 'Forehead, eyes and jaw. Let them soften.'],
      [0.17, 'Neck and shoulders. Let them drop a little.'],
      [0.3, 'Arms, hands, fingertips. Notice warmth, tingling, or nothing at all.'],
      [0.42, 'Chest and belly, rising and falling.'],
      [0.55, 'Lower back and hips. The weight of you, held up.'],
      [0.68, 'Legs, knees, feet. Feel the ground.'],
      [0.82, 'Now the whole body at once, breathing.'],
      [0.94, 'One fuller breath. Open your eyes when ready.'],
    ],
  },
  {
    id: 'open',
    name: 'Open awareness',
    tag: 'Inspired by Alan Watts',
    mins: [10, 15],
    why: 'Let sounds, thoughts and sensations come and go without naming them. Nothing to fix, nowhere to get to.',
    color: 'var(--c-lilac)',
    art: 'horizon',
    goal: 'calm',
    lines: [
      [0, 'Sit, and simply listen.'],
      [0.07, 'Hear sounds without naming them. Just the sound itself.'],
      [0.18, 'Let thoughts arrive the same way, like sounds in the distance.'],
      [0.32, 'Nothing to fix. Nothing to get to.'],
      [0.47, 'Notice the space in which everything is happening.'],
      [0.63, 'Like muddy water, the mind settles when you leave it alone.'],
      [0.8, 'You are not separate from what you hear.'],
      [0.95, 'Let the bell bring you back.'],
    ],
  },
  {
    id: 'silence',
    name: 'Silence',
    tag: 'A bell to begin, a bell to end',
    mins: [5, 10, 20],
    why: 'No guidance. Just you, and the time you chose.',
    color: 'var(--c-stone)',
    art: 'moon',
    goal: 'screen',
    lines: [[0, 'Just sit.']],
  },
];

export function sitTimeline(s: Sit, mins: number): Timeline {
  const total = mins * 60;
  return {
    total,
    segments: [{ kind: 'still', label: s.name, start: 0, end: total, size: 0.6 }],
    prompts: s.lines.map(([f, text]) => ({ at: Math.round(f * total), text })),
    ticks: [],
    bed: 'ocean',
  };
}
