import { useEffect, useRef } from 'react';
import { audio } from './lib/audio';
import { setLang, useLang } from './lib/i18n';

export const ANSWER_COLORS = ['var(--a0)', 'var(--a1)', 'var(--a2)', 'var(--a3)'];

/** Four music-themed marks so answers can be told apart without relying on colour. */
export function AnswerMark({ i, size = 28 }: { i: number; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 32 32', 'aria-hidden': true } as const;
  switch (i % 4) {
    case 0: // guitar pick
      return (
        <svg {...common}>
          <path d="M16 30C10 24 4 15 4 9.5 4 5 9.5 2 16 2s12 3 12 7.5C28 15 22 24 16 30Z" fill="currentColor" />
        </svg>
      );
    case 1: // bolt
      return (
        <svg {...common}>
          <path d="M18.5 2 6 18h8.5L12 30l14-17h-8.6L18.5 2Z" fill="currentColor" />
        </svg>
      );
    case 2: // record
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="14" fill="currentColor" />
          <circle cx="16" cy="16" r="4" fill="var(--tile-hole, #1a0f2e)" />
        </svg>
      );
    default: // star
      return (
        <svg {...common}>
          <path d="m16 2 3.9 9 9.6.9-7.3 6.4 2.2 9.5L16 22.8l-8.4 5 2.2-9.5L2.5 11.9l9.6-.9L16 2Z" fill="currentColor" />
        </svg>
      );
  }
}

/** Spinning record with an audio-reactive halo. Album art stays hidden until `revealed`. */
export function Turntable({ art, revealed, spinning }: { art?: string; revealed: boolean; spinning: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext('2d')!;
    let raf = 0;
    const smooth = new Float32Array(96);
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth * dpr;
      if (c.width !== w) { c.width = w; c.height = w; }
      g.clearRect(0, 0, w, w);
      const data = audio.levels();
      const cx = w / 2;
      const inner = w * 0.335;
      const bars = smooth.length;
      const t = performance.now() / 1000;
      for (let i = 0; i < bars; i++) {
        const src = data[Math.floor((i / bars) * data.length * 0.7)] / 255;
        const idle = spinning ? 0 : 0.04 + 0.03 * Math.sin(t * 1.4 + i * 0.4);
        smooth[i] += (Math.max(src, idle) - smooth[i]) * 0.35;
        const len = w * 0.012 + smooth[i] * w * 0.14;
        const a = (i / bars) * Math.PI * 2 - Math.PI / 2;
        const x1 = cx + Math.cos(a) * inner, y1 = cx + Math.sin(a) * inner;
        const x2 = cx + Math.cos(a) * (inner + len), y2 = cx + Math.sin(a) * (inner + len);
        g.strokeStyle = `hsla(${(i / bars) * 120 + 300}, 95%, ${62 + smooth[i] * 20}%, ${0.35 + smooth[i] * 0.65})`;
        g.lineWidth = w * 0.009;
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [spinning]);

  return (
    <div className="turntable">
      <canvas ref={canvas} className="halo" />
      <div className={`record ${spinning ? 'spin' : ''}`}>
        <div className="grooves" />
        <div className={`label ${revealed ? 'show' : ''}`}>
          {art && <img src={art} alt="" />}
          <span className="label-q">?</span>
        </div>
      </div>
    </div>
  );
}

export function Wordmark({ small }: { small?: boolean }) {
  return (
    <div className={`wordmark ${small ? 'small' : ''}`}>
      <span className="wm-th">ทายเพลง</span>
      <span className="wm-en">Encore</span>
    </div>
  );
}

export function TimerRing({ remaining, total }: { remaining: number; total: number }) {
  const r = 26, c = 2 * Math.PI * r;
  const k = Math.max(0, remaining / total);
  return (
    <div className={`timer ${remaining <= 5 ? 'urgent' : ''}`}>
      <svg viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} className="track" />
        <circle cx="32" cy="32" r={r} className="fill" strokeDasharray={c} strokeDashoffset={c * (1 - k)} />
      </svg>
      <span>{Math.ceil(remaining)}</span>
    </div>
  );
}

/** TH / EN switch. Each device keeps its own choice. */
export function LangToggle() {
  const [lang] = useLang();
  return (
    <div className="lang" role="group" aria-label="Language">
      <button className={lang === 'th' ? 'on' : ''} aria-pressed={lang === 'th'} onClick={() => setLang('th')}>ไทย</button>
      <button className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
    </div>
  );
}

/** Primary button that shows a draining bar while the game is about to advance on its own. */
export function AutoButton({ ms, label, onClick }: { ms: number | null; label: string; onClick: () => void }) {
  return (
    <button className={`cta ${ms ? 'auto' : ''}`} onClick={onClick}
      style={ms ? ({ '--auto': `${ms}ms` } as React.CSSProperties) : undefined}>
      {label}
    </button>
  );
}
