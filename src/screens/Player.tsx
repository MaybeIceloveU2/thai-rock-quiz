import { useEffect, useRef, useState } from 'react';
import Peer, { type DataConnection } from 'peerjs';
import { motion, AnimatePresence } from 'motion/react';
import { HOST_PREFIX } from '../lib/game';
import { useLang, type Dict } from '../lib/i18n';
import type { PlayerView, ToHost, ToPlayer } from '../lib/types';
import { ANSWER_COLORS, AnswerMark, LangToggle, Wordmark } from '../ui';

type Css = React.CSSProperties & Record<`--${string}`, string>;

function playerId() {
  try {
    let id = localStorage.getItem('encore-pid');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('encore-pid', id); }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function savedName() {
  try { return localStorage.getItem('encore-name') ?? ''; } catch { return ''; }
}

/** A 0.1 s silent WAV, played during the Join tap so phones allow sound later. */
function silentWav(): string {
  const n = 800, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

const phoneAudio = typeof Audio !== 'undefined' ? new Audio() : (null as unknown as HTMLAudioElement);
if (phoneAudio) phoneAudio.preload = 'auto';

function unlockPhoneAudio() {
  try {
    phoneAudio.src = silentWav();
    void phoneAudio.play().then(() => phoneAudio.pause()).catch(() => undefined);
  } catch { /* old browser */ }
}

type Status = 'form' | 'connecting' | 'in' | 'lost';

export default function Player({ initialPin, onExit }: { initialPin: string; onExit: () => void }) {
  const [, t] = useLang();
  const [pin, setPin] = useState(initialPin);
  const [name, setName] = useState(savedName);
  const [status, setStatus] = useState<Status>('form');
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<PlayerView | null>(null);
  const [muted, setMuted] = useState(false);
  const [needTap, setNeedTap] = useState(false);
  const [hasSound, setHasSound] = useState(false);
  const [paused, setPaused] = useState(false);
  const peer = useRef<Peer | null>(null);
  const conn = useRef<DataConnection | null>(null);
  const pid = useRef(playerId());
  const wanted = useRef(false);
  const retry = useRef(0);
  const playedQ = useRef(0);
  const tRef = useRef(t);
  tRef.current = t;

  const connect = (thePin: string, theName: string) => {
    setError(null);
    setStatus((s) => (s === 'lost' ? s : 'connecting'));
    wanted.current = true;
    peer.current?.destroy();
    const pr = new Peer({ debug: 0 });
    peer.current = pr;
    let joined = false;
    pr.on('open', () => {
      const c = pr.connect(HOST_PREFIX + thePin, { reliable: true });
      conn.current = c;
      c.on('open', () => {
        retry.current = 0;
        c.send({ t: 'join', pid: pid.current, name: theName } satisfies ToHost);
      });
      c.on('data', (d) => {
        const msg = d as ToPlayer;
        if (msg.t === 'error') {
          setError(msg.code === 'name-taken' ? tRef.current.nameTaken(msg.name ?? theName) : tRef.current.needName);
          setStatus('form'); wanted.current = false; pr.destroy(); return;
        }
        if (msg.t === 'view') { joined = true; setView(msg.view); setPaused(!!msg.paused); setStatus('in'); }
      });
      c.on('close', () => lost(thePin, theName));
    });
    pr.on('error', (e) => {
      if (e.type === 'peer-unavailable' && !joined && retry.current === 0) {
        setError(tRef.current.noRoom(thePin));
        setStatus('form');
        wanted.current = false;
        pr.destroy();
        return;
      }
      lost(thePin, theName);
    });
  };

  const lost = (thePin: string, theName: string) => {
    if (!wanted.current) return;
    setStatus('lost');
    retry.current += 1;
    if (retry.current > 20) return;
    window.setTimeout(() => wanted.current && connect(thePin, theName), Math.min(1000 * retry.current, 4000));
  };

  useEffect(() => () => { wanted.current = false; peer.current?.destroy(); phoneAudio?.pause(); }, []);

  // ----- music on the phone, kept in step with the host -----
  const q = view && 'q' in view ? view.q : 0;
  useEffect(() => {
    if (!view) return;
    const a = phoneAudio;
    if ((view.phase === 'get-ready' || view.phase === 'question') && view.audio) {
      setHasSound(true);
      if (a.src !== view.audio) { a.src = view.audio; a.load(); }
      if (view.phase === 'question' && playedQ.current !== view.q) {
        playedQ.current = view.q;
        a.currentTime = 0;
        a.play().then(() => setNeedTap(false)).catch(() => setNeedTap(true));
      }
    } else if (view.phase === 'leaderboard' || view.phase === 'final' || view.phase === 'lobby') {
      a.pause();
      setNeedTap(false);
      if (view.phase === 'lobby') playedQ.current = 0;
    }
  }, [view?.phase, q]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (phoneAudio) phoneAudio.muted = muted; }, [muted]);

  // host pause freezes the phone's music too
  const wasPlaying = useRef(false);
  useEffect(() => {
    if (!phoneAudio) return;
    if (paused) {
      wasPlaying.current = !phoneAudio.paused;
      phoneAudio.pause();
    } else if (wasPlaying.current) {
      wasPlaying.current = false;
      phoneAudio.play().catch(() => setNeedTap(true));
    }
  }, [paused]);

  const tapForSound = () => {
    phoneAudio.play().then(() => setNeedTap(false)).catch(() => undefined);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = pin.replace(/\D/g, '');
    const n = name.trim();
    if (p.length !== 6) return setError(t.pinSix);
    if (!n) return setError(t.needName);
    unlockPhoneAudio();
    try { localStorage.setItem('encore-name', n); } catch { /* private mode */ }
    history.replaceState(null, '', `?pin=${p}`);
    retry.current = 0;
    connect(p, n);
  };

  const answer = (choice: number) => {
    if (paused || view?.phase !== 'question' || view.picked !== null) return;
    navigator.vibrate?.(20);
    setView({ ...view, picked: choice });
    conn.current?.send({ t: 'answer', key: view.key, choice } satisfies ToHost);
  };

  if (status === 'form' || status === 'connecting' || !view) {
    return (
      <div className="join">
        <div className="join-top">
          <button className="ghost" onClick={onExit}>{t.back}</button>
          <LangToggle />
        </div>
        <Wordmark />
        <form className="join-form" onSubmit={submit}>
          <label>
            <span>{t.pinLabel}</span>
            <input inputMode="numeric" autoComplete="off" maxLength={7} placeholder="000 000" value={pin}
              onChange={(e) => setPin(e.target.value.replace(/[^\d ]/g, ''))} className="pin-input" />
          </label>
          <label>
            <span>{t.nameLabel}</span>
            <input maxLength={16} autoComplete="nickname" placeholder={t.namePh} value={name}
              onChange={(e) => setName(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="cta" disabled={status === 'connecting'}>
            {status === 'connecting' ? t.joining : t.join}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={`phone phase-${view.phase} ${paused ? 'is-paused' : ''}`}>
      <header className="phone-bar">
        <span className="pb-name">{view.name}</span>
        {'q' in view && <span className="pb-q">{t.songShort(view.q, view.total)}</span>}
        {hasSound && (
          <button className="pb-sound" onClick={() => setMuted((m) => !m)} aria-pressed={muted}
            aria-label={muted ? t.unmute : t.mute} title={muted ? t.unmute : t.mute}>
            <SpeakerIcon muted={muted} />
          </button>
        )}
        {'score' in view && <span className="pb-score">{view.score.toLocaleString()}</span>}
      </header>
      {status === 'lost' && <div className="reconnect">{t.reconnecting}</div>}
      {paused && (
        <div className="pause-veil" role="status">
          <p className="pv-title">{t.paused}</p>
          <p className="pv-sub">{t.pausedSub}</p>
        </div>
      )}
      {needTap && !muted && (
        <button className="tap-sound" onClick={tapForSound}>
          <SpeakerIcon muted={false} /> {t.tapSound}
        </button>
      )}

      <AnimatePresence mode="wait">
        <motion.main key={view.phase + ('q' in view ? view.q : '')} className="phone-main"
          initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}>
          <PhoneScreen t={t} view={view} onAnswer={answer} />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
      {muted ? (
        <path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

function PhoneScreen({ t, view, onAnswer }: { t: Dict; view: PlayerView; onAnswer: (i: number) => void }) {
  switch (view.phase) {
    case 'lobby':
      return (
        <div className="ph-center">
          <div className="ph-pulse" aria-hidden />
          <h2>{t.inRoom}</h2>
          <p>{t.inRoomSub}</p>
          <p className="ph-small">{t.inRoomCount(view.players)}</p>
        </div>
      );
    case 'get-ready':
      return (
        <div className="ph-center">
          <p className="ph-small">{t.songShort(view.q, view.total)}</p>
          <h2 className="ph-big">{view.mode === 'band' ? t.promptArtist : t.promptTitle}</h2>
          <p>{view.audio ? t.listenHere : t.listenHost}</p>
        </div>
      );
    case 'question':
      return view.picked === null ? (
        <div className="ph-answers">
          <div className="ph-timer" style={{ animationDuration: `${view.duration}s` }} />
          {view.options.map((o, i) => (
            <button key={i} className="ph-tile" style={{ '--c': ANSWER_COLORS[i] } as Css} onClick={() => onAnswer(i)}>
              <AnswerMark i={i} size={34} />
              <span>{o}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="ph-center">
          <div className="ph-locked" style={{ '--c': ANSWER_COLORS[view.picked] } as Css}>
            <AnswerMark i={view.picked} size={56} />
          </div>
          <h2>{t.locked}</h2>
          <p>“{view.options[view.picked]}”</p>
          <p className="ph-small">{t.waitOthers}</p>
        </div>
      );
    case 'reveal':
      return (
        <div className={`ph-center ph-result ${view.result}`}>
          <h2 className="ph-big">
            {view.result === 'correct' ? t.correct : view.result === 'wrong' ? t.wrong : t.timeUp}
          </h2>
          {view.result === 'correct' ? (
            <p className="ph-gain">+{view.gained.toLocaleString()}</p>
          ) : (
            <p>{t.answerWas(view.answer, view.mode === 'title' ? view.band : null)}</p>
          )}
          {view.streak >= 2 && <p className="ph-streak">{t.streak(view.streak)}</p>}
          <p className="ph-small">{t.rankOf(view.rank, view.players)}</p>
        </div>
      );
    case 'leaderboard':
      return (
        <div className="ph-center">
          <p className="ph-small">{t.yourRank}</p>
          <p className="ph-rank">{view.rank}</p>
          <p>{view.rank === 1 ? t.leading : view.ahead ? t.behind(view.ahead, view.gap) : t.tied}</p>
        </div>
      );
    case 'final':
      return (
        <div className="ph-center">
          <p className="ph-small">{t.finalRank}</p>
          <p className="ph-rank">{view.rank}</p>
          <h2>{view.rank === 1 ? t.champ : view.rank <= 3 ? t.podiumMsg : t.almost}</h2>
          <p>{t.points(view.score)}</p>
          <ol className="ph-podium">
            {view.podium.map((s) => <li key={s.name}><span>{s.rank}</span>{s.name}<b>{s.score.toLocaleString()}</b></li>)}
          </ol>
        </div>
      );
  }
}
