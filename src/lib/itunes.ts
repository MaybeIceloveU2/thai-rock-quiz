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
    b.songs.map(([id, title]) => ({ id, title, band: b.name, bandId: b.id })),
  );

  const chunks: (typeof wanted)[] = [];
  for (let i = 0; i < wanted.length; i += 100) chunks.push(wanted.slice(i, i + 100));

  const found = new Map<number, LookupResult>();
  await Promise.all(
    chunks.map(async (chunk) => {
      const ids = chunk.map((s) => s.id).join(',');
      const res = await fetch(`https://itunes.apple.com/lookup?id=${ids}&country=th&entity=song`);
      if (!res.ok) throw new Error(`Apple Music returned ${res.status}`);
      const json = (await res.json()) as { results: LookupResult[] };
      for (const r of json.results) if (r.trackId) found.set(r.trackId, r);
    }),
  );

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
