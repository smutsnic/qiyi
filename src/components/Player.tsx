import { useEffect, useMemo, useRef, useState } from 'react';
import type { Timeline } from '../lib/timeline';
import { promptAt, segmentAt, sizeAt } from '../lib/timeline';
import { buzz, encodeWav, primeSpeech, renderSession, speak, type VoiceClip } from '../lib/audio';
import { loadVoice } from '../lib/voice';
import { chapterAt } from '../lib/timeline';
import { Figure } from './Figure';
import RenderWorker from '../lib/render.worker?worker';

/** Render off the main thread so the UI never freezes; fall back if workers fail. */
function renderWav(tl: Timeline, opts: { bed: boolean; cues: boolean }, voice: VoiceClip[]): Promise<Blob> {
  return new Promise((resolve) => {
    const fallback = () => resolve(encodeWav(renderSession(tl, opts, voice)));
    try {
      const w = new RenderWorker();
      w.onmessage = (e: MessageEvent<Blob>) => {
        resolve(e.data);
        w.terminate();
      };
      w.onerror = () => {
        w.terminate();
        fallback();
      };
      w.postMessage({ tl, opts, voice });
    } catch {
      fallback();
    }
  });
}
import { fmt } from '../lib/tables';
import { plural, useData } from '../lib/store';
import { Icon } from './Icons';
import { Layer } from './Layer';

export type PlayerMode = 'breathe' | 'sit' | 'table' | 'move';

interface Props {
  title: string;
  color: string;
  timeline: Timeline;
  mode: PlayerMode;
  onClose: () => void;
  /** called once when the session reaches its end, even with the screen locked */
  onLog?: (r: { early: number; secs: number; complete: boolean }) => void;
  /** called when the person leaves the end screen */
  onComplete: (r: { feel?: number; early: number }) => void;
  /** skip the end screen (used when chaining into another step) */
  chain?: boolean;
}

type Status = 'loading' | 'ready' | 'playing' | 'paused' | 'done';

