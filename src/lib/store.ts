import { useSyncExternalStore } from 'react';

export type Goal = 'hold' | 'flow' | 'screen' | 'calm' | 'create';
export type When = 'morning' | 'surf' | 'evening';

export interface SessionLog {
  date: string;
  at: number;
  kind: 'breathe' | 'sit' | 'table' | 'pb';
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
}
export interface FlowLog {
  date: string;
  rating: number;
  note?: string;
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

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = JSON.parse(raw);
    return { ...fresh(), ...d, settings: { ...fresh().settings, ...(d.settings || {}) } };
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

export function replaceAll(d: Data) {
  update(() => ({ ...fresh(), ...d }));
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
