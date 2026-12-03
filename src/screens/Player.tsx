import { useEffect, useRef, useState } from 'react';
import Peer, { type DataConnection } from 'peerjs';
import { motion, AnimatePresence } from 'motion/react';
import { HOST_PREFIX } from '../lib/game';
import type { PlayerView, ToHost, ToPlayer } from '../lib/types';
import { ANSWER_COLORS, AnswerMark, Wordmark } from '../ui';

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

type Status = 'form' | 'connecting' | 'in' | 'lost';

export default function Player({ initialPin, onExit }: { initialPin: string; onExit: () => void }) {
  const [pin, setPin] = useState(initialPin);
  const [name, setName] = useState(savedName);
  const [status, setStatus] = useState<Status>('form');
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<PlayerView | null>(null);
  const peer = useRef<Peer | null>(null);
  const conn = useRef<DataConnection | null>(null);
  const pid = useRef(playerId());
  const wanted = useRef(false);
  const retry = useRef(0);

  const connect = (thePin: string, theName: string) => {
    setError(null);
    setStatus('connecting');
    wanted.current = true;
    peer.current?.destroy();
    const pr = new Peer({ debug: 0 });
    peer.current = pr;
    pr.on('open', () => {
      const c = pr.connect(HOST_PREFIX + thePin, { reliable: true });
      conn.current = c;
      c.on('open', () => {
        retry.current = 0;
        c.send({ t: 'join', pid: pid.current, name: theName } satisfies ToHost);
      });
      c.on('data', (d) => {
        const msg = d as ToPlayer;
        if (msg.t === 'error') { setError(msg.message); setStatus('form'); wanted.current = false; pr.destroy(); return; }
        if (msg.t === 'view') { setView(msg.view); setStatus('in'); }
      });
      c.on('close', () => lost(thePin, theName));
    });
    pr.on('error', (e) => {
      if (e.type === 'peer-unavailable') {
        if (view) return lost(thePin, theName);
        setError(`ไม่พบห้อง PIN ${thePin} ตรวจตัวเลขบนจอใหญ่อีกครั้ง`);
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

  useEffect(() => () => { wanted.current = false; peer.current?.destroy(); }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = pin.replace(/\D/g, '');
    const n = name.trim();
    if (p.length !== 6) return setError('PIN มี 6 หลัก');
    if (!n) return setError('ใส่ชื่อที่จะโชว์บนจอ');
    try { localStorage.setItem('encore-name', n); } catch { /* private mode */ }
    history.replaceState(null, '', `?pin=${p}`);
    connect(p, n);
  };

  const answer = (choice: number) => {
    if (view?.phase !== 'question' || view.picked !== null) return;
    navigator.vibrate?.(20);
    setView({ ...view, picked: choice });
    conn.current?.send({ t: 'answer', key: view.key, choice } satisfies ToHost);
  };

  if (status === 'form' || status === 'connecting' || !view) {
    return (
      <div className="join">
        <button className="ghost join-back" onClick={onExit}>กลับ</button>
        <Wordmark />
        <form className="join-form" onSubmit={submit}>
          <label>
            <span>PIN ห้อง</span>
            <input inputMode="numeric" autoComplete="off" maxLength={7} placeholder="000 000" value={pin}
              onChange={(e) => setPin(e.target.value.replace(/[^\d ]/g, ''))} className="pin-input" />
          </label>
          <label>
            <span>ชื่อเล่น</span>
            <input maxLength={16} autoComplete="nickname" placeholder="ชื่อที่จะโชว์บนจอ" value={name}
              onChange={(e) => setName(e.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="cta" disabled={status === 'connecting'}>
            {status === 'connecting' ? 'กำลังเข้าห้อง…' : 'เข้าห้อง'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={`phone phase-${view.phase}`}>
      <header className="phone-bar">
        <span className="pb-name">{view.name}</span>
        {'q' in view && <span className="pb-q">เพลง {view.q}/{view.total}</span>}
        {'score' in view && <span className="pb-score">{view.score.toLocaleString()}</span>}
      </header>
      {status === 'lost' && <div className="reconnect">หลุดจากห้อง กำลังต่อใหม่…</div>}

      <AnimatePresence mode="wait">
        <motion.main key={view.phase + ('q' in view ? view.q : '')} className="phone-main"
          initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}>
          <PhoneScreen view={view} onAnswer={answer} />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

function PhoneScreen({ view, onAnswer }: { view: PlayerView; onAnswer: (i: number) => void }) {
  switch (view.phase) {
    case 'lobby':
      return (
        <div className="ph-center">
          <div className="ph-pulse" aria-hidden />
          <h2>เข้าห้องแล้ว!</h2>
          <p>เห็นชื่อตัวเองบนจอใหญ่ไหม รอเจ้าภาพกดเริ่มได้เลย</p>
          <p className="ph-small">ตอนนี้มี {view.players} คนในห้อง</p>
        </div>
      );
    case 'get-ready':
      return (
        <div className="ph-center">
          <p className="ph-small">เพลงที่ {view.q}</p>
          <h2 className="ph-big">{view.mode === 'band' ? 'วงไหนเล่น?' : 'เพลงนี้ชื่ออะไร?'}</h2>
          <p>ฟังเสียงจากจอใหญ่</p>
        </div>
      );
    case 'question':
      return view.picked === null ? (
        <div className="ph-answers">
          <div className="ph-timer" style={{ animationDuration: `${view.duration}s` }} />
          {view.options.map((o, i) => (
            <button key={i} className="ph-tile" style={{ '--c': ANSWER_COLORS[i] } as React.CSSProperties}
              onClick={() => onAnswer(i)}>
              <AnswerMark i={i} size={34} />
              <span>{o}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="ph-center">
          <div className="ph-locked" style={{ '--c': ANSWER_COLORS[view.picked] } as React.CSSProperties}>
            <AnswerMark i={view.picked} size={56} />
          </div>
          <h2>ล็อกคำตอบแล้ว</h2>
          <p>“{view.options[view.picked]}”</p>
          <p className="ph-small">รอคนอื่นตอบ…</p>
        </div>
      );
    case 'reveal':
      return (
        <div className={`ph-center ph-result ${view.result}`}>
          <h2 className="ph-big">
            {view.result === 'correct' ? 'ถูกต้อง!' : view.result === 'wrong' ? 'ผิดจ้า' : 'หมดเวลา'}
          </h2>
          {view.result === 'correct' ? (
            <p className="ph-gain">+{view.gained.toLocaleString()}</p>
          ) : (
            <p>คำตอบคือ “{view.answer}”{view.answer !== view.band && ` ของ ${view.band}`}</p>
          )}
          {view.streak >= 2 && <p className="ph-streak">ตอบถูกติดกัน {view.streak} ข้อ</p>}
          <p className="ph-small">อันดับ {view.rank} จาก {view.players}</p>
        </div>
      );
    case 'leaderboard':
      return (
        <div className="ph-center">
          <p className="ph-small">อันดับของคุณ</p>
          <p className="ph-rank">{view.rank}</p>
          <p>
            {view.rank === 1
              ? 'นำอยู่! รักษาไว้'
              : view.ahead
                ? `ตามหลัง ${view.ahead} อยู่ ${view.gap.toLocaleString()} คะแนน`
                : 'คะแนนเท่ากับคนข้างหน้า'}
          </p>
        </div>
      );
    case 'final':
      return (
        <div className="ph-center">
          <p className="ph-small">อันดับสุดท้าย</p>
          <p className="ph-rank">{view.rank}</p>
          <h2>{view.rank === 1 ? 'แชมป์คืนนี้!' : view.rank <= 3 ? 'ขึ้นโพเดียม!' : 'เกือบแล้ว!'}</h2>
          <p>{view.score.toLocaleString()} คะแนน</p>
          <ol className="ph-podium">
            {view.podium.map((s) => <li key={s.name}><span>{s.rank}</span>{s.name}<b>{s.score.toLocaleString()}</b></li>)}
          </ol>
        </div>
      );
  }
}
