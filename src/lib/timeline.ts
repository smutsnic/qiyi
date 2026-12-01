// A session is a timeline of segments. The same timeline drives the visuals,
// the rendered audio track (so the phone can be locked) and the voice cues.

export type SegKind = 'in' | 'out' | 'hold' | 'rest' | 'still';

export interface Segment {
  kind: SegKind;
  label: string;
  start: number; // seconds from session start
  end: number;
  size: number; // target orb size 0..1 at the end of this segment
  round?: number;
  speak?: string; // spoken at segment start when voice is on
}

export interface Prompt {
  at: number;
  text: string;
}

export interface Timeline {
  total: number;
  segments: Segment[];
  prompts: Prompt[];
  /** extra cue tones: soft ticks, countdown pips, movement beats */
  ticks: { at: number; kind: 'tick' | 'pip' | 'beat' }[];
  bed: 'breath' | 'ocean' | 'none';
  /** spoken lines, pre-recorded and mixed into the session audio */
  voice?: VoiceLine[];
  /** named parts of a session, e.g. each exercise in a movement routine */
  chapters?: Chapter[];
}

export interface VoiceLine {
  at: number;
  text: string;
}

export interface Chapter {
  start: number;
  end: number;
  title: string;
  detail: string;
  figure: string;
}

export function chapterAt(tl: Timeline, t: number): { ch: Chapter; index: number } | null {
  const chs = tl.chapters;
  if (!chs?.length) return null;
  let i = 0;
  while (i < chs.length - 1 && t >= chs[i].end) i++;
  return { ch: chs[i], index: i };
}

export function segmentAt(tl: Timeline, t: number): { seg: Segment; index: number; progress: number } {
  const segs = tl.segments;
  let lo = 0;
  let hi = segs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (segs[mid].start <= t) lo = mid;
    else hi = mid - 1;
  }
  const seg = segs[lo];
  const len = seg.end - seg.start || 1;
  return { seg, index: lo, progress: Math.min(1, Math.max(0, (t - seg.start) / len)) };
}

export function promptAt(tl: Timeline, t: number): Prompt | null {
  let p: Prompt | null = null;
  for (const x of tl.prompts) if (x.at <= t) p = x;
  return p;
}

/** Smoothly eased orb size at time t, moving from the previous segment's size to this one's. */
export function sizeAt(tl: Timeline, t: number): number {
  const { seg, index, progress } = segmentAt(tl, t);
  const from = index > 0 ? tl.segments[index - 1].size : 0.45;
  const e = progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
  return from + (seg.size - from) * e;
}
