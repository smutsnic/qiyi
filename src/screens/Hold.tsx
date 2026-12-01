import { useEffect, useRef, useState } from 'react';
import { Art } from '../components/Art';
import { Player } from '../components/Player';
import { Sheet } from '../components/Sheet';
import { Layer } from '../components/Layer';
import { PATTERNS, breathTimeline } from '../lib/breath';
import { buzz, liveChime, liveCtx } from '../lib/audio';
import { MIN_PB, co2Table, fmt, o2Table, suggestTable, tableMins, tableTimeline, type Round } from '../lib/tables';
import { currentPb, dayKey, logSession, setLastFeel, update, useData } from '../lib/store';

const RULES = [
  'Only on dry land, sitting or lying down, somewhere you cannot fall or hit your head. Lie down for personal-best tests.',
  'Never in or near water: not in the bath, pool or ocean, and never while driving.',
  'No hyperventilating or fast, deep breathing before a hold. It hides your warning signs and is a leading cause of shallow-water blackout.',
  'Stop at tingling, dizziness, tunnel vision or confusion. The strong urge to breathe is normal; those signs are not.',
  'One table a day at most, and not every day. Alternate CO2 and O2. Never right before surfing, driving or diving; rest at least 30 minutes after.',
  'Ideally train with someone nearby who knows what you are doing and how to help if you black out.',
  'If you have a heart condition, epilepsy, high blood pressure, are pregnant or are unsure, ask your doctor first.',
];

export function SafetyBriefing({ onAccept }: { onAccept: () => void }) {
  const [ticks, setTicks] = useState<boolean[]>(RULES.map(() => false));
  const all = ticks.every(Boolean);
  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="card stack">
        <h3>What this gives you</h3>
        <p className="sub">Calmer, longer breath holds. Seated tables train your body to tolerate rising CO2 and lower oxygen, and your mind to stay loose through the urge to breathe: the skill that matters in a hold-down.</p>
      </div>
      <div className="warn">
        <h3>Breath-hold training can kill if done wrong</h3>
        <p>Blackout during a hold comes with no warning. On land it is a fall. In water it is drowning. Qi Yi trains your tolerance on land so you are calmer in the water. It does not replace in-person training.</p>
      </div>
      <div>
        <p style={{ fontWeight: 600, marginBottom: 4 }}>Read and tick each one</p>
        {RULES.map((r, i) => (
          <label className="check" key={i}>
            <input type="checkbox" checked={ticks[i]} onChange={(e) => setTicks((t) => t.map((x, j) => (j === i ? e.target.checked : x)))} />
            <span>{r}</span>
          </label>
        ))}
      </div>
      <div className="card stack">
        <h3>For big waves, train in person</h3>
        <p className="sub">Do a freediving course (AIDA, Molchanovs, PADI or SSI) or a surf-specific breath-hold and survival course such as XPT. Learn rescue and blackout response with a buddy.</p>
      </div>
      <button className="btn block" disabled={!all} onClick={onAccept}>
        {all ? 'I understand. Start training' : `Tick all ${RULES.length} to continue`}
      </button>
    </div>
  );
}

function PreCheck({ onGo, onCancel, title }: { onGo: () => void; onCancel: () => void; title: string }) {
  const items = ['I am on dry land, sitting or lying down', 'I am not in or near water, not driving, and not about to surf or dive', 'I will breathe calmly, never hyperventilate'];
  const [ok, setOk] = useState(items.map(() => false));
  return (
    <Sheet onClose={onCancel} color="var(--c-night)" art="ripple" title={title} kicker="Before you start">
      <div>
        {items.map((t, i) => (
          <label className="check" key={t}>
            <input type="checkbox" checked={ok[i]} onChange={(e) => setOk((o) => o.map((x, j) => (j === i ? e.target.checked : x)))} />
            <span style={{ fontWeight: 500 }}>{t}</span>
          </label>
        ))}
      </div>
      <p className="small">Lie down if you can. Close your eyes during holds; sound will guide you. Your phone can be locked.</p>
      <div className="sheet-cta"><button className="btn block" disabled={!ok.every(Boolean)} onClick={onGo}>Begin</button></div>
    </Sheet>
  );
}

type PbStage = 'check' | 'breatheup' | 'final' | 'hold' | 'recover' | 'result';

