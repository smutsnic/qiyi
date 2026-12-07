import { useSyncExternalStore } from 'react';

export type Goal = 'hold' | 'flow' | 'screen' | 'calm' | 'create';
export type When = 'morning' | 'surf' | 'evening';

export interface SessionLog {
  date: string;
  at: number;
  kind: 'breathe' | 'sit' | 'table' | 'pb' | 'move';
  ref: string;
  secs: number;
  feel?: number;
}
export interface PbLog {
  date: string;
  secs: number;
  contraction?: number;
}
export interface TableLog {
  date: string;
  table: 'co2' | 'o2';
  pb: number;
  completed: boolean;
  early: number;
}
export interface Snippet {
  id: string;
  text: string;
  who: string;
  at?: string;
  link?: string;
  themes?: Theme[];
  /** your own reflection on the line */
  note?: string;
}
export const THEMES = [
  { v: 'presence', t: 'Presence' },
  { v: 'letting-go', t: 'Letting go' },
  { v: 'compassion', t: 'Compassion' },
] as const;
export type Theme = (typeof THEMES)[number]['v'];
export interface FlowLog {
  date: string;
  rating: number;
  note?: string;
  stretch?: 'easy' | 'right' | 'hard';
  timeless?: boolean;
  /** practices done earlier that day, so we can learn what helps */
  before?: string[];
}

export interface Data {
  v: 1;
  onboarded: boolean;
  name: string;
  goals: Goal[];
  when: When[];
  settings: { cues: boolean; bed: boolean; voice: boolean; haptics: boolean };
  sessions: SessionLog[];
  pbs: PbLog[];
  tables: TableLog[];
  snippets: Snippet[];
  intentions: Record<string, string>;
  flow: FlowLog[];
  safetyAck: string | null;
}

const KEY = 'qiyi:v1';

export const fresh = (): Data => ({
  v: 1,
  onboarded: false,
  name: '',
  goals: [],
  when: [],
  settings: { cues: true, bed: true, voice: true, haptics: true },
  sessions: [],
  pbs: [],
  tables: [],
  snippets: [],
  intentions: {},
  flow: [],
  safetyAck: null,
});

const arr = <T,>(x: unknown, ok: (v: any) => boolean): T[] => (Array.isArray(x) ? (x.filter(ok) as T[]) : []);
const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** Repairs anything malformed so a bad save or backup can never blank the app. */
export function sanitize(input: unknown): Data {
  const f = fresh();
  if (!input || typeof input !== 'object') return f;
  const d = input as Record<string, any>;
  const st = d.settings && typeof d.settings === 'object' ? d.settings : {};
  const bool = (v: unknown, dflt: boolean) => (typeof v === 'boolean' ? v : dflt);
  return {
    v: 1,
    onboarded: d.onboarded === true,
    name: typeof d.name === 'string' ? d.name.slice(0, 40) : '',
    goals: arr<Goal>(d.goals, (g) => ['hold', 'flow', 'screen', 'calm', 'create'].includes(g)),
    when: arr<When>(d.when, (w) => ['morning', 'surf', 'evening'].includes(w)),
    settings: { cues: bool(st.cues, true), bed: bool(st.bed, true), voice: bool(st.voice, true), haptics: bool(st.haptics, true) },
    sessions: arr<SessionLog>(d.sessions, (x) => x && isDate(x.date) && num(x.secs) && typeof x.ref === 'string'),
    pbs: arr<PbLog>(d.pbs, (x) => x && isDate(x.date) && num(x.secs) && x.secs > 0),
    tables: arr<TableLog>(d.tables, (x) => x && isDate(x.date) && (x.table === 'co2' || x.table === 'o2') && num(x.pb)),
    snippets: arr<Snippet>(d.snippets, (x) => x && typeof x.text === 'string' && typeof x.who === 'string' && typeof x.id === 'string').map((x) => ({
      ...x,
      themes: arr<Theme>(x.themes, (t) => THEMES.some((th) => th.v === t)),
      note: typeof x.note === 'string' ? x.note : undefined,
    })),
    intentions: d.intentions && typeof d.intentions === 'object' && !Array.isArray(d.intentions) ? Object.fromEntries(Object.entries(d.intentions).filter(([k, v]) => isDate(k) && typeof v === 'string')) as Record<string, string> : {},
    flow: arr<FlowLog>(d.flow, (x) => x && isDate(x.date) && num(x.rating) && x.rating >= 1 && x.rating <= 5),
    safetyAck: isDate(d.safetyAck) ? d.safetyAck : null,
  };
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : fresh();
  } catch {
    return fresh();
  }
}

let data: Data = load();
const subs = new Set<() => void>();

export function update(fn: (d: Data) => Data | void) {
  const copy = structuredClone(data);
  data = fn(copy) || copy;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  subs.forEach((s) => s());
}

export function replaceAll(d: unknown) {
  update(() => sanitize(d));
}

export const getData = () => data;

export function useData(): Data {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => data,
  );
}

export const dayKey = (d: Date | number = new Date()) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export function streak(dates: string[], today = dayKey()): number {
  const set = new Set(dates);
  const d = new Date(today + 'T12:00:00');
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function logSession(s: Omit<SessionLog, 'date' | 'at'>) {
  update((d) => {
    d.sessions.push({ ...s, date: dayKey(), at: Date.now() });
  });
}

export const currentPb = (d: Data) => (d.pbs.length ? Math.max(...d.pbs.map((p) => p.secs)) : 0);

export function setLastFeel(feel: number) {
  update((d) => {
    const last = d.sessions[d.sessions.length - 1];
    if (last) last.feel = feel;
  });
}

/** Days practised in the last 7 days, including today. Kinder than a streak. */
export function daysThisWeek(dates: string[], today = dayKey()): number {
  const set = new Set(dates);
  const d = new Date(today + 'T12:00:00');
  let n = 0;
  for (let i = 0; i < 7; i++) {
    if (set.has(dayKey(d))) n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
