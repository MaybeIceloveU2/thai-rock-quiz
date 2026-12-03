export type Track = {
  id: number;
  title: string;
  band: string;
  bandId: string;
  preview: string;
  art: string;
  album: string;
  year: string;
};

export type QMode = 'title' | 'band';

export type Question = {
  track: Track;
  mode: QMode;
  options: string[];
  correct: number;
};

export type Settings = {
  bands: string[];
  rounds: number;
  seconds: number;
  mix: boolean;
};

export type Standing = { name: string; score: number; rank: number; delta?: number };

/** Everything a phone needs to draw its screen. The host sends a fresh copy on every change. */
export type PlayerView =
  | { phase: 'lobby'; name: string; players: number }
  | { phase: 'get-ready'; name: string; q: number; total: number; mode: QMode }
  | {
      phase: 'question';
      name: string;
      q: number;
      total: number;
      mode: QMode;
      options: string[];
      duration: number;
      key: string;
      picked: number | null;
    }
  | {
      phase: 'reveal';
      name: string;
      q: number;
      total: number;
      result: 'correct' | 'wrong' | 'none';
      gained: number;
      score: number;
      rank: number;
      players: number;
      streak: number;
      answer: string;
      band: string;
    }
  | { phase: 'leaderboard'; name: string; score: number; rank: number; players: number; ahead: string | null; gap: number }
  | { phase: 'final'; name: string; score: number; rank: number; players: number; podium: Standing[] };

export type ToHost =
  | { t: 'join'; pid: string; name: string }
  | { t: 'answer'; key: string; choice: number };

export type ToPlayer =
  | { t: 'view'; view: PlayerView }
  | { t: 'error'; message: string };
