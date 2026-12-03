import { BANDS } from '../data/songs';
import type { Track } from './types';

type LookupResult = {
  trackId: number;
  previewUrl?: string;
  artworkUrl100?: string;
  collectionName?: string;
  releaseDate?: string;
};

/** Fetch fresh preview URLs + artwork for every song of the chosen bands. */
export async function loadTracks(bandIds: string[]): Promise<Track[]> {
  const wanted = BANDS.filter((b) => bandIds.includes(b.id)).flatMap((b) =>
    b.songs.map(([id, title]) => ({ id, title, band: b.name, bandId: b.id, group: b.group })),
  );

  const found = new Map<number, LookupResult>();
  const lookup = async (ids: number[], country: string) => {
    for (let i = 0; i < ids.length; i += 100) {
      const res = await fetch(`https://itunes.apple.com/lookup?id=${ids.slice(i, i + 100).join(',')}&country=${country}&entity=song`);
      if (!res.ok) throw new Error(`Apple Music returned ${res.status}`);
      const json = (await res.json()) as { results: LookupResult[] };
      for (const r of json.results) if (r.trackId && r.previewUrl) found.set(r.trackId, r);
    }
  };

  // Thai store first; a few international tracks only exist in the US store.
  await lookup(wanted.map((s) => s.id), 'th');
  const missing = wanted.filter((s) => !found.has(s.id)).map((s) => s.id);
  if (missing.length) await lookup(missing, 'us').catch(() => undefined);

  return wanted.flatMap((s) => {
    const r = found.get(s.id);
    if (!r?.previewUrl) return [];
    return [
      {
        ...s,
        preview: r.previewUrl,
        art: (r.artworkUrl100 ?? '').replace('100x100bb', '600x600bb'),
        album: r.collectionName ?? '',
        year: r.releaseDate?.slice(0, 4) ?? '',
      },
    ];
  });
}
