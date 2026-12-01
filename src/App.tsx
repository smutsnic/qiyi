import { Component, useEffect, useState, type ReactNode } from 'react';
import { Icon } from './components/Icons';
import { dayKey, fresh, replaceAll, useData } from './lib/store';
import { Hold } from './screens/Hold';
import { Library } from './screens/Library';
import { Me } from './screens/Me';
import { Onboarding } from './screens/Onboarding';
import { Breathe, MoveScreen, SessionRunner, SitScreen, type Launch } from './screens/Practice';
import { Today } from './screens/Today';

export type Tab = 'today' | 'move' | 'breathe' | 'hold' | 'sit' | 'library' | 'me';
const TABS: { id: Exclude<Tab, 'me'>; label: string; icon: () => React.JSX.Element }[] = [
  { id: 'today', label: 'Today', icon: Icon.today },
  { id: 'move', label: 'Move', icon: Icon.move },
  { id: 'breathe', label: 'Breathe', icon: Icon.breathe },
  { id: 'hold', label: 'Hold', icon: Icon.hold },
  { id: 'sit', label: 'Sit', icon: Icon.sit },
  { id: 'library', label: 'Library', icon: Icon.library },
];
const ALL: Tab[] = ['today', 'move', 'breathe', 'hold', 'sit', 'library', 'me'];
const fromHash = (): Tab => {
  const h = location.hash.slice(1) as Tab;
  return ALL.includes(h) ? h : 'today';
};

export class Boundary extends Component<{ children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <main className="screen" style={{ alignContent: 'center', minHeight: '100svh' }}>
        <h1>Something went wrong</h1>
        <p className="sub">Your practice data may be damaged. Try reloading first.</p>
        <button className="btn" onClick={() => location.reload()}>Reload</button>
        <button className="btn ghost" onClick={() => { replaceAll(fresh()); location.reload(); }}>Start fresh</button>
      </main>
    );
  }
}

export default function App() {
  const d = useData();
  const [, setDay] = useState(dayKey());
  useEffect(() => {
    // re-render when the app comes back or the day rolls over, so Today is never yesterday
    const tick = () => setDay(dayKey());
    const id = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  const [tab, setTab] = useState<Tab>(fromHash);
  const [launch, setLaunch] = useState<Launch | null>(null);

  useEffect(() => {
    const on = () => setTab(fromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (t: Tab) => {
    if (location.hash !== '#' + t) location.hash = t;
    setTab(t);
    window.scrollTo(0, 0);
  };

  if (!d.onboarded) return <Onboarding />;

  return (
    <div className="app">
      {tab === 'today' && <Today key={dayKey()} onLaunch={setLaunch} onTab={go} />}
      {tab === 'move' && <MoveScreen onLaunch={setLaunch} />}
      {tab === 'breathe' && <Breathe onLaunch={setLaunch} />}
      {tab === 'hold' && <Hold />}
      {tab === 'sit' && <SitScreen onLaunch={setLaunch} />}
      {tab === 'library' && <Library />}
      {tab === 'me' && <Me onBack={() => go('today')} />}
      <footer className="tabs">
        <nav aria-label="Main">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => go(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
              <t.icon />
              {t.label}
            </button>
          ))}
        </nav>
      </footer>
      {launch && <SessionRunner launch={launch} onDone={() => setLaunch(null)} />}
    </div>
  );
}
