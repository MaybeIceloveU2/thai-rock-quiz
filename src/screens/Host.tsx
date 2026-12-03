import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { type DataConnection } from 'peerjs';
import QRCode from 'qrcode';
import { motion, AnimatePresence } from 'motion/react';
import { BANDS, DEFAULT_BANDS } from '../data/songs';
import { loadTracks } from '../lib/itunes';
import { buildQuestions, HOST_PREFIX, makePin, scoreFor, shuffle } from '../lib/game';
import { audio } from '../lib/audio';
import type { PlayerView, Question, Settings, Standing, ToHost, ToPlayer, Track } from '../lib/types';
import { ANSWER_COLORS, AnswerMark, TimerRing, Turntable, Wordmark } from '../ui';

type Phase = 'lobby' | 'get-ready' | 'question' | 'reveal' | 'leaderboard' | 'final';

type Player = {
  pid: string;
  name: string;
  score: number;
  streak: number;
  conn: DataConnection | null;
  answers: Map<number, { choice: number; ms: number; points: number }>;
  last: { result: 'correct' | 'wrong' | 'none'; gained: number };
  prevRank: number;
};

type Game = {
  pin: string;
  phase: Phase;
  qi: number;
  questions: Question[];
  tracks: Track[];
  settings: Settings;
  players: Map<string, Player>;
  qStart: number;
};

const GET_READY_MS = 3200;

function ranked(players: Iterable<Player>) {
  const list = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  let rank = 0, prev = -1;
  return list.map((p, i) => {
    if (p.score !== prev) { rank = i + 1; prev = p.score; }
    return { p, rank };
  });
}

