import { useState } from 'react';
import { Art } from '../components/Art';
import { Icon } from '../components/Icons';
import { INTENTION_PROMPTS, quoteOfDay } from '../content/words';
import { SITS } from '../content/sits';
import { PATTERNS } from '../lib/breath';
import { currentPb, dayKey, daysThisWeek, update, useData, type FlowLog } from '../lib/store';
import { suggestTable } from '../lib/tables';
import type { Launch } from './Practice';
import type { Tab } from '../App';

interface Step {
  key: string;
  title: string;
  meta: string;
  color: string;
  art: Parameters<typeof Art>[0]['kind'];
  done: boolean;
  go: () => void;
}

export function Today({ onLaunch, onTab }: { onLaunch: (l: Launch) => void; onTab: (t: Tab) => void }) {
  const d = useData();
  const today = dayKey();
  const h = new Date().getHours();
  const part = h < 11 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  const hello = part === 'morning' ? 'Good morning' : part === 'afternoon' ? 'Good afternoon' : 'Good evening';
  const doneRefs = new Set(d.sessions.filter((s) => s.date === today).map((s) => s.ref));
  const days = d.sessions.map((s) => s.date);
  const week = daysThisWeek(days, today);
  const prompt = INTENTION_PROMPTS[new Date().getDate() % INTENTION_PROMPTS.length];
  const q = quoteOfDay();
  const goals = new Set(d.goals);
  const pb = currentPb(d);
  const [intent, setIntent] = useState(d.intentions[today] ?? '');
  const [editing, setEditing] = useState(!d.intentions[today]);
  const flowToday = d.flow.find((f) => f.date === today);
  const [rating, setRating] = useState<number | undefined>(flowToday?.rating);
  const [note, setNote] = useState(flowToday?.note ?? '');
  const [stretch, setStretch] = useState<FlowLog['stretch']>(flowToday?.stretch);
  const [timeless, setTimeless] = useState<boolean | undefined>(flowToday?.timeless);
  const surfer = goals.has('flow') || d.when.includes('surf');
  const [logOpen, setLogOpen] = useState(!!flowToday);

  const pat = (id: string) => PATTERNS.find((p) => p.id === id)!;
  const sit = (id: string) => SITS.find((s) => s.id === id)!;
  const b = (id: string, mins: number): Step => ({ key: id, title: pat(id).name, meta: `Breathe · ${mins} min`, color: pat(id).color, art: pat(id).art, done: doneRefs.has(id), go: () => onLaunch({ kind: 'breathe', id, mins }) });
  const s = (id: string, mins: number): Step => ({ key: id, title: sit(id).name, meta: `Sit · ${mins} min`, color: sit(id).color, art: sit(id).art, done: doneRefs.has(id), go: () => onLaunch({ kind: 'sit', id, mins }) });

  const steps: Step[] = [];
  const move: Step = { key: 'wake', title: 'Wake the body', meta: 'Move · 5 min', color: 'var(--c-leaf)', art: 'sun', done: doneRefs.has('wake'), go: () => onLaunch({ kind: 'move', id: 'wake', mins: 5 }) };
  if (part === 'morning') steps.push(move, b('sigh', 1), s('arrive', 3));
  else if (part === 'afternoon') steps.push(b('box', 3));
  else steps.push(b('unwind', 2), s('body', 8));
  if (surfer && part !== 'evening') steps.push(s('paddle', 3));
  if (goals.has('hold')) {
    const trainedToday = d.tables.some((t) => t.date === today) || d.pbs.some((p) => p.date === today);
    const sug = suggestTable(d.tables.filter((t) => t.completed), today);
    steps.push({
      key: 'hold',
      title: !d.safetyAck ? 'Breath-hold safety' : !pb ? 'Find your baseline' : trainedToday || sug === 'rest' ? 'Rest day for holds' : sug === 'co2' ? 'CO2 table' : 'O2 table',
      meta: !d.safetyAck ? 'Read before training · 2 min' : !pb ? 'Personal-best test · 4 min' : trainedToday ? 'Done for today' : 'Hold training · on land',
      color: 'var(--c-night)',
      art: 'ripple',
      done: trainedToday,
      go: () => onTab('hold'),
    });
  }
  const left = steps.filter((x) => !x.done).length;

  return (
    <main className="screen">
      <div className="head">
        <div>
          <h1>{hello}{d.name ? `, ${d.name}` : ''}</h1>
          <p className="sub">{left ? `${left} small ${left === 1 ? 'thing' : 'things'} for today, then live it.` : 'All done today. Go live it.'}</p>
        </div>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          {week > 0 && <span className="pill" aria-label={`Practised ${week} of the last 7 days`}><span style={{ color: 'var(--accent)' }}>{week}</span>/7 days</span>}
          <button onClick={() => onTab('me')} aria-label="Me: progress and settings" style={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', border: '1px solid var(--line)', background: 'var(--surface)', display: 'grid', placeItems: 'center', cursor: 'pointer', padding: 10 }}><Icon.me /></button>
        </div>
      </div>

      <div className="row" role="group" aria-label="Quick practice">
        <button className="chip" onClick={() => onLaunch({ kind: 'breathe', id: 'sigh', mins: 2 })}>Calm nerves · 2 min</button>
        {surfer && <button className="chip" onClick={() => onLaunch({ kind: 'sit', id: 'paddle', mins: 3 })}>Car park primer · 3 min</button>}
      </div>

      <div className="section-title"><h2>Your practice</h2><span className="small">{part === 'morning' ? 'Morning' : part === 'afternoon' ? 'Midday reset' : 'Evening'}</span></div>
      <div className="stack">
        {steps.map((x, i) => (
          <button key={x.key} className="tile" style={{ minHeight: i === 0 ? 168 : 112, opacity: x.done ? 0.8 : 1 }} onClick={x.go}>
            <Art kind={x.art} color={x.color} />
            {x.done && <span className="pill" style={{ position: 'absolute', top: 14, left: 14, color: 'var(--ink)' }}><span style={{ width: 14, height: 14, display: 'inline-flex' }}><Icon.check /></span>Done</span>}
            <h3 style={{ fontSize: i === 0 ? 26 : 21 }}>{x.title}</h3>
            <span className="meta">{x.meta}</span>
            {i === 0 && !x.done && <span className="btn white" style={{ position: 'absolute', right: 16, bottom: 16, minHeight: 44, padding: '8px 18px', fontSize: 15, zIndex: 2 }} aria-hidden="true">Start</span>}
          </button>
        ))}
      </div>

      <section className="card stack">
        <span className="small" style={{ fontWeight: 600 }}>Today’s intention</span>
        {editing ? (
          <form className="row" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); update((x) => void (x.intentions[today] = intent.trim())); setEditing(!intent.trim()); }}>
            <input type="text" id="intent" value={intent} onChange={(e) => setIntent(e.target.value)} placeholder={prompt} aria-label="Today's intention" />
            <button className="btn" style={{ minHeight: 48, padding: '10px 18px' }} type="submit">Set</button>
          </form>
        ) : (
          <button onClick={() => setEditing(true)} style={{ background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer' }} aria-label="Edit intention">
            <p className="quote">{d.intentions[today]}</p>
          </button>
        )}
      </section>

      <section className="card stack" aria-label="Words for today">
        <span className="small" style={{ fontWeight: 600 }}>Words for today</span>
        <p className="quote">“{q.text}”</p>
        <p className="small"><b style={{ color: 'var(--ink)' }}>{q.who}</b> · {q.source}</p>
      </section>

      {surfer && h >= 10 && !logOpen && (
        <button className="btn ghost block" onClick={() => setLogOpen(true)}>Surfed today? Log it in three taps</button>
      )}
      {surfer && h >= 10 && logOpen && (
        <section className="card stack" aria-label="Flow check-in">
          <div>
            <h3>Surfed today?</h3>
            <p className="sub">Three taps. Over time Qi Yi learns which practices come before your best sessions.</p>
          </div>
          <span className="small" style={{ fontWeight: 600 }}>How absorbed were you?</span>
          <div className="rating" role="group" aria-label="Absorption, 1 to 5">
            {[1, 2, 3, 4, 5].map((n) => <button key={n} aria-pressed={rating === n} onClick={() => setRating(n)}>{n}</button>)}
          </div>
          <div className="row small" style={{ justifyContent: 'space-between' }}><span>Fighting it</span><span>Fully in it</span></div>
          <span className="small" style={{ fontWeight: 600 }}>The waves versus your skill</span>
          <div className="chips" role="group" aria-label="Challenge">
            {([['easy', 'Too easy'], ['right', 'A good stretch'], ['hard', 'Too much']] as const).map(([v, t]) => <button key={v} className="chip" aria-pressed={stretch === v} onClick={() => setStretch(v)}>{t}</button>)}
          </div>
          <div className="chips" role="group" aria-label="Did time disappear">
            <button className="chip" aria-pressed={timeless === true} onClick={() => setTimeless(true)}>Time disappeared</button>
            <button className="chip" aria-pressed={timeless === false} onClick={() => setTimeless(false)}>Felt every minute</button>
          </div>
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="One thing that worked, one to change" aria-label="Surf note" />
          <button className="btn ghost" disabled={!rating} onClick={() => update((x) => { x.flow = x.flow.filter((f) => f.date !== today); x.flow.push({ date: today, rating: rating!, stretch, timeless, note: note.trim() || undefined, before: [...doneRefs] }); })}>
            {flowToday ? 'Update check-in' : 'Save check-in'}
          </button>
        </section>
      )}

      <p className="small" style={{ textAlign: 'center', padding: '8px 0' }}>That’s everything. Qi Yi works best closed.</p>
    </main>
  );
}