function PbTest({ onClose }: { onClose: () => void }) {
  const d = useData();
  const prev = currentPb(d);
  const [stage, setStage] = useState<PbStage>('check');
  const [t, setT] = useState(0);
  const [contraction, setContraction] = useState<number | undefined>();
  const [result, setResult] = useState(0);
  const start = useRef(0);
  const lastTick = useRef(0);

  useEffect(() => {
    if (stage !== 'hold') return;
    let wl: { release: () => Promise<void> } | null = null;
    (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock
      ?.request('screen')
      .then((w) => (wl = w))
      .catch(() => {});
    const id = setInterval(() => {
      const s = (performance.now() - start.current) / 1000;
      setT(s);
      const thirty = Math.floor(s / 30);
      if (thirty > lastTick.current) {
        lastTick.current = thirty;
        if (d.settings.cues) liveChime(660, 0.08, 0.5);
      }
    }, 200);
    return () => {
      clearInterval(id);
      void wl?.release().catch(() => {});
    };
  }, [stage, d.settings.cues]);

  useEffect(() => {
    if (stage !== 'recover') return;
    const id = setTimeout(() => setStage('result'), 12000);
    return () => clearTimeout(id);
  }, [stage]);

  if (stage === 'check') return <PreCheck title="Personal-best test" onCancel={onClose} onGo={() => setStage('breatheup')} />;
  if (stage === 'breatheup') {
    const p = PATTERNS.find((x) => x.id === 'breatheup')!;
    return (
      <Player
        title="Breathe-up"
        color="var(--c-lilac)"
        mode="breathe"
        chain
        timeline={breathTimeline(p, 2)}
        onClose={onClose}
        onComplete={() => setStage('final')}
      />
    );
  }
  if (stage === 'final')
    return (
      <Layer>
        <div className="player" style={{ background: 'var(--c-lilac)' }}>
          <div className="player-top"><span /><span className="display" style={{ fontSize: 17 }}>Final breath</span><button className="x" onClick={onClose} aria-label="Cancel test">×</button></div>
          <div className="stage" style={{ alignContent: 'center', gap: 16 }}>
            <p style={{ fontSize: 22, maxWidth: '24ch', fontFamily: 'Outfit, sans-serif' }}>Breathe out gently. Then one full, relaxed breath in, belly then chest. No packing.</p>
            <p style={{ opacity: 0.9, maxWidth: '30ch' }}>Tap Hold as you close your mouth. Lie back, eyes closed, and let everything go loose.</p>
          </div>
          <div className="controls">
            <button
              className="btn white block"
              style={{ maxWidth: 360 }}
              onClick={() => {
                liveCtx();
                if (d.settings.cues) liveChime(165, 0.35, 2.2);
                buzz([60, 60, 60]);
                start.current = performance.now();
                lastTick.current = 0;
                setT(0);
                setStage('hold');
              }}
            >
              Hold
            </button>
          </div>
        </div>
      </Layer>
    );
  if (stage === 'hold')
    return (
      <Layer><div className="player" style={{ background: '#0f1a33' }}>
        <div className="player-top"><span /><span className="display" style={{ fontSize: 17 }}>Personal-best hold</span><span style={{ width: 44 }} /></div>
        <button
          className="stage"
          style={{ background: 'none', border: 0, color: '#fff', cursor: 'pointer', alignContent: 'center', gap: 16 }}
          onClick={() => {
            const s = (performance.now() - start.current) / 1000;
            setResult(s);
            if (d.settings.cues) {
              liveChime(392, 0.25, 1.4);
              setTimeout(() => liveChime(587, 0.2, 1.4), 350);
            }
            setStage('recover');
          }}
          aria-label="Tap anywhere to breathe and end the hold"
        >
          <span className="display" style={{ fontSize: 'clamp(64px, 22vw, 120px)', fontVariantNumeric: 'tabular-nums' }}>{fmt(t)}</span>
          <span style={{ fontSize: 20, opacity: 0.9 }}>Tap anywhere to breathe</span>
          <span style={{ opacity: 0.7, maxWidth: '30ch' }}>Relax your jaw and shoulders. Stop at tingling or dizziness. A soft tick sounds every 30 seconds.</span>
        </button>
        <div className="controls">
          <button className="btn light" disabled={contraction !== undefined} onClick={() => setContraction((performance.now() - start.current) / 1000)}>
            {contraction !== undefined ? `First contraction at ${fmt(contraction)}` : 'Mark first contraction'}
          </button>
          {prev > 0 && <span className="small" style={{ color: 'rgba(255,255,255,.75)' }}>Your best: {fmt(prev)}. No need to beat it today.</span>}
        </div>
      </div></Layer>
    );
  if (stage === 'recover')
    return (
      <Layer><div className="player" style={{ background: 'var(--c-teal)' }}>
        <div className="player-top"><span /><span /><span /></div>
        <div className="stage" style={{ alignContent: 'center', gap: 16 }}>
          <h1>Recovery breaths</h1>
          <p style={{ fontSize: 19, maxWidth: '28ch' }}>Quick, full inhale. Hold it for a second with gentle pressure, then exhale. Three times. Stay seated.</p>
        </div>
        <div className="controls"><button className="btn white" onClick={() => setStage('result')}>I have recovered</button></div>
      </div></Layer>
    );

  const isPb = result > prev;
  return (
    <Layer>
    <div className="player" style={{ background: 'var(--c-teal)' }}>
      <div className="player-top"><span /><span /><span /></div>
      <div className="stage" style={{ alignContent: 'center', gap: 14 }}>
        <p style={{ fontSize: 18, opacity: 0.9 }}>{isPb && prev > 0 ? 'New personal best' : 'Your hold'}</p>
        <span className="display" style={{ fontSize: 88, fontWeight: 700 }}>{fmt(result)}</span>
        {contraction !== undefined && <p>First contraction at {fmt(contraction)}. Later contractions over time show adaptation.</p>}
        <p style={{ maxWidth: '32ch', opacity: 0.9 }}>Tables are now set from your best hold. Retest every two weeks. Rest from holds for the rest of today.</p>
      </div>
      <div className="controls">
        <button
          className="btn white block"
          style={{ maxWidth: 360 }}
          onClick={() => {
            update((x) => {
              x.pbs.push({ date: dayKey(), secs: Math.round(result), contraction: contraction !== undefined ? Math.round(contraction) : undefined });
            });
            logSession({ kind: 'pb', ref: 'pb', secs: Math.round(result + 120) });
            onClose();
          }}
        >
          Save
        </button>
        <button className="btn light" onClick={onClose}>Discard</button>
      </div>
    </div>
    </Layer>
  );
}

function PbChart({ pbs }: { pbs: { date: string; secs: number }[] }) {
  if (pbs.length < 2) return null;
  const W = 320;
  const H = 120;
  const max = Math.max(...pbs.map((p) => p.secs)) * 1.1;
  const pts = pbs.map((p, i) => [16 + (i * (W - 32)) / (pbs.length - 1), H - 16 - (p.secs / max) * (H - 32)]);
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Personal best over time">
      <path d={path + ` L${pts.at(-1)![0]} ${H - 8} L16 ${H - 8}Z`} fill="var(--c-teal)" opacity=".12" />
      <path d={path} fill="none" stroke="var(--c-teal)" strokeWidth="3" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="var(--c-teal)" />)}
    </svg>
  );
}

