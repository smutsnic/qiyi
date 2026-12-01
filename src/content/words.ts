export interface Quote {
  who: string;
  text: string;
  source: string;
  /** shown in the Library but not as a morning quote */
  libraryOnly?: boolean;
}

// Short excerpts, each with a source. Many quotes online are wrongly credited
// to Alan Watts; only ones traceable to his books and talks are kept here.
export const QUOTES: Quote[] = [
  { who: 'Rick Rubin', text: 'Living life as an artist is a practice. You are either engaging in the practice or you’re not.', source: 'The Creative Act (2023)' },
  { who: 'Rick Rubin', text: 'To create is to bring something into existence that wasn’t there before.', source: 'The Creative Act (2023)' },
  { who: 'Rick Rubin', text: 'Look for what you notice but no one else sees.', source: 'The Creative Act (2023)' },
  { who: 'Rick Rubin', text: 'The ability to look deeply is the root of creativity.', source: 'The Creative Act (2023)' },
  { who: 'Rick Rubin', text: 'Rules direct us to average behaviors.', source: 'The Creative Act (2023)', libraryOnly: true },
  { who: 'Alan Watts', text: 'The only way to make sense out of change is to plunge into it, move with it, and join the dance.', source: 'The Wisdom of Insecurity (1951)' },
  { who: 'Alan Watts', text: 'We do not “come into” this world; we come out of it, as leaves from a tree.', source: 'The Book (1966)' },
  { who: 'Alan Watts', text: 'In music, one doesn’t make the end of the composition the point of the composition.', source: '“Music and Life”, lecture' },
  { who: 'Matthew McConaughey', text: 'Just keep livin’.', source: 'His motto, and the spirit of Greenlights (2020)' },
  { who: 'Matthew McConaughey', text: 'My hero is always ten years away. I’m never going to be my hero, and that’s fine with me, because that keeps me with somebody to keep on chasing.', source: 'Academy Awards speech, 2014' },
  { who: 'Mihaly Csikszentmihalyi', text: 'The best moments in our lives are not the passive, receptive, relaxing times. The best moments usually occur if a person’s body or mind is stretched to its limits in a voluntary effort to accomplish something difficult and worthwhile.', source: 'Flow (1990)' },
];

export interface Talk {
  who: string;
  url: string;
  title: string;
  note: string;
  goal?: 'hold' | 'flow' | 'create' | 'calm';
}

export const TALKS: Talk[] = [
  { who: 'Rick Rubin', url: 'https://www.youtube.com/watch?v=Vi0_7idqcFI', title: '5-minute breathing exercise for HRV', note: 'A guided coherence-breathing clip, shared by Huberman Lab Clips and Rubin’s Tetragrammaton. Pairs with Balance.', goal: 'calm' },
  { who: 'Rick Rubin', url: 'https://www.youtube.com/watch?v=GpgqXCkRO-w', title: 'Huberman Lab: Creative energy and process', note: 'About 2.5 hours on creativity, intuition and daily habits.', goal: 'create' },
  { who: 'Rick Rubin', url: 'https://www.youtube.com/watch?v=sE1teB5bN-w', title: 'On the Creative Act, 60 Minutes', note: 'Anderson Cooper visits Shangri-La. Includes his meditation practice.', goal: 'create' },
  { who: 'Rick Rubin', url: 'https://www.youtube.com/watch?v=H_szemxPcTI', title: 'Lex Fridman Podcast #275', note: 'A long, unhurried talk on listening and staying a beginner.', goal: 'flow' },
  { who: 'Rick Rubin', url: 'https://www.youtube.com/watch?v=bwP37invvSo', title: 'On humility and knowing', note: 'A short Lex Fridman excerpt. A good morning listen.', goal: 'create' },
  { who: 'Alan Watts', url: 'https://www.youtube.com/watch?v=C48hI9Qb2q4', title: 'Myth of Myself, part 1', note: 'Original lecture, from the Alan Watts Organization.', goal: 'calm' },
  { who: 'Alan Watts', url: 'https://www.youtube.com/watch?v=Ql4wGGTDapA', title: 'The Taoist Way', note: 'Original lecture, from the Alan Watts Organization. Wu wei, the art of not forcing.', goal: 'flow' },
  { who: 'Alan Watts', url: 'https://www.youtube.com/c/alanwattsorg', title: 'Official Alan Watts Org channel', note: 'The estate’s channel. Many look-alike channels use AI-edited audio.' },
  { who: 'Matthew McConaughey', url: 'https://www.youtube.com/watch?v=i0IBy1XWDKA', title: 'On Purpose with Jay Shetty', note: 'Purpose, discipline, and making room for stillness.', goal: 'flow' },
  { who: 'Matthew McConaughey', url: 'https://www.youtube.com/watch?v=XJIKMZpzYeM', title: 'On Purpose: Life got easy after I learned this', note: 'Love, and how a relationship changes over time.' },
];

export const quoteOfDay = (d = new Date()) => {
  const n = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
  const daily = QUOTES.filter((q) => !q.libraryOnly);
  return daily[n % daily.length];
};

/** Rotating prompts for the daily intention, so it never turns into a to-do list. */
export const INTENTION_PROMPTS = [
  'Today I want to…',
  'What will you notice that no one else sees?',
  'How do you want to feel when you paddle out?',
  'One thing to do slowly today…',
  'Where can you go with it instead of against it?',
  'What would make today feel like play?',
  'Who could you be fully present with today?',
];