export default function Host({ onExit }: { onExit: () => void }) {
  const [stage, setStage] = useState<'setup' | 'loading' | 'game'>('setup');
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const [now, setNow] = useState(performance.now());
  const [qr, setQr] = useState('');
  const game = useRef<Game | null>(null);
  const peer = useRef<Peer | null>(null);
  const timers = useRef<number[]>([]);

  const rerender = () => setTick((t) => t + 1);
  const joinUrl = (pin: string) => `${location.origin}${location.pathname}?pin=${pin}`;

  // ---------- views sent to phones ----------
  const viewFor = useCallback((p: Player): PlayerView => {
    const g = game.current!;
    const q = g.questions[g.qi];
    const standings = ranked(g.players.values());
    const me = standings.find((s) => s.p === p)!;
    const n = g.players.size;
    const base = { name: p.name };
    switch (g.phase) {
      case 'lobby':
        return { phase: 'lobby', ...base, players: n };
      case 'get-ready':
        return { phase: 'get-ready', ...base, q: g.qi + 1, total: g.questions.length, mode: q.mode };
      case 'question':
        return {
          phase: 'question', ...base, q: g.qi + 1, total: g.questions.length, mode: q.mode,
          options: q.options, duration: g.settings.seconds, key: `${g.pin}-${g.qi}`,
          picked: p.answers.get(g.qi)?.choice ?? null,
        };
      case 'reveal':
        return {
          phase: 'reveal', ...base, q: g.qi + 1, total: g.questions.length, result: p.last.result,
          gained: p.last.gained, score: p.score, rank: me.rank, players: n, streak: p.streak,
          answer: q.options[q.correct], band: q.track.band,
        };
      case 'leaderboard': {
        const idx = standings.indexOf(me);
        const ahead = idx > 0 ? standings[idx - 1].p : null;
        return {
          phase: 'leaderboard', ...base, score: p.score, rank: me.rank, players: n,
          ahead: ahead && ahead.score > p.score ? ahead.name : null, gap: ahead ? ahead.score - p.score : 0,
        };
      }
      case 'final':
        return {
          phase: 'final', ...base, score: p.score, rank: me.rank, players: n,
          podium: standings.slice(0, 3).map((s) => ({ name: s.p.name, score: s.p.score, rank: s.rank })),
        };
    }
  }, []);

  const send = (p: Player, msg: ToPlayer) => {
    if (p.conn?.open) p.conn.send(msg);
  };
  const broadcast = useCallback(() => {
    const g = game.current;
    if (!g) return;
    for (const p of g.players.values()) send(p, { t: 'view', view: viewFor(p) });
    rerender();
  }, [viewFor]);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  // ---------- game flow ----------
  const reveal = useCallback(() => {
    const g = game.current!;
    if (g.phase !== 'question') return;
    const q = g.questions[g.qi];
    for (const p of g.players.values()) {
      const a = p.answers.get(g.qi);
      if (!a) { p.streak = 0; p.last = { result: 'none', gained: 0 }; continue; }
      if (a.choice === q.correct) {
        p.streak += 1;
        p.score += a.points;
        p.last = { result: 'correct', gained: a.points };
      } else {
        p.streak = 0;
        p.last = { result: 'wrong', gained: 0 };
      }
    }
    g.phase = 'reveal';
    broadcast();
  }, [broadcast]);

  const startQuestion = useCallback((qi: number) => {
    const g = game.current!;
    clearTimers();
    const standings = ranked(g.players.values());
    standings.forEach((s) => { s.p.prevRank = s.rank; });
    g.qi = qi;
    g.phase = 'get-ready';
    audio.fadeOut(500);
    later(() => audio.load(g.questions[qi].track.preview), 550);
    broadcast();
    later(() => {
      g.phase = 'question';
      g.qStart = performance.now();
      void audio.play(g.questions[qi].track.preview);
      broadcast();
    }, GET_READY_MS);
  }, [broadcast]);

  const advance = useCallback(() => {
    const g = game.current;
    if (!g) return;
    if (g.phase === 'lobby' && g.players.size > 0) startQuestion(0);
    else if (g.phase === 'question') reveal();
    else if (g.phase === 'reveal') {
      g.phase = g.qi + 1 >= g.questions.length ? 'final' : 'leaderboard';
      if (g.phase === 'final') audio.fadeOut(2500); else audio.fadeOut(1200);
      broadcast();
    } else if (g.phase === 'leaderboard') startQuestion(g.qi + 1);
  }, [broadcast, reveal, startQuestion]);

  const playAgain = () => {
    const g = game.current!;
    clearTimers();
    audio.stop();
    for (const p of g.players.values()) {
      p.score = 0; p.streak = 0; p.answers.clear(); p.prevRank = 0;
      p.last = { result: 'none', gained: 0 };
    }
    g.questions = buildQuestions(g.tracks, g.settings);
    g.phase = 'lobby';
    g.qi = 0;
    broadcast();
  };

  // ---------- networking ----------
  const handle = useCallback((conn: DataConnection, msg: ToHost) => {
    const g = game.current;
    if (!g || !msg || typeof msg !== 'object') return;
    if (msg.t === 'join') {
      const name = String(msg.name || '').trim().slice(0, 16);
      if (!name) return void conn.send({ t: 'error', message: 'ใส่ชื่อก่อนนะ' } satisfies ToPlayer);
      const clash = [...g.players.values()].find((p) => p.name.toLowerCase() === name.toLowerCase() && p.pid !== msg.pid);
      if (clash) return void conn.send({ t: 'error', message: `ชื่อ "${name}" มีคนใช้แล้ว ลองชื่ออื่น` } satisfies ToPlayer);
      let p = g.players.get(msg.pid);
      if (p) { p.conn = conn; p.name = name; }
      else {
        p = {
          pid: msg.pid, name, score: 0, streak: 0, conn, answers: new Map(),
          last: { result: 'none', gained: 0 }, prevRank: 0,
        };
        g.players.set(msg.pid, p);
      }
      (conn as DataConnection & { pid?: string }).pid = msg.pid;
      broadcast();
      return;
    }
    if (msg.t === 'answer') {
      const pid = (conn as DataConnection & { pid?: string }).pid;
      const p = pid ? g.players.get(pid) : undefined;
      if (!p || g.phase !== 'question' || msg.key !== `${g.pin}-${g.qi}` || p.answers.has(g.qi)) return;
      const q = g.questions[g.qi];
      const choice = Number(msg.choice);
      if (!(choice >= 0 && choice < q.options.length)) return;
      const ms = performance.now() - g.qStart;
      const points = choice === q.correct ? scoreFor(ms, g.settings.seconds * 1000, p.streak + 1) : 0;
      p.answers.set(g.qi, { choice, ms, points });
      send(p, { t: 'view', view: viewFor(p) });
      const online = [...g.players.values()].filter((x) => x.conn?.open);
      if (online.every((x) => x.answers.has(g.qi))) later(reveal, 600);
      rerender();
    }
  }, [broadcast, reveal, viewFor]);

  const openRoom = useCallback((attempt = 0) => {
    const pin = makePin();
    const pr = new Peer(HOST_PREFIX + pin, { debug: 0 });
    peer.current = pr;
    pr.on('open', () => {
      game.current!.pin = pin;
      QRCode.toDataURL(joinUrl(pin), { margin: 1, width: 360, color: { dark: '#170c2e', light: '#fff6e5' } }).then(setQr);
      setStage('game');
      rerender();
    });
    pr.on('connection', (conn) => {
      conn.on('data', (d) => handle(conn, d as ToHost));
      conn.on('close', () => rerender());
    });
    pr.on('disconnected', () => { if (!pr.destroyed) pr.reconnect(); });
    pr.on('error', (e) => {
      if (e.type === 'unavailable-id' && attempt < 5) { pr.destroy(); openRoom(attempt + 1); return; }
      if (!game.current?.pin) {
        setError('เชื่อมต่อเซิร์ฟเวอร์ห้องไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่');
        setStage('setup');
      }
    });
  }, [handle]);

  const create = async (settings: Settings) => {
    audio.unlock();
    setError(null);
    setStage('loading');
    try {
      const tracks = await loadTracks(settings.bands);
      if (tracks.length < 4) throw new Error('not enough songs');
      game.current = {
        pin: '', phase: 'lobby', qi: 0, tracks, settings,
        questions: buildQuestions(tracks, settings), players: new Map(), qStart: 0,
      };
      openRoom();
    } catch {
      setError('โหลดเพลงจาก Apple Music ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่');
      setStage('setup');
    }
  };

  // timer tick while a question is live
  useEffect(() => {
    const id = window.setInterval(() => {
      const g = game.current;
      if (g?.phase !== 'question') return;
      const t = performance.now();
      setNow(t);
      if (t - g.qStart >= g.settings.seconds * 1000) reveal();
    }, 100);
    return () => clearInterval(id);
  }, [reveal]);

  // keyboard: space / enter advances
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && stage === 'game' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance, stage]);

  useEffect(() => () => { clearTimers(); audio.stop(); peer.current?.destroy(); }, []);

  useEffect(() => {
    if (stage !== 'game') return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [stage]);

  if (stage !== 'game' || !game.current) {
    return <Setup loading={stage === 'loading'} error={error} onCreate={create} onExit={onExit} />;
  }

  const g = game.current;
  const q = g.questions[g.qi];
  const players = [...g.players.values()];
  const online = players.filter((p) => p.conn?.open);
  const answered = players.filter((p) => p.answers.has(g.qi)).length;
  const remaining = g.phase === 'question' ? Math.max(0, g.settings.seconds - (now - g.qStart) / 1000) : g.settings.seconds;

  return (
    <div className={`host phase-${g.phase}`}>
      <header className="host-bar">
        <Wordmark small />
        {g.phase !== 'lobby' && g.phase !== 'final' && (
          <div className="progress" aria-label={`เพลงที่ ${g.qi + 1} จาก ${g.questions.length}`}>
            {g.questions.map((_, i) => (
              <span key={i} className={i < g.qi ? 'done' : i === g.qi ? 'now' : ''} />
            ))}
          </div>
        )}
        <div className="bar-pin">
          PIN <b>{g.pin}</b>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          key={g.phase + (g.phase === 'lobby' || g.phase === 'final' ? '' : g.qi)}
          className="host-main"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {g.phase === 'lobby' && (
            <Lobby pin={g.pin} qr={qr} url={joinUrl(g.pin)} players={players} settings={g.settings}
              tracks={g.tracks.length} onStart={advance} />
          )}

          {g.phase === 'get-ready' && (
            <div className="get-ready">
              <p className="gr-count">เพลงที่ {g.qi + 1} จาก {g.questions.length}</p>
              <h2 className="gr-title">{q.mode === 'band' ? 'วงไหนเล่น?' : 'เพลงนี้ชื่ออะไร?'}</h2>
              <div className="gr-bar"><span /></div>
            </div>
          )}

          {(g.phase === 'question' || g.phase === 'reveal') && (
            <QuestionStage
              q={q}
              revealed={g.phase === 'reveal'}
              remaining={remaining}
              total={g.settings.seconds}
              answered={answered}
              online={online.length}
              counts={q.options.map((_, i) => players.filter((p) => p.answers.get(g.qi)?.choice === i).length)}
              onNext={advance}
            />
          )}

          {g.phase === 'leaderboard' && (
            <Leaderboard players={players} onNext={advance} last={g.qi + 1 >= g.questions.length} />
          )}

          {g.phase === 'final' && <Final players={players} onAgain={playAgain} onExit={onExit} />}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

// ======================================================================

function Setup({ loading, error, onCreate, onExit }: {
  loading: boolean; error: string | null; onCreate: (s: Settings) => void; onExit: () => void;
}) {
  const [bands, setBands] = useState<string[]>(DEFAULT_BANDS);
  const [rounds, setRounds] = useState(10);
  const [seconds, setSeconds] = useState(20);
  const [mix, setMix] = useState(true);
  const toggle = (id: string) => setBands((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));
  const songCount = BANDS.filter((b) => bands.includes(b.id)).reduce((n, b) => n + b.songs.length, 0);

  return (
    <div className="setup">
      <header className="setup-head">
        <button className="ghost" onClick={onExit}>กลับ</button>
        <Wordmark small />
        <span />
      </header>
      <div className="setup-body">
        <h1 className="setup-title">จัดเซ็ตลิสต์</h1>
        <p className="setup-lede">เลือกวงที่จะเอามาทาย เปิดหน้านี้บนจอใหญ่หรือทีวี แล้วให้เพื่อน ๆ เข้าร่วมจากมือถือ</p>

        <section className="field">
          <h2>วง <small>{bands.length} วง · {songCount} เพลง</small></h2>
          <div className="band-grid">
            {BANDS.map((b) => {
              const on = bands.includes(b.id);
              return (
                <button key={b.id} className={`band ${on ? 'on' : ''}`} style={{ '--tint': b.tint } as React.CSSProperties}
                  aria-pressed={on} onClick={() => toggle(b.id)}>
                  <span className="band-name">{b.name}</span>
                  <span className="band-meta">{b.songs.length} เพลง</span>
                  <span className="band-check" aria-hidden>{on ? '✓' : '+'}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="field-row">
          <section className="field">
            <h2>จำนวนเพลง</h2>
            <Segmented value={rounds} options={[5, 10, 15, 20]} onChange={setRounds} />
          </section>
          <section className="field">
            <h2>เวลาต่อข้อ</h2>
            <Segmented value={seconds} options={[10, 15, 20, 30]} onChange={setSeconds} suffix=" วิ" />
          </section>
          <section className="field">
            <h2>คำถาม</h2>
            <div className="segmented">
              <button className={!mix ? 'on' : ''} onClick={() => setMix(false)}>ชื่อเพลงล้วน</button>
              <button className={mix ? 'on' : ''} onClick={() => setMix(true)} disabled={bands.length < 3}
                title={bands.length < 3 ? 'เลือกอย่างน้อย 3 วง' : undefined}>ผสมทายวง</button>
            </div>
          </section>
        </div>

        {error && <p className="error" role="alert">{error}</p>}

        <button className="cta" disabled={bands.length === 0 || loading}
          onClick={() => onCreate({ bands, rounds, seconds, mix: mix && bands.length >= 3 })}>
          {loading ? 'กำลังโหลดเพลง…' : 'เปิดห้อง'}
        </button>
      </div>
    </div>
  );
}

function Segmented({ value, options, onChange, suffix = '' }: {
  value: number; options: number[]; onChange: (v: number) => void; suffix?: string;
}) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={o} className={o === value ? 'on' : ''} onClick={() => onChange(o)}>{o}{suffix}</button>
      ))}
    </div>
  );
}

function Lobby({ pin, qr, url, players, settings, tracks, onStart }: {
  pin: string; qr: string; url: string; players: Player[]; settings: Settings; tracks: number; onStart: () => void;
}) {
  const host = url.replace(/^https?:\/\//, '').replace(/\?.*$/, '').replace(/\/$/, '');
  const names = BANDS.filter((b) => settings.bands.includes(b.id)).map((b) => b.name);
  return (
    <div className="lobby">
      <section className="ticket">
        <div className="ticket-main">
          <p className="ticket-how">เปิด <b>{host}</b> บนมือถือ แล้วใส่ PIN</p>
          <p className="ticket-pin" aria-label={`PIN ${pin.split('').join(' ')}`}>
            {pin.slice(0, 3)}<span> </span>{pin.slice(3)}
          </p>
          <p className="ticket-lineup">{names.join(' / ')}</p>
          <p className="ticket-sub">{settings.rounds} เพลง · ข้อละ {settings.seconds} วินาที · คลัง {tracks} เพลง</p>
        </div>
        <div className="ticket-stub">
          {qr && <img src={qr} alt="QR สำหรับเข้าร่วม" />}
          <span>หรือสแกนเลย</span>
        </div>
      </section>

      <section className="crowd">
        <div className="crowd-head">
          <h2>{players.length === 0 ? 'รอเพื่อน ๆ เข้าห้อง' : `${players.length} คนอยู่หน้าเวทีแล้ว`}</h2>
          <button className="cta" disabled={players.length === 0} onClick={onStart}>เริ่มเกม</button>
        </div>
        <ul className="crowd-list">
          <AnimatePresence>
            {players.map((p, i) => (
              <motion.li key={p.pid} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }} className={p.conn?.open ? '' : 'away'}
                style={{ '--c': ANSWER_COLORS[i % 4] } as unknown as Record<string, string>}>
                {p.name}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>
    </div>
  );
}

function QuestionStage({ q, revealed, remaining, total, answered, online, counts, onNext }: {
  q: Question; revealed: boolean; remaining: number; total: number; answered: number; online: number;
  counts: number[]; onNext: () => void;
}) {
  const max = Math.max(1, ...counts);
  return (
    <div className="stage">
      <div className="stage-top">
        <h2 className="prompt">{q.mode === 'band' ? 'วงไหนเล่น?' : 'เพลงนี้ชื่ออะไร?'}</h2>
        <div className="stage-meta">
          {!revealed ? (
            <>
              <div className="answered"><b>{answered}</b><span>/{online} ตอบแล้ว</span></div>
              <TimerRing remaining={remaining} total={total} />
            </>
          ) : (
            <button className="cta" onClick={onNext}>ดูอันดับ</button>
          )}
        </div>
      </div>

      <div className="stage-center">
        <Turntable art={q.track.art} revealed={revealed} spinning />
        <AnimatePresence>
          {revealed && (
            <motion.div className="now-playing" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}>
              <span className="np-title">{q.track.title}</span>
              <span className="np-band">{q.track.band}</span>
              <span className="np-album">{q.track.album}{q.track.year && ` (${q.track.year})`}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="tiles">
        {q.options.map((o, i) => (
          <div key={i} className={`tile ${revealed ? (i === q.correct ? 'right' : 'dim') : ''}`}
            style={{ '--c': ANSWER_COLORS[i] } as React.CSSProperties}>
            <AnswerMark i={i} />
            <span className="tile-text">{o}</span>
            {revealed && (
              <span className="tile-count">
                <i style={{ width: `${(counts[i] / max) * 100}%` }} />
                <b>{counts[i]}</b>
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Leaderboard({ players, onNext, last }: { players: Player[]; onNext: () => void; last: boolean }) {
  const list = ranked(players).slice(0, 6);
  return (
    <div className="board">
      <div className="board-head">
        <h2>อันดับตอนนี้</h2>
        <button className="cta" onClick={onNext}>{last ? 'ดูผลสุดท้าย' : 'เพลงต่อไป'}</button>
      </div>
      <ol className="board-list">
        {list.map(({ p, rank }, i) => {
          const moved = p.prevRank ? p.prevRank - rank : 0;
          return (
            <motion.li key={p.pid} layout initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 260, damping: 26 }}>
              <span className="b-rank">{rank}</span>
              <span className="b-name">{p.name}</span>
              {p.streak >= 2 && <span className="b-streak" title="ตอบถูกติดกัน">ติด {p.streak}</span>}
              {moved > 0 && <span className="b-move up">▲ {moved}</span>}
              <span className="b-gain">{p.last.gained > 0 ? `+${p.last.gained}` : ''}</span>
              <span className="b-score">{p.score.toLocaleString()}</span>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

function Final({ players, onAgain, onExit }: { players: Player[]; onAgain: () => void; onExit: () => void }) {
  const list = ranked(players);
  const podium: (Standing | null)[] = [1, 0, 2].map((i) =>
    list[i] ? { name: list[i].p.name, score: list[i].p.score, rank: list[i].rank } : null,
  );
  const confetti = useRef(shuffle(Array.from({ length: 36 }, (_, i) => i)));
  return (
    <div className="final">
      <div className="confetti" aria-hidden>
        {confetti.current.map((i) => (
          <i key={i} style={{ left: `${(i * 97) % 100}%`, animationDelay: `${(i % 12) * 0.18}s`, background: ANSWER_COLORS[i % 4] }} />
        ))}
      </div>
      <h2 className="final-title">จบโชว์!</h2>
      <div className="podium">
        {podium.map((s, i) =>
          s ? (
            <motion.div key={s.name} className={`pod pod-${s.rank}`} initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }} transition={{ delay: [0.9, 1.6, 0.3][i], type: 'spring', stiffness: 140, damping: 18 }}>
              <span className="pod-name">{s.name}</span>
              <span className="pod-score">{s.score.toLocaleString()}</span>
              <div className="pod-block"><span>{s.rank}</span></div>
            </motion.div>
          ) : <div key={i} className="pod empty" />,
        )}
      </div>
      {list.length > 3 && (
        <ol className="final-rest" start={4}>
          {list.slice(3, 10).map(({ p, rank }) => (
            <li key={p.pid}><span>{rank}</span>{p.name}<b>{p.score.toLocaleString()}</b></li>
          ))}
        </ol>
      )}
      <div className="final-actions">
        <button className="cta" onClick={onAgain}>เล่นอีกรอบ (อังกอร์!)</button>
        <button className="ghost" onClick={onExit}>ตั้งค่าใหม่</button>
      </div>
    </div>
  );
}