const TABLES = {
  co2: { name: 'CO2 table', tag: 'Tolerance to the urge to breathe', color: 'var(--c-sea)', art: 'waves' as const, why: 'Same hold every round, less rest each time. It trains you to stay relaxed while CO2 builds, which is what that burning urge to breathe in a hold-down really is.', make: co2Table },
  o2: { name: 'O2 table', tag: 'Longer holds, full rest', color: 'var(--c-night)', art: 'moon' as const, why: 'Full two-minute rests while the hold grows to about 80% of your best. It trains your body to work on less oxygen. Never push past the table.', make: o2Table },
};

export function Hold() {
  const d = useData();
  const best = currentPb(d);
  const pb = best >= MIN_PB ? best : 0; // tables need a meaningful baseline
  const [open, setOpen] = useState<null | 'co2' | 'o2'>(null);
  const [check, setCheck] = useState<null | 'co2' | 'o2'>(null);
  const [run, setRun] = useState<null | { k: 'co2' | 'o2'; rounds: Round[] }>(null);
  const [pbTest, setPbTest] = useState(false);
  const today = dayKey();
  const trained = d.tables.filter((t) => t.completed);
  const suggestion = suggestTable(trained.map((t) => ({ date: t.date, table: t.table })), today);
  const trainedToday = d.tables.some((t) => t.date === today) || d.pbs.some((p) => p.date === today);

  if (!d.safetyAck)
    return (
      <main className="screen">
        <div className="head"><div><h1>Hold</h1><p className="sub">Breath-hold training for big-wave calm</p></div></div>
        <SafetyBriefing onAccept={() => update((x) => void (x.safetyAck = today))} />
      </main>
    );

  return (
    <main className="screen">
      <div className="head"><div><h1>Hold</h1><p className="sub">Calm under the wave starts on land</p></div></div>

      <section className="card stack" aria-label="Personal best">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="stat">
            <span className="small">Personal best</span>
            <b style={{ fontSize: 44 }}>{best ? fmt(best) : '0:00'}</b>
          </div>
          <button className="btn" onClick={() => setPbTest(true)} disabled={trainedToday}>{best ? 'Retest' : 'Find your baseline'}</button>
        </div>
        {trainedToday && <p className="small">You have trained holds today. Your body adapts on rest days; come back tomorrow.</p>}
        {!best && !trainedToday && <p className="sub">One relaxed maximum hold, after a two-minute breathe-up. Your tables are built from it.</p>}
        {best > 0 && best < MIN_PB && <p className="sub">Tables start once a relaxed hold reaches {MIN_PB} seconds. Until then, practise Breathe-up and Balance daily and retest in a week. Comfort grows fast.</p>}
        <PbChart pbs={d.pbs} />
        {d.pbs.at(-1)?.contraction !== undefined && <p className="small">Last first contraction at {fmt(d.pbs.at(-1)!.contraction!)}.</p>}
      </section>

      <div className="section-title"><h2>Tables</h2><span className="small">{pb ? (suggestion === 'rest' || trainedToday ? 'Rest day' : `Today: ${TABLES[suggestion].name}`) : 'Needs a baseline'}</span></div>
      <div className="grid2">
        {(Object.keys(TABLES) as ('co2' | 'o2')[]).map((k) => {
          const t = TABLES[k];
          const rounds = pb ? t.make(pb) : null;
          return (
            <button key={k} className="tile" onClick={() => setOpen(k)} aria-label={`${t.name}. ${t.tag}`}>
              <Art kind={t.art} color={t.color} />
              {pb && suggestion === k && !trainedToday && <span className="pill" style={{ position: 'absolute', top: 14, left: 14, color: 'var(--ink)' }}>Suggested</span>}
              <h3>{t.name}</h3>
              <span className="meta">{rounds ? `${tableMins(rounds)} min · 8 holds` : t.tag}</span>
            </button>
          );
        })}
      </div>

      {d.tables.filter((t) => t.completed).length > 0 && (
        <section>
          <h3 style={{ marginBottom: 6 }}>Recent training</h3>
          {d.tables.filter((t) => t.completed).slice(-5).reverse().map((t, i) => (
            <div className="list-row" key={i}>
              <span><b>{TABLES[t.table].name}</b> · built from {fmt(t.pb)}</span>
              <span className="small">{t.early ? `${t.early} early` : 'All holds'} · {t.date.slice(5)}</span>
            </div>
          ))}
        </section>
      )}

      <details className="card">
        <summary style={{ fontWeight: 600, cursor: 'pointer' }}>Safety rules</summary>
        <ul style={{ paddingLeft: 18, margin: '12px 0 0', display: 'grid', gap: 8 }}>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      </details>

      {open && (
        <Sheet onClose={() => setOpen(null)} color={TABLES[open].color} art={TABLES[open].art} title={TABLES[open].name} kicker={TABLES[open].tag}>
          <p>{TABLES[open].why}</p>
          {pb ? (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table className="rounds">
                  <thead><tr><th>Round</th><th>Breathe</th><th>Hold</th></tr></thead>
                  <tbody>{TABLES[open].make(pb).map((r, i) => <tr key={i}><td>{i + 1}</td><td>{fmt(r.rest)}</td><td>{fmt(r.hold)}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="small">Built from your best of {fmt(pb)}. Before each hold, breathe out gently, then take one full, relaxed breath. No packing or forced extra gulps. If a hold feels wrong, breathe. That is always the right call.</p>
              <div className="sheet-cta"><button className="btn block" disabled={trainedToday} onClick={() => { setCheck(open); setOpen(null); }}>
                {trainedToday ? 'Already trained today' : `Begin · ${tableMins(TABLES[open].make(pb))} min`}
              </button></div>
            </>
          ) : (
            <button className="btn block" onClick={() => { setOpen(null); setPbTest(true); }}>Find your baseline first</button>
          )}
        </Sheet>
      )}
      {check && <PreCheck title={TABLES[check].name} onCancel={() => setCheck(null)} onGo={() => { setRun({ k: check, rounds: TABLES[check].make(pb) }); setCheck(null); }} />}
      {run && (
        <Player
          title={TABLES[run.k].name}
          color={TABLES[run.k].color}
          mode="table"
          timeline={tableTimeline(run.rounds)}
          onClose={() => setRun(null)}
          onLog={({ early, secs, complete }) => {
            update((x) => void x.tables.push({ date: today, table: run.k, pb, completed: complete, early }));
            logSession({ kind: 'table', ref: run.k, secs });
          }}
          onComplete={({ feel }) => {
            if (feel) setLastFeel(feel);
            setRun(null);
          }}
        />
      )}
      {pbTest && <PbTest onClose={() => setPbTest(false)} />}
    </main>
  );
}
