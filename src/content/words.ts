export interface Quote {
  who: string;
  text: string;
  source: string;
  /** shown in the Library but not as a morning quote */
  libraryOnly?: boolean;
}

// Short excerpts, each with a source. Many quotes online are misattributed
// (Alan Watts and Pema Chödrön especially); only ones traceable to a book, a
// recorded talk or the teacher's own site are kept here. Classical texts use
// public-domain translations.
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
  { who: 'Thich Nhat Hanh', text: 'Breathing in, I calm body and mind. Breathing out, I smile.', source: 'Breathing verse taught at Plum Village' },
  { who: 'Thich Nhat Hanh', text: 'Walk as if you are kissing the Earth with your feet.', source: 'Peace Is Every Step (1991)' },
  { who: 'Thich Nhat Hanh', text: 'Waking up this morning, I smile. Twenty-four brand new hours are before me.', source: 'Present Moment Wonderful Moment (1990)' },
  { who: 'Ram Dass', text: 'We’re all just walking each other home.', source: 'Walking Each Other Home, with Mirabai Bush (2018)' },
  { who: 'Ram Dass', text: 'Now is now. Are you going to be here or not?', source: 'ramdass.org, Love Serve Remember Foundation' },
  { who: 'Pema Chödrön', text: 'Nothing ever goes away until it has taught us what we need to know.', source: 'When Things Fall Apart (1997)' },
  { who: 'Pema Chödrön', text: 'Things don’t really get solved. They come together and they fall apart.', source: 'When Things Fall Apart (1997)' },
  { who: 'Sadhguru', text: 'Breath is a tease. You can’t hold it in – you can’t keep it out.', source: 'Isha daily quote, 23 Feb 2015' },
  { who: 'Sadhguru', text: 'Fear is always about that which is not yet, or never going to be.', source: 'Isha daily quote, 29 Jul 2024' },
  { who: 'Sadhguru', text: 'The quality of your life does not depend on your clothes, car, or home, but on how peaceful and joyful you are.', source: 'Isha daily quote, 29 Jun 2018' },
  { who: 'Shi Heng Yi', text: 'All of our lives are too unique to copy the path from someone else.', source: '“5 Hindrances to Self-Mastery”, TEDxVitosha (2020)' },
  { who: 'Shi Heng Yi', text: 'When you see more clear, there is no need to believe anyone or believe anything.', source: '“5 Hindrances to Self-Mastery”, TEDxVitosha (2020)' },
  { who: 'Shi Heng Yi', text: 'Each of these hindrances is placing a dark cloud on your mind. Simply remember one thing: just let it rain.', source: '“5 Hindrances to Self-Mastery”, TEDxVitosha (2020)', libraryOnly: true },
  { who: 'Lao Tzu', text: 'There is nothing in the world more soft and weak than water, and yet for attacking things that are firm and strong there is nothing that can take precedence of it.', source: 'Tao Te Ching, ch. 78 (Legge translation, 1891)' },
  { who: 'Zhuangzi', text: 'I enter and go down with the water in the very centre of its whirl, and come up again with it when it whirls the other way. I follow the way of the water, and do nothing contrary to it of myself.', source: 'Zhuangzi, ch. 19, the swimmer at Lü-liang (Legge translation, 1891)' },
  { who: 'Marcus Aurelius', text: 'Be like the promontory against which the waves continually break, but it stands firm and tames the fury of the water around it.', source: 'Meditations 4.49 (George Long translation)' },
  { who: 'Epictetus', text: 'Some things are under our control, while others are not under our control.', source: 'Enchiridion 1 (Oldfather translation, 1928)' },
  { who: 'Seneca', text: 'We suffer more often in imagination than in reality.', source: 'Letters to Lucilius 13 (Gummere translation)' },
];

export interface Talk {
  who: string;
  url: string;
  title: string;
  note: string;
  goal?: 'hold' | 'flow' | 'create' | 'calm';
  /** short name for the talks list; defaults to the last word of who */
  short?: string;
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
  { who: 'Thich Nhat Hanh', short: 'Nhat Hanh', url: 'https://www.youtube.com/watch?v=gAeRaxV-nJ8', title: 'Breathe. In, out. Deep, slow.', note: 'Eight minutes on conscious breathing, from the Plum Village App channel.', goal: 'calm' },
  { who: 'Ram Dass', short: 'Ram Dass', url: 'https://www.youtube.com/watch?v=kjh1BAG5Pfs', title: 'Sacred in the Everyday', note: 'A full lecture, from the Love Serve Remember Foundation’s channel.', goal: 'calm' },
  { who: 'Pema Chödrön', url: 'https://www.youtube.com/watch?v=TnObGF4WQkE', title: 'What if uncertainty is the practice?', note: 'Nine minutes on groundlessness, from her publisher Sounds True. Good before a big day.', goal: 'calm' },
  { who: 'Pema Chödrön', url: 'https://www.youtube.com/watch?v=d8_ZKUQFFMg', title: 'Welcoming the unwelcome, with Oprah', note: 'Full Super Soul Sunday episode from OWN.' },
  { who: 'Sadhguru', url: 'https://www.youtube.com/watch?v=EwQkfoKxRvo', title: 'Isha Kriya guided meditation', note: 'A 15-minute guided practice from Sadhguru’s official channel.', goal: 'calm' },
  { who: 'Shi Heng Yi', short: 'Heng Yi', url: 'https://www.youtube.com/watch?v=4-079YIasck', title: '5 hindrances to self-mastery', note: 'A Shaolin master’s TEDx talk on desire, aversion, dullness, restlessness and doubt.', goal: 'flow' },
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
