import { useState } from 'react';
import { Chips } from '../components/Sheet';
import { QUOTES, TALKS } from '../content/words';
import { update, useData } from '../lib/store';

/** "90", "1:30" or "1:02:03" to seconds; anything else is null. */
export function parseStamp(at: string): number | null {
  if (!/^\d{1,5}(:\d{1,2}){0,2}$/.test(at.trim())) return null;
  const parts = at.trim().split(':').map(Number);
  if (parts.length > 1 && parts.slice(1).some((n) => n > 59)) return null;
  return parts.reduce((a, n) => a * 60 + n, 0);
}

export function ytLink(url: string, at?: string): string | null {
  try {
    const u = new URL(url);
    if (!/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(u.hostname)) return null;
    u.hash = '';
    if (at) {
      const secs = parseStamp(at);
      if (secs === null) return null;
      u.searchParams.set('t', secs + 's');
    }
    return u.href;
  } catch {
    return null;
  }
}

export function Library() {
  const d = useData();
  const [view, setView] = useState<'words' | 'talks' | 'mine'>('words');
  const people = ['Everyone', ...new Set([...QUOTES.map((q) => q.who), ...d.snippets.map((s) => s.who)])];
  const [who, setWho] = useState('Everyone');
  const [form, setForm] = useState({ text: '', who: '', at: '', url: '' });
  const [msg, setMsg] = useState('');
  const match = (w: string) => who === 'Everyone' || w === who;

  return (
    <main className="screen">
      <div className="head"><div><h1>Library</h1><p className="sub">Words and talks that move you</p></div></div>
      <Chips label="Section" items={[{ v: 'words', t: 'Words' }, { v: 'talks', t: 'Talks' }, { v: 'mine', t: `My snippets${d.snippets.length ? ` (${d.snippets.length})` : ''}` }]} value={view} onChange={setView} />

      {view === 'words' && (
        <>
          <div style={{ overflowX: 'auto', margin: '0 -4px', padding: '0 4px' }}>
            <div className="chips" style={{ flexWrap: 'nowrap' }}>
              {people.map((p) => <button key={p} className="chip" style={{ whiteSpace: 'nowrap' }} aria-pressed={p === who} onClick={() => setWho(p)}>{p}</button>)}
            </div>
          </div>
          <div className="stack">
            {[...d.snippets.map((s) => ({ who: s.who, text: s.text, source: s.at ? `Your snippet · ${s.at}` : 'Your snippet' })), ...QUOTES].filter((q) => match(q.who)).map((q, i) => (
              <figure className="card" key={i} style={{ margin: 0, display: 'grid', gap: 10 }}>
                <p className="quote">“{q.text}”</p>
                <figcaption className="small"><b style={{ color: 'var(--ink)' }}>{q.who}</b> · {q.source}</figcaption>
              </figure>
            ))}
          </div>
          <p className="small">Short excerpts with their sources. Many quotes online are misattributed, so only ones traceable to a book, a recorded talk or the teacher’s own site are here.</p>
        </>
      )}

      {view === 'talks' && (
        <section>
          <p className="sub" style={{ marginBottom: 8 }}>Full conversations on YouTube. Listen with the screen off, then come back and save the line that stuck.</p>
          {TALKS.map((t) => (
            <div className="list-row" key={t.url}>
              <a href={t.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, textDecorationColor: 'var(--accent)', textUnderlineOffset: 3 }}>{t.title}</a>
              <span className="small" style={{ gridRow: '1 / 3', gridColumn: 2, whiteSpace: 'nowrap' }}>{t.short ?? t.who.split(' ').at(-1)}</span>
              <p className="small">{t.note}</p>
            </div>
          ))}
        </section>
      )}

      {view === 'mine' && (
        <>
          <form
            className="card stack"
            onSubmit={(e) => {
              e.preventDefault();
              let link: string | undefined;
              if (form.at.trim() && parseStamp(form.at) === null) return setMsg('Write the time like 12:34 or 1:02:03.');
              if (form.url.trim()) {
                const l = ytLink(form.url.trim(), form.at.trim());
                if (!l) return setMsg('That is not a YouTube link.');
                link = l;
              }
              update((x) => void x.snippets.unshift({ id: String(Date.now()), text: form.text.trim(), who: form.who.trim(), at: form.at.trim() || undefined, link }));
              setForm({ text: '', who: '', at: '', url: '' });
              setMsg('Saved. It now shows in Words too.');
            }}
          >
            <h3>Save a moment</h3>
            <p className="sub">When a line stops you mid-video, keep it here with the timestamp. The link opens the video right there.</p>
            <textarea required value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="What was said" aria-label="What was said" />
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0,1fr) 6.5em' }}>
              <input type="text" required value={form.who} onChange={(e) => setForm({ ...form, who: e.target.value })} placeholder="Who said it" aria-label="Who said it" />
              <input type="text" inputMode="numeric" value={form.at} onChange={(e) => setForm({ ...form, at: e.target.value })} placeholder="12:34" aria-label="Timestamp" />
            </div>
            <input type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="YouTube link (optional)" aria-label="YouTube link" />
            <button className="btn" type="submit">Save snippet</button>
            {msg && <p className="small" role="status">{msg}</p>}
          </form>
          <section>
            {d.snippets.length === 0 && <p className="sub">Nothing saved yet. Your first one will appear here.</p>}
            {d.snippets.map((s) => (
              <div className="list-row" key={s.id}>
                <div className="stack" style={{ gap: 4 }}>
                  <p>“{s.text}”</p>
                  <span className="small"><b style={{ color: 'var(--ink)' }}>{s.who}</b>{s.at ? ` · ${s.at}` : ''}</span>
                  {s.link && <a href={s.link} target="_blank" rel="noopener noreferrer" className="small" style={{ color: 'var(--accent)', fontWeight: 600 }}>Open at this moment</a>}
                </div>
                <button className="chip" onClick={() => update((x) => void (x.snippets = x.snippets.filter((y) => y.id !== s.id)))} aria-label="Remove snippet">Remove</button>
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