export function Player({ title, color, timeline: tl, mode, onClose, onComplete, onLog, chain }: Props) {
  const { settings } = useData();
  const [status, setStatus] = useState<Status>('loading');
  const [segI, setSegI] = useState(-1);
  const [sec, setSec] = useState(0);
  const [prompt, setPrompt] = useState<string>('');
  const [chapterI, setChapterI] = useState(0);
  const [voiceCount, setVoiceCount] = useState(0);
  const lastChapter = useRef(-1);
  const [eyes, setEyes] = useState(false);
  const [feel, setFeel] = useState<number | undefined>();
  const [early, setEarlyState] = useState<Set<number>>(new Set());
  const earlyRef = useRef<Set<number>>(new Set());
  const setEarly = (fn: (s: Set<number>) => Set<number>) => {
    earlyRef.current = fn(earlyRef.current);
    setEarlyState(earlyRef.current);
  };
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string>('');
  const orbRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const clock = useRef({ base: 0, startedAt: 0 });
  const lastSeg = useRef(-1);
  const lastPrompt = useRef('');
  const wake = useRef<{ release: () => Promise<void> } | null>(null);
  const silent = !settings.cues && !settings.bed && !settings.voice;
  // live speech is only a fallback for when the recorded voice could not load (e.g. first use offline)
  const [liveVoice, setLiveVoice] = useState(false);
  const statusRef = useRef<Status>('loading');
  statusRef.current = status;
  const finished = useRef(false);
  const finishRef = useRef<() => void>(() => {});
  const guided = liveVoice && mode !== 'breathe';
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Render the whole session to audio up front so it keeps playing with the screen locked.
  useEffect(() => {
    let cancelled = false;
    const id = setTimeout(async () => {
      if (silent) {
        setStatus('ready');
        return;
      }
      let clips: VoiceClip[] = [];
      if (settings.voice && tl.voice?.length) {
        const v = await loadVoice(tl);
        clips = v.clips;
        setVoiceCount(clips.length);
        if (!clips.length) setLiveVoice(true);
      }
      if (cancelled) return;
      const wav = await renderWav(tl, { bed: settings.bed, cues: settings.cues }, clips);
      if (cancelled) return;
      urlRef.current = URL.createObjectURL(wav);
      const a = new Audio(urlRef.current);
      a.preload = 'auto';
      a.addEventListener('ended', () => finishRef.current());
      a.addEventListener('pause', () => {
        // a phone call, Siri or the lock-screen control paused us
        if (!a.ended && statusRef.current === 'playing') {
          setStatus('paused');
          setMediaState('paused');
        }
      });
      a.addEventListener('play', () => {
        if (statusRef.current === 'paused') {
          setStatus('playing');
          setMediaState('playing');
        }
      });
      audioRef.current = a;
      setStatus('ready');
    }, 30);
    return () => {
      cancelled = true;
      clearTimeout(id);
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* ignore */
      }
      void wake.current?.release().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setMediaState(st: 'playing' | 'paused' | 'none') {
    try {
      if (navigator.mediaSession) navigator.mediaSession.playbackState = st;
    } catch {
      /* optional */
    }
  }

  const now = () => {
    const a = audioRef.current;
    if (a) return a.currentTime;
    return clock.current.base + (status === 'playing' ? (performance.now() - clock.current.startedAt) / 1000 : 0);
  };

  // Animation loop: reads the audio clock and moves the orb.
  useEffect(() => {
    if (status !== 'playing') return;
    let raf = 0;
    const loop = () => {
      const t = now();
      if (t >= tl.total) {
        finish();
        return;
      }
      const { index, seg, progress } = segmentAt(tl, t);
      const ch = chapterAt(tl, t);
      if (ch && ch.index !== lastChapter.current) {
        lastChapter.current = ch.index;
        setChapterI(ch.index);
      }
      const size = mode === 'move' ? sizeAt(tl, t) : mode === 'sit' ? 0.55 + 0.05 * Math.sin((t * 2 * Math.PI) / 11) : mode === 'table' ? (seg.kind === 'hold' ? 0.5 : 0.5 + 0.1 * Math.sin((t * 2 * Math.PI) / 8)) : sizeAt(tl, t);
      if (orbRef.current) {
        if (calm) orbRef.current.style.opacity = (0.35 + 0.65 * size).toFixed(3);
        else orbRef.current.style.transform = `scale(${size.toFixed(4)})`;
      }
      if (ringRef.current) {
        const frac = mode === 'table' ? progress : t / tl.total;
        ringRef.current.style.strokeDashoffset = String(100 - frac * 100);
      }
      if (index !== lastSeg.current) {
        lastSeg.current = index;
        setSegI(index);
        if (index > 0 || t < 1) {
          if (settings.haptics) buzz(seg.kind === 'hold' ? [40, 60, 40] : 30);
          if (liveVoice && seg.speak && (mode === 'table' || (mode === 'breathe' && seg.round === 1))) speak(seg.speak);
        }
      }
      const p = promptAt(tl, t);
      if (p && p.text !== lastPrompt.current) {
        lastPrompt.current = p.text;
        setPrompt(p.text);
        if (liveVoice) speak(p.text);
      }
      setSec(Math.floor(t));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function play() {
    if (liveVoice) primeSpeech();
    const a = audioRef.current;
    if (a) {
      try {
        await a.play();
      } catch {
        audioRef.current = null; // autoplay refused: fall back to the silent clock
      }
    }
    clock.current.startedAt = performance.now();
    setStatus('playing');
    setMediaState('playing');
    try {
      const ms = navigator.mediaSession;
      if (ms) {
        ms.metadata = new MediaMetadata({ title, artist: 'Qi Yi' });
        ms.setActionHandler('pause', () => pause());
        ms.setActionHandler('play', () => void play());
      }
    } catch {
      /* optional */
    }
    try {
      const wl = (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
      // Only voice-guided sessions need the screen awake; everything else is in the audio.
      if (guided && wl && !wake.current) wake.current = await wl.request('screen');
    } catch {
      /* the audio keeps going even if the screen sleeps */
    }
  }

  function pause() {
    clock.current.base = now();
    setStatus('paused');
    setMediaState('paused');
    audioRef.current?.pause();
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ignore */
    }
  }

  function finish() {
    if (finished.current) return;
    finished.current = true;
    // let the closing bell ring out: the audio has a few seconds of tail
    void wake.current?.release().catch(() => {});
    wake.current = null;
    setEyes(false);
    setMediaState('none');
    onLog?.({ early: earlyRef.current.size, secs: Math.round(tl.total), complete: true });
    if (chain) {
      audioRef.current?.pause();
      onComplete({ early: earlyRef.current.size });
      return;
    }
    setStatus('done');
  }
  finishRef.current = finish;

  function endEarly() {
    const t = Math.floor(now());
    if (!finished.current && t >= 60 && !chain) onLog?.({ early: earlyRef.current.size, secs: t, complete: false });
    onClose();
  }

  const seg = segI >= 0 ? tl.segments[segI] : tl.segments[0];
  const segLeft = Math.max(0, Math.ceil(seg.end - sec));
  const holds = useMemo(() => tl.segments.filter((s) => s.kind === 'hold').length, [tl]);
  const nextHold = mode === 'table' ? tl.segments.slice(segI + 1).find((s) => s.kind === 'hold') : undefined;

  if (status === 'done') {
    return (
      <Layer>
      <div className="player end" style={{ background: color }}>
        <div className="player-top"><span /><button className="x" onClick={() => onComplete({ feel, early: early.size })} aria-label="Close">×</button></div>
        <div className="stage" style={{ alignContent: 'center', gap: 22 }}>
          <h1 style={{ fontSize: 40 }}>Nicely done.</h1>
          <p style={{ fontSize: 18, opacity: 0.92 }}>Take one more breath here.</p>
          <p style={{ fontSize: 18, opacity: 0.92, maxWidth: '30ch' }}>
            {mode === 'table' ? `${holds} holds complete${early.size ? `, ${early.size} ended early. That is useful data, not failure.` : '.'} No more holds today.` : `${plural(Math.max(1, Math.round(tl.total / 60)), 'minute')} of ${title}.`}
          </p>
          <div style={{ width: 'min(100%, 360px)', display: 'grid', gap: 10 }}>
            <p style={{ fontWeight: 600 }}>How do you feel?</p>
            <div className="rating" role="group" aria-label="How do you feel">
              {['Tense', 'Meh', 'Okay', 'Calm', 'Clear'].map((l, i) => (
                <button key={l} aria-pressed={feel === i + 1} onClick={() => setFeel(i + 1)} style={{ fontSize: 15, background: feel === i + 1 ? '#fff' : 'rgba(255,255,255,.15)', color: feel === i + 1 ? '#1d2231' : '#fff', borderColor: 'rgba(255,255,255,.4)' }}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="controls">
          <p style={{ opacity: 0.85 }}>That’s it. Close Qi Yi and carry this with you.</p>
          <button className="btn white block" style={{ maxWidth: 360 }} onClick={() => onComplete({ feel, early: early.size })}>Done</button>
        </div>
      </div>
      </Layer>
    );
  }

  const showCount = mode !== 'sit';
  const label = status === 'loading' ? 'Preparing' : status === 'ready' ? 'Ready' : status === 'paused' ? 'Paused' : mode === 'sit' ? '' : seg.label;

  return (
    <Layer>
    <div className="player" data-voice={voiceCount} role="dialog" aria-modal="true" aria-label={title} style={{ background: mode === 'table' && seg.kind === 'hold' && status === 'playing' ? '#0f1a33' : color }}>
      <div className="player-top">
        {mode === 'move' ? <span style={{ width: 44 }} /> : (
          <button className="btn light" style={{ minHeight: 44, padding: '8px 14px', fontSize: 15 }} onClick={() => setEyes(true)} disabled={status !== 'playing'} aria-label="Eyes closed mode: darken the screen">
            <Icon.eye /> Eyes closed
          </button>
        )}
        <span className="display" style={{ fontSize: 17, opacity: 0.95 }}>{title}</span>
        <button className="x" onClick={endEarly} aria-label="End session">×</button>
      </div>

      <div className="stage">
        <div style={{ display: 'grid', justifyItems: 'center' }}>
          <div className="orb-wrap">
            <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} aria-hidden="true">
              <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.2" />
              <circle ref={ringRef} cx="50" cy="50" r="48" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" />
            </svg>
            <div className="orb" ref={orbRef} style={{ transform: calm ? 'scale(.8)' : 'scale(.45)' }} />
            <div style={{ position: 'relative', display: 'grid', gap: 2 }}>
              {mode === 'move' ? <Figure pose={(tl.chapters?.[chapterI]?.figure ?? 'shake') as never} /> : <span className="phase" aria-live="polite">{label}</span>}
              {showCount && mode !== 'move' && status === 'playing' && <span className="count" style={{ color: '#1d2231' }}>{mode === 'table' ? fmt(segLeft) : segLeft}</span>}
            </div>
          </div>
          {mode === 'move' && tl.chapters && (() => {
            const ch = tl.chapters[chapterI];
            const next = tl.chapters[chapterI + 1];
            return (
              <div style={{ display: 'grid', gap: 8, justifyItems: 'center', marginTop: 16 }}>
                <p className="display" style={{ fontSize: 'clamp(24px, 6vw, 32px)' }}>{status === 'ready' ? 'Five moves, one minute each' : ch.title}</p>
                <p style={{ opacity: 0.92, maxWidth: '32ch' }}>{status === 'ready' ? 'Stand up with a little space around you. Press play; the voice and the beat will lead.' : ch.detail}</p>
                {status !== 'ready' && <p className="count" style={{ fontSize: 15 }}>{fmt(Math.max(0, ch.end - sec))} left{next && next.title !== 'Stand still' ? ` · next: ${next.title}` : ''}</p>}
              </div>
            );
          })()}
          {mode === 'sit' && <p className="prompt" aria-live="polite">{status === 'ready' ? (guided ? 'Press play, turn your phone face down and close your eyes.' : settings.voice ? 'Press play, lock your phone and close your eyes. The voice will guide you.' : 'Press play, lock your phone and close your eyes. Bells will guide you.') : prompt}</p>}
          {mode === 'table' && status === 'playing' && (
            <div className="table-info" style={{ marginTop: 22, display: 'grid', gap: 6 }}>
              <p className="display" style={{ fontSize: 20 }}>Round {seg.round ?? holds} of {holds}</p>
              <p style={{ opacity: 0.85 }}>{seg.kind === 'hold' ? 'Stay loose. Stop whenever you need to.' : nextHold ? `Next hold ${fmt(nextHold.end - nextHold.start)}` : 'Recovery breaths. You are done.'}</p>
            </div>
          )}
          {mode === 'breathe' && status === 'ready' && <p className="hint" style={{ marginTop: 24, opacity: 0.9, maxWidth: '30ch' }}>Follow the circle, or press play and lock your phone: the sound rises as you breathe in and falls as you breathe out.</p>}
        </div>
      </div>

      <div className="controls">
        {mode === 'table' && status === 'playing' && seg.kind === 'hold' && (
          <button className="btn light" onClick={() => setEarly((s) => new Set(s).add(seg.round ?? 0))} disabled={early.has(seg.round ?? 0)}>
            {early.has(seg.round ?? 0) ? 'Noted. Breathe and rest.' : 'I needed to breathe early'}
          </button>
        )}
        <button className="play" onClick={() => (status === 'playing' ? pause() : void play())} disabled={status === 'loading'} aria-label={status === 'playing' ? 'Pause' : 'Play'}>
          {status === 'playing' ? <Icon.pause /> : <Icon.play />}
        </button>
        <div className="bar" aria-hidden="true"><i style={{ width: `${(100 * sec) / tl.total}%` }} /></div>
        <span className="count" style={{ fontSize: 15 }}>{fmt(sec)} / {fmt(tl.total)}</span>
      </div>

      {eyes && (
        <div className="eyes" onClick={() => setEyes(false)} role="button" tabIndex={0} aria-label="Tap to show the screen again">
          Eyes closed. Sound will guide you. Tap to show the screen.
        </div>
      )}
    </div>
    </Layer>
  );
}
