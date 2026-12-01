import { useRef, useState } from 'react';
import { currentPb, dayKey, daysThisWeek, fresh, replaceAll, update, useData, type Data } from '../lib/store';
import { fmt } from '../lib/tables';
import { canInstall, install, isIos, isStandalone } from '../lib/install';

export function Me({ onBack }: { onBack: () => void }) {
  const d = useData();
  const today = dayKey();
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState('');
  const [pending, setPending] = useState<unknown>(null);
  const file = useRef<HTMLInputElement>(null);
  const days = new Set(d.sessions.map((s) => s.date));
  const weekAgo = Date.now() - 7 * 864e5;
  const weekMins = Math.round(d.sessions.filter((s) => s.at >= weekAgo).reduce((a, s) => a + s.secs, 0) / 60);
  const pb = currentPb(d);
  const last14 = Array.from({ length: 14 }, (_, i) => dayKey(Date.now() - (13 - i) * 864e5));
  const flows = d.flow.slice(-7);
  const set = (k: keyof Data['settings']) => (e: React.ChangeEvent<HTMLInputElement>) => update((x) => void (x.settings[k] = e.target.checked));

  const exportUrl = () => URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }));

  return (
    <main className="screen">
      <div className="head">
        <div><h1>{d.name || 'You'}</h1><p className="sub">Progress and settings</p></div>
        <button className="btn ghost" style={{ minHeight: 44, padding: '8px 16px' }} onClick={onBack}>Back</button>
      </div>

      <section className="card stack">
        <div className="stats">
          <div className="stat"><b>{daysThisWeek([...days], today)}<span style={{ fontSize: 18, color: 'var(--muted)' }}>/7</span></b><span className="small">days this week</span></div>
          <div className="stat"><b>{weekMins}</b><span className="small">min this week</span></div>
          <div className="stat"><b>{pb ? fmt(pb) : '—'}</b><span className="small">best hold</span></div>
        </div>
        <div className="days" aria-label="Last 14 days">
          {last14.map((k) => <div key={k} className={`day${days.has(k) ? ' on' : ''}${k === today ? ' today' : ''}`} title={k} />)}
        </div>
        <p className="small">A filled circle is any practice. Missed days are fine; coming back is the practice.</p>
      </section>

      {flows.length > 0 && (
        <section className="card stack">
          <h3>Flow check-ins</h3>
          {flows.slice().reverse().map((f) => (
            <div key={f.date} className="list-row" style={{ gridTemplateColumns: '5em minmax(0,1fr)' }}>
              <b style={{ fontVariantNumeric: 'tabular-nums' }}>{'●'.repeat(f.rating)}<span style={{ color: 'var(--line)' }}>{'●'.repeat(5 - f.rating)}</span></b>
              <span className="small">{f.date.slice(5)}{f.note ? ` · ${f.note}` : ''}</span>
            </div>
          ))}
        </section>
      )}

      {!isStandalone() && (
        <section className="card stack">
          <h3>Put Qi Yi on your home screen</h3>
          {isIos() ? (
            <p className="sub">In Safari, tap the Share button, then <b>Add to Home Screen</b>. It then opens full screen and works offline.</p>
          ) : canInstall() ? (
            <button className="btn" onClick={() => void install()}>Install app</button>
          ) : (
            <p className="sub">In Chrome, open the menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>
          )}
        </section>
      )}

      <section className="card">
        <h3 style={{ marginBottom: 4 }}>Sound</h3>
        <label className="switch"><span>Breath and ocean sounds</span><input type="checkbox" checked={d.settings.bed} onChange={set('bed')} /></label>
        <label className="switch"><span>Cue tones and bells</span><input type="checkbox" checked={d.settings.cues} onChange={set('cues')} /></label>
        <label className="switch"><span>Voice guidance<br /><span className="small">Spoken while the screen is on</span></span><input type="checkbox" checked={d.settings.voice} onChange={set('voice')} /></label>
        <label className="switch"><span>Vibration<br /><span className="small">Android only</span></span><input type="checkbox" checked={d.settings.haptics} onChange={set('haptics')} /></label>
      </section>

      <section className="card stack">
        <h3>Your data</h3>
        <p className="sub">Everything stays on this phone. Nothing is sent anywhere. Back it up to move to a new phone.</p>
        <div className="row">
          <a className="btn ghost" href="#me" onClick={(e) => { const a = e.currentTarget; const url = exportUrl(); a.href = url; a.download = `qiyi-backup-${today}.json`; setTimeout(() => { URL.revokeObjectURL(url); a.removeAttribute('download'); a.href = '#me'; }, 1000); }}>Back up</a>
          <button className="btn ghost" onClick={() => file.current?.click()}>Restore</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            e.target.value = '';
            try { const j = JSON.parse(await f.text()); if (j?.v !== 1) throw new Error(); setPending(j); setMsg(''); } catch { setMsg('That file is not a Qi Yi backup.'); }
          }} />
        </div>
        {pending !== null && (
          <div className="warn"><p>Replace everything on this phone with the backup? Your current data will be lost.</p><div className="row"><button className="btn" onClick={() => { replaceAll(pending); setPending(null); setMsg('Restored.'); }}>Replace</button><button className="btn ghost" onClick={() => setPending(null)}>Cancel</button></div></div>
        )}
        {msg && <p className="small" role="status">{msg}</p>}
        {!confirmReset ? (
          <button className="btn ghost" style={{ color: 'var(--danger)' }} onClick={() => setConfirmReset(true)}>Erase everything</button>
        ) : (
          <div className="warn"><p>Erase all sessions, holds, snippets and settings from this phone? This cannot be undone.</p><div className="row"><button className="btn" style={{ background: 'var(--danger)' }} onClick={() => { replaceAll(fresh()); setConfirmReset(false); }}>Erase</button><button className="btn ghost" onClick={() => setConfirmReset(false)}>Keep</button></div></div>
        )}
      </section>

      <section className="card stack">
        <h3>Qi Yi</h3>
        <p className="sub"><b style={{ color: 'var(--ink)' }}>Qi</b> is energy, the breath of life. <b style={{ color: 'var(--ink)' }}>Yi</b> is intention, the mind that guides it. Turn the words around and you hear <i>yìqǐ</i>, together.</p>
        <p className="small">Version 0.1 · Built to be used briefly, then closed.</p>
      </section>
    </main>
  );
}
