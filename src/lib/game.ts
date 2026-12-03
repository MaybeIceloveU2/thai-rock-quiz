import type { Question, Settings, Track } from './types';

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildQuestions(tracks: Track[], s: Settings): Question[] {
  const picks = shuffle(tracks).slice(0, s.rounds);
  const bandNames = [...new Set(tracks.map((t) => t.band))];
  const groupOf = new Map(tracks.map((t) => [t.band, t.group]));

  return picks.map((track) => {
    const asBand = s.mix && bandNames.length >= 3 && Math.random() < 0.3;
    if (asBand) {
      // prefer artists from the same scene (Thai vs international) so it isn't a giveaway
      const pool = bandNames.filter((b) => b !== track.band);
      const same = shuffle(pool.filter((b) => groupOf.get(b) === track.group));
      const other = shuffle(pool.filter((b) => groupOf.get(b) !== track.group));
      const others = [...same, ...other].slice(0, 3);
      const options = shuffle([track.band, ...others]);
      return { track, mode: 'band', options, correct: options.indexOf(track.band) };
    }
    // Same-band distractors make it a real test; fill from other bands if needed.
    const titleOf = (t: Track) => t.title;
    const same = shuffle(tracks.filter((t) => t.bandId === track.bandId && t.id !== track.id)).map(titleOf);
    const rest = shuffle(tracks.filter((t) => t.bandId !== track.bandId)).map(titleOf);
    const distractors = [...new Set([...same, ...rest])].filter((t) => t !== track.title).slice(0, 3);
    const options = shuffle([track.title, ...distractors]);
    return { track, mode: 'title', options, correct: options.indexOf(track.title) };
  });
}

/** Up to 1000 for an instant answer, down to 500 at the buzzer, plus a streak bonus. */
export function scoreFor(elapsedMs: number, durationMs: number, streak: number): number {
  const ratio = Math.min(1, Math.max(0, elapsedMs / durationMs));
  const base = Math.round(1000 * (1 - ratio / 2));
  const bonus = Math.min(Math.max(streak - 1, 0) * 100, 500);
  return base + bonus;
}

export function makePin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export const HOST_PREFIX = 'encore-thairock-v1-';
