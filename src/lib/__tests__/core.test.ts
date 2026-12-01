import { describe, expect, it } from 'vitest';
import { PATTERNS, breathTimeline, cycleSecs } from '../breath';
import { co2Table, o2Table, tableTimeline, suggestTable, fmt } from '../tables';
import { segmentAt, sizeAt } from '../timeline';
import { renderSession, encodeWav, SR } from '../audio';
import { streak, sanitize, daysThisWeek } from '../store';
import { SITS, sitTimeline } from '../../content/sits';

describe('breathing', () => {
  it('builds whole cycles close to the chosen length', () => {
    for (const p of PATTERNS)
      for (const m of p.mins) {
        const tl = breathTimeline(p, m);
        expect(tl.total % cycleSecs(p)).toBeCloseTo(0);
        expect(Math.abs(tl.total - m * 60)).toBeLessThanOrEqual(cycleSecs(p) / 2 + 1e-9);
      }
  });
  it('finds the right phase at any time', () => {
    const tl = breathTimeline(PATTERNS.find((p) => p.id === 'box')!, 2);
    expect(segmentAt(tl, 0).seg.label).toBe('Breathe in');
    expect(segmentAt(tl, 4.01).seg.label).toBe('Hold');
    expect(segmentAt(tl, 8.5).seg.label).toBe('Breathe out');
    expect(segmentAt(tl, 16.2).seg.label).toBe('Breathe in');
    expect(segmentAt(tl, 9999).index).toBe(tl.segments.length - 1);
  });
  it('orb grows on inhale and shrinks on exhale', () => {
    const tl = breathTimeline(PATTERNS[0], 3);
    expect(sizeAt(tl, 5.4)).toBeGreaterThan(sizeAt(tl, 1));
    expect(sizeAt(tl, 10.9)).toBeLessThan(sizeAt(tl, 6));
  });
});

describe('breath-hold tables', () => {
  it('CO2: fixed hold at half PB, rest shrinks from 2:00 to 0:15', () => {
    const t = co2Table(180);
    expect(t).toHaveLength(8);
    expect(t.every((r) => r.hold === 90)).toBe(true);
    expect(t.map((r) => r.rest)).toEqual([120, 105, 90, 75, 60, 45, 30, 15]);
  });
  it('O2: fixed 2:00 rest, holds climb from 50% to 80% of PB', () => {
    const t = o2Table(120);
    expect(t.every((r) => r.rest === 120)).toBe(true);
    expect(t[0].hold).toBe(60);
    expect(t[7].hold).toBe(95);
    expect(o2Table(150)[7].hold).toBe(120);
    expect(Math.max(...t.map((r) => r.hold))).toBeLessThanOrEqual(120 * 0.8);
    for (let i = 1; i < 8; i++) expect(t[i].hold).toBeGreaterThanOrEqual(t[i - 1].hold);
  });
  it('never asks for more than 80% (O2) or 50% (CO2) of PB, at any PB', () => {
    for (const pb of [5, 12, 20, 31, 45, 200, 400, 600]) {
      for (const r of o2Table(pb)) expect(r.hold).toBeLessThanOrEqual(Math.max(5, pb * 0.8));
      for (const r of co2Table(pb)) expect(r.hold).toBeLessThanOrEqual(Math.max(5, pb * 0.5));
    }
  });
  it('caps holds for very long personal bests', () => {
    expect(Math.max(...o2Table(600).map((r) => r.hold))).toBeLessThanOrEqual(240);
    expect(co2Table(600)[0].hold).toBeLessThanOrEqual(180);
  });
  it('timeline alternates rest and hold and ends with recovery', () => {
    const tl = tableTimeline(co2Table(120));
    expect(tl.segments.filter((s) => s.kind === 'hold')).toHaveLength(8);
    expect(tl.segments.at(-1)!.label).toBe('Recover');
    for (let i = 1; i < tl.segments.length; i++) expect(tl.segments[i].start).toBe(tl.segments[i - 1].end);
  });
  it('suggests alternating tables and a rest day after training', () => {
    expect(suggestTable([], '2026-12-01')).toBe('co2');
    expect(suggestTable([{ date: '2026-11-30', table: 'co2' }], '2026-12-01')).toBe('o2');
    expect(suggestTable([{ date: '2026-12-01', table: 'o2' }], '2026-12-01')).toBe('rest');
  });
  it('formats times', () => {
    expect(fmt(95)).toBe('1:35');
    expect(fmt(5)).toBe('0:05');
  });
});

describe('audio', () => {
  it('renders a session to a valid WAV of the right length', () => {
    const tl = breathTimeline(PATTERNS[1], 1);
    const s = renderSession(tl, { bed: true, cues: true });
    expect(s.length).toBe(Math.ceil((tl.total + 6) * SR));
    expect(s.every((x) => Math.abs(x) <= 1)).toBe(true);
    const wav = encodeWav(s);
    expect(wav.size).toBe(44 + s.length * 2);
  });
  it('renders a 20 minute sit quickly', () => {
    const t0 = performance.now();
    renderSession(sitTimeline(SITS.at(-1)!, 20), { bed: true, cues: true });
    expect(performance.now() - t0).toBeLessThan(3000);
  });
});

describe('streaks', () => {
  it('counts consecutive days, allowing today to be pending', () => {
    expect(streak(['2026-11-29', '2026-11-30'], '2026-12-01')).toBe(2);
    expect(streak(['2026-11-29', '2026-11-30', '2026-12-01'], '2026-12-01')).toBe(3);
    expect(streak(['2026-11-28'], '2026-12-01')).toBe(0);
  });
});

describe('saved data', () => {
  it('repairs malformed data instead of crashing', () => {
    const d = sanitize({ v: 1, onboarded: true, sessions: 'x', pbs: null, settings: { voice: 'yes' }, intentions: [1], flow: [{ date: '2026-12-01', rating: 9 }] });
    expect(d.onboarded).toBe(true);
    expect(d.sessions).toEqual([]);
    expect(d.pbs).toEqual([]);
    expect(d.settings.voice).toBe(true);
    expect(d.intentions).toEqual({});
    expect(d.flow).toEqual([]);
    expect(sanitize(null).onboarded).toBe(false);
  });
  it('counts days practised this week', () => {
    expect(daysThisWeek(['2026-12-01', '2026-11-29', '2026-11-20'], '2026-12-01')).toBe(2);
  });
});
