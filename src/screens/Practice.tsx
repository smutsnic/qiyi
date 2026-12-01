import { useState } from 'react';
import { Art } from '../components/Art';
import { Player } from '../components/Player';
import { Chips, Sheet } from '../components/Sheet';
import { PATTERNS, breathTimeline, type Pattern } from '../lib/breath';
import { SITS, sitTimeline, type Sit } from '../content/sits';
import { logSession, setLastFeel } from '../lib/store';
import { MOVES, moveTimeline } from '../content/moves';

export type Launch = { kind: 'breathe'; id: string; mins: number } | { kind: 'sit'; id: string; mins: number } | { kind: 'move'; id: 'wake'; mins: 5 };

export function SessionRunner({ launch, onDone }: { launch: Launch; onDone: () => void }) {
  if (launch.kind === 'move') {
    const tl = moveTimeline();
    return (
      <Player
        title="Wake the body"
        color="var(--c-leaf)"
        mode="move"
        timeline={tl}
        onClose={onDone}
        onLog={({ secs }) => logSession({ kind: 'move', ref: 'wake', secs })}
        onComplete={({ feel }) => {
          if (feel) setLastFeel(feel);
          onDone();
        }}
      />
    );
  }
  if (launch.kind === 'breathe') {
    const p = PATTERNS.find((x) => x.id === launch.id)!;
    return (
      <Player
        title={p.name}
        color={p.color}
        mode="breathe"
        timeline={breathTimeline(p, launch.mins)}
        onClose={onDone}
        onLog={({ secs }) => logSession({ kind: 'breathe', ref: p.id, secs })}
        onComplete={({ feel }) => {
          if (feel) setLastFeel(feel);
          onDone();
        }}
      />
    );
  }
  const s = SITS.find((x) => x.id === launch.id)!;
  return (
    <Player
      title={s.name}
      color={s.color}
      mode="sit"
      timeline={sitTimeline(s, launch.mins)}
      onClose={onDone}
      onLog={({ secs }) => logSession({ kind: 'sit', ref: s.id, secs })}
      onComplete={({ feel }) => {
        if (feel) setLastFeel(feel);
        onDone();
      }}
    />
  );
}

function DetailSheet({ item, kind, onClose, onStart }: { item: Pattern | Sit; kind: 'breathe' | 'sit'; onClose: () => void; onStart: (mins: number) => void }) {
  const p = item as Pattern;
  const s = item as Sit;
  const options = kind === 'breathe' ? p.mins : s.mins;
  const [mins, setMins] = useState(kind === 'breathe' ? p.defaultMins : s.mins[0]);
  return (
    <Sheet onClose={onClose} color={item.color} art={item.art} title={item.name} kicker={kind === 'breathe' ? `${p.tag} · ${p.rhythm}` : s.tag}>
      <div className="stack" style={{ gap: 8 }}>
        <span className="small" style={{ fontWeight: 600 }}>Length</span>
        <Chips label="Length" items={options.map((m) => ({ v: m, t: `${m} min` }))} value={mins} onChange={setMins} />
      </div>
      <p>{kind === 'breathe' ? p.why : s.why}</p>
      {kind === 'breathe' && <p className="sub">{p.how}</p>}
      <p className="small">Plays as sound, so you can lock your phone or turn it face down.</p>
      <div className="sheet-cta"><button className="btn block" onClick={() => onStart(mins)}>Begin · {mins} min</button></div>
    </Sheet>
  );
}

export function Breathe({ onLaunch }: { onLaunch: (l: Launch) => void }) {
  const [open, setOpen] = useState<Pattern | null>(null);
  const [feature, ...rest] = PATTERNS;
  return (
    <main className="screen">
      <div className="head"><div><h1>Breathe</h1><p className="sub">Change your state in minutes</p></div></div>
      <button className="tile big" onClick={() => setOpen(feature)}>
        <Art kind={feature.art} color={feature.color} />
        <span className="meta">{feature.tag}</span>
        <h3 style={{ fontSize: 28 }}>{feature.name}</h3>
        <span className="meta">{feature.rhythm} · {feature.defaultMins} min</span>
      </button>
      <div className="grid2">
        {rest.map((p) => (
          <button key={p.id} className="tile" onClick={() => setOpen(p)}>
            <Art kind={p.art} color={p.color} />
            <h3>{p.name}</h3>
            <span className="meta">{p.rhythm}</span>
          </button>
        ))}
      </div>
      <p className="small">Breathe through your nose unless a practice says otherwise. If you feel light-headed, return to normal breathing.</p>
      {open && <DetailSheet item={open} kind="breathe" onClose={() => setOpen(null)} onStart={(m) => { onLaunch({ kind: 'breathe', id: open.id, mins: m }); setOpen(null); }} />}
    </main>
  );
}

export function SitScreen({ onLaunch }: { onLaunch: (l: Launch) => void }) {
  const [open, setOpen] = useState<Sit | null>(null);
  const [feature, ...rest] = SITS;
  return (
    <main className="screen">
      <div className="head"><div><h1>Sit</h1><p className="sub">Guided stillness, eyes closed</p></div></div>
      <button className="tile big" onClick={() => setOpen(feature)}>
        <Art kind={feature.art} color={feature.color} />
        <span className="meta">{feature.tag}</span>
        <h3 style={{ fontSize: 28 }}>{feature.name}</h3>
        <span className="meta">{feature.mins.join(' or ')} min</span>
      </button>
      <div className="grid2">
        {rest.map((s) => (
          <button key={s.id} className="tile" onClick={() => setOpen(s)}>
            <Art kind={s.art} color={s.color} />
            <h3>{s.name}</h3>
            <span className="meta">{s.mins.join(' · ')} min</span>
          </button>
        ))}
      </div>
      {open && <DetailSheet item={open} kind="sit" onClose={() => setOpen(null)} onStart={(m) => { onLaunch({ kind: 'sit', id: open.id, mins: m }); setOpen(null); }} />}
    </main>
  );
}

export function MoveScreen({ onLaunch }: { onLaunch: (l: Launch) => void }) {
  return (
    <main className="screen">
      <div className="head"><div><h1>Move</h1><p className="sub">Five minutes to get the blood flowing</p></div></div>
      <button className="tile big" onClick={() => onLaunch({ kind: 'move', id: 'wake', mins: 5 })}>
        <Art kind="sun" color="var(--c-leaf)" />
        <span className="meta">Traditional Chinese morning practice</span>
        <h3 style={{ fontSize: 28 }}>Wake the body</h3>
        <span className="meta">5 moves · 1 minute each</span>
        <span className="btn white" style={{ position: 'absolute', right: 16, bottom: 16, minHeight: 44, padding: '8px 18px', fontSize: 15, zIndex: 2 }} aria-hidden="true">Start</span>
      </button>
      <ol className="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: 0 }}>
        {MOVES.map((m, i) => (
          <li key={m.id} className="list-row" style={{ gridTemplateColumns: '2.2em minmax(0, 1fr)' }}>
            <b className="display" style={{ fontSize: 22, color: 'var(--c-leaf)' }}>{i + 1}</b>
            <span><b>{m.title}</b><br /><span className="small">{m.detail}</span></span>
          </li>
        ))}
      </ol>
      <p className="small">Shaking and arm swinging are classic qigong warm-ups. Hold up the sky and Hands climb the feet come from the Ba Duan Jin, the Eight Brocades, practised in parks across China for centuries. Move within a comfortable range; skip or soften anything that hurts.</p>
    </main>
  );
}
