import { useState } from 'react';
import { Art } from '../components/Art';
import { Icon } from '../components/Icons';

const IC: Record<string, () => React.JSX.Element> = { hold: Icon.hold, flow: Icon.breathe, screen: Icon.eye, calm: Icon.sit, create: Icon.library, morning: Icon.today, surf: Icon.breathe, evening: Icon.sit };
const ic = (k: string) => { const C = IC[k]; return <span style={{ width: 24, height: 24, display: 'inline-flex' }}><C /></span>; };
import { update, type Goal, type When } from '../lib/store';

const GOALS: { v: Goal; t: string; d: string; c: string }[] = [
  { v: 'hold', t: 'Breath-hold & big-wave safety', d: 'Calm, longer holds, trained on land', c: 'var(--c-night)' },
  { v: 'flow', t: 'Flow', d: 'Clear mind, full attention in the water', c: 'var(--c-sea)' },
  { v: 'screen', t: 'Less screen time', d: 'Short sessions, phone down after', c: 'var(--c-sun)' },
  { v: 'calm', t: 'Calm & grounding', d: 'Steady, whatever the day brings', c: 'var(--c-teal)' },
  { v: 'create', t: 'Inspiration', d: 'Words and talks that open things up', c: 'var(--c-lilac)' },
];
const WHEN: { v: When; t: string; d: string; c: string }[] = [
  { v: 'morning', t: 'First thing in the morning', d: 'Before the phone, before the day', c: 'var(--c-sun)' },
  { v: 'surf', t: 'Before I surf', d: 'A primer in the car park', c: 'var(--c-sea)' },
  { v: 'evening', t: 'In the evening', d: 'To wind down', c: 'var(--c-night)' },
];

function Pick({ on, toggle, t, d, c, ic }: { on: boolean; toggle: () => void; t: string; d: string; c: string; ic: React.ReactNode }) {
  return (
    <button className="pick" aria-pressed={on} onClick={toggle}>
      <span className="ic" style={{ background: c }}>{ic}</span>
      <span><b style={{ display: 'block' }}>{t}</b><span className="small">{d}</span></span>
      <span className="tick">{on && <span style={{ width: 14, height: 14, display: 'inline-flex' }}><Icon.check /></span>}</span>
    </button>
  );
}

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goals, setGoals] = useState<Goal[]>(['hold', 'flow', 'screen']);
  const [when, setWhen] = useState<When[]>(['morning', 'surf']);
  const tog = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const finish = () => update((x) => { x.onboarded = true; x.name = name.trim(); x.goals = goals; x.when = when; });

  return (
    <div className="onb">
      <div className="stack" style={{ alignContent: 'center', gap: 20 }}>
        {step === 0 && (
          <>
            <div className="onb-art" style={{ position: 'relative', borderRadius: 40, overflow: 'hidden', maxWidth: 260 }}>
              <Art kind="sun" color="var(--c-sun)" />
            </div>
            <h1 style={{ fontSize: 44 }}>Qi Yi</h1>
            <p style={{ fontSize: 19 }}>Energy and intention. A few minutes of breath and stillness, so you can put the phone down and meet the day, and the ocean, with a clear head.</p>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name (optional)" aria-label="Your first name" />
          </>
        )}
        {step === 1 && (
          <>
            <h1>What do you want from your practice?</h1>
            <p className="sub">Choose any. Your daily plan is built from these.</p>
            <div className="stack" style={{ gap: 10 }}>{GOALS.map((g) => <Pick key={g.v} on={goals.includes(g.v)} toggle={() => setGoals(tog(goals, g.v))} t={g.t} d={g.d} c={g.c} ic={ic(g.v)} />)}</div>
          </>
        )}
        {step === 2 && (
          <>
            <h1>When will you practise?</h1>
            <p className="sub">Small and regular works best.</p>
            <div className="stack" style={{ gap: 10 }}>{WHEN.map((g) => <Pick key={g.v} on={when.includes(g.v)} toggle={() => setWhen(tog(when, g.v))} t={g.t} d={g.d} c={g.c} ic={ic(g.v)} />)}</div>
          </>
        )}
      </div>
      <div className="stack">
        <div className="dots" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i === step ? 'on' : ''} />)}</div>
        <span className="sr-only" aria-live="polite">Step {step + 1} of 3</span>
        <button className="btn block" disabled={step === 1 && goals.length === 0} onClick={() => (step < 2 ? setStep(step + 1) : finish())}>{step === 0 ? 'Begin' : step === 1 ? 'Continue' : 'Start practising'}</button>
        {step > 0 && <button className="btn ghost block" onClick={() => setStep(step - 1)}>Back</button>}
      </div>
    </div>
  );
}
