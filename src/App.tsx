import { useEffect, useState } from 'react';
import { Icon } from './components/Icons';
import { useData } from './lib/store';
import { Hold } from './screens/Hold';
import { Library } from './screens/Library';
import { Me } from './screens/Me';
import { Onboarding } from './screens/Onboarding';
import { Breathe, SessionRunner, SitScreen, type Launch } from './screens/Practice';
import { Today } from './screens/Today';

export type Tab = 'today' | 'breathe' | 'hold' | 'sit' | 'library' | 'me';
const TABS: { id: Exclude<Tab, 'me'>; label: string; icon: () => React.JSX.Element }[] = [
  { id: 'today', label: 'Today', icon: Icon.today },
  { id: 'breathe', label: 'Breathe', icon: Icon.breathe },
  { id: 'hold', label: 'Hold', icon: Icon.hold },
  { id: 'sit', label: 'Sit', icon: Icon.sit },
  { id: 'library', label: 'Library', icon: Icon.library },
];
const ALL: Tab[] = ['today', 'breathe', 'hold', 'sit', 'library', 'me'];
const fromHash = (): Tab => {
  const h = location.hash.slice(1) as Tab;
  return ALL.includes(h) ? h : 'today';
};

export default function App() {
  const d = useData();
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
      {tab === 'today' && <Today onLaunch={setLaunch} onTab={go} />}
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
