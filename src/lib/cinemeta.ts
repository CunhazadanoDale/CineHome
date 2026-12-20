import type {
  MediaItemSummary,
  MediaType,
  NormalizedDetails,
  NormalizedEpisode,
} from '../types/media';

const CINEMETA_BASE_URL = 'https://v3-cinemeta.strem.io';

interface CinemetaMetaItem {
  id?: string;
  imdb_id?: string;
  moviedb_id?: number;
  type?: 'movie' | 'series';
  name?: string;
  description?: string;
  poster?: string;
  background?: string;
  genre?: string[];
  genres?: string[];
  imdbRating?: string;
  year?: string;
  releaseInfo?: string;
  released?: string;
  runtime?: string;
  cast?: string[];
  director?: string[] | null;
  awards?: string;
  status?: string;
  videos?: CinemetaVideo[];
}

interface CinemetaVideo {
  id?: string;
  name?: string;
  title?: string;
  season?: number;
  episode?: number;
  number?: number;
  overview?: string;
  description?: string;
  thumbnail?: string;
  rating?: string;
  released?: string;
  firstAired?: string;
}

export const CINEMETA_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Family',
  'Fantasy',
  'History',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'War',
] as const;

export const GENRE_LABELS_PT: Record<string, string> = {
  Action: 'Ação',
  Adventure: 'Aventura',
  Animation: 'Animação',
  Comedy: 'Comédia',
  Crime: 'Crime',
  Documentary: 'Documentário',
  Drama: 'Drama',
  Family: 'Família',
  Fantasy: 'Fantasia',
  History: 'História',
  Horror: 'Terror',
  Mystery: 'Mistério',
  Romance: 'Romance',
  'Sci-Fi': 'Ficção Científica',
  Thriller: 'Suspense',
  War: 'Guerra',
};

function toCinemetaType(mediaType: MediaType): 'movie' | 'series' {
  return mediaType === 'tv' ? 'series' : 'movie';
}

function fromCinemetaType(type?: string, fallback: MediaType = 'movie'): MediaType {
  if (type === 'series') return 'tv';
  if (type === 'movie') return 'movie';
  return fallback;
}

function parseRating(value?: string): number | undefined {
  if (!value) return undefined;
  const num = Number.parseFloat(value);
  return Number.isFinite(num) && num > 0 ? num : undefined;
}

function buildPosterUrl(item: CinemetaMetaItem): string | null {
  if (item.poster) return item.poster;
  const imdb = item.imdb_id || item.id;
  if (imdb && /^tt\d+$/i.test(imdb)) {
    return `https://images.metahub.space/poster/small/${imdb}/img`;
  }
  return null;
}

function buildBackdropUrl(item: CinemetaMetaItem): string | null {
  if (item.background) return item.background;
  const imdb = item.imdb_id || item.id;
  if (imdb && /^tt\d+$/i.test(imdb)) {
    return `https://images.metahub.space/background/medium/${imdb}/img`;
  }
  return null;
}

function extractYear(item: CinemetaMetaItem): string | undefined {
  const raw = item.releaseInfo || item.year || item.released || '';
  const match = raw.match(/\d{4}/);
  return match ? match[0] : undefined;
}

function normalizeCinemetaItem(
  item: CinemetaMetaItem,
  fallbackType: MediaType,
): MediaItemSummary | null {
  const imdbId = item.imdb_id || (item.id && /^tt\d+$/i.test(item.id) ? item.id : undefined);
  const id = imdbId || item.moviedb_id || item.id;
  if (!id || !item.name) return null;

  return {
    id,
    imdbId,
    tmdbId: item.moviedb_id,
    mediaType: fromCinemetaType(item.type, fallbackType),
    title: item.name,
    overview: item.description,
    posterUrl: buildPosterUrl(item),
    backdropUrl: buildBackdropUrl(item),
    releaseDate: extractYear(item),
    voteAverage: parseRating(item.imdbRating),
  };
}

async function cinemetaFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${CINEMETA_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Erro ao consultar catálogo IMDb/Cinemeta (${response.status}).`);
  }
  return response.json() as Promise<T>;
}

export async function getCinemetaCatalog(
  mediaType: MediaType,
  catalog: 'top' | 'imdbRating' | 'year' = 'top',
  options?: { genre?: string | null; skip?: number },
): Promise<MediaItemSummary[]> {
  const cType = toCinemetaType(mediaType);
  const extras: string[] = [];

  if (options?.genre) {
    extras.push(`genre=${encodeURIComponent(options.genre)}`);
  }
  if (options?.skip && options.skip > 0) {
    extras.push(`skip=${options.skip}`);
  }

  const extraPath = extras.length > 0 ? `/${extras.join('&')}` : '';
  const data = await cinemetaFetch<{ metas?: CinemetaMetaItem[] }>(
    `/catalog/${cType}/${catalog}${extraPath}.json`,
  );

  return (data.metas || [])
    .map((m) => normalizeCinemetaItem(m, mediaType))
    .filter((m): m is MediaItemSummary => m !== null);
}

export async function searchCinemeta(
  query: string,
  filterType: 'all' | MediaType = 'all',
): Promise<MediaItemSummary[]> {
  const clean = query.trim();
  if (!clean) return [];
  const encoded = encodeURIComponent(clean);

  const tasks: Promise<MediaItemSummary[]>[] = [];

  if (filterType === 'all' || filterType === 'movie') {
    tasks.push(
      cinemetaFetch<{ metas?: CinemetaMetaItem[] }>(
        `/catalog/movie/top/search=${encoded}.json`,
      ).then((d) =>
        (d.metas || [])
          .map((m) => normalizeCinemetaItem(m, 'movie'))
          .filter((m): m is MediaItemSummary => m !== null),
      ),
    );
  }

  if (filterType === 'all' || filterType === 'tv') {
    tasks.push(
      cinemetaFetch<{ metas?: CinemetaMetaItem[] }>(
        `/catalog/series/top/search=${encoded}.json`,
      ).then((d) =>
        (d.metas || [])
          .map((m) => normalizeCinemetaItem(m, 'tv'))
          .filter((m): m is MediaItemSummary => m !== null),
      ),
    );
  }

  const results = await Promise.allSettled(tasks);
  const merged: MediaItemSummary[] = [];
  const seen = new Set<string>();

  for (const res of results) {
    if (res.status === 'fulfilled') {
      for (const item of res.value) {
        const key = `${item.mediaType}:${item.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(item);
        }
      }
    }
  }

  // Intercala filmes e séries se ambos foram buscados para ficar mais equilibrado
  if (filterType === 'all' && results.length === 2) {
    const movies = results[0].status === 'fulfilled' ? results[0].value : [];
    const series = results[1].status === 'fulfilled' ? results[1].value : [];
    const interleaved: MediaItemSummary[] = [];
    const maxLen = Math.max(movies.length, series.length);
    for (let i = 0; i < maxLen; i++) {
      if (movies[i]) interleaved.push(movies[i]);
      if (series[i]) interleaved.push(series[i]);
    }
    return interleaved;
  }

  return merged;
}

export async function getCinemetaDetails(
  mediaType: MediaType,
  imdbId: string,
): Promise<NormalizedDetails> {
  const cType = toCinemetaType(mediaType);
  const data = await cinemetaFetch<{ meta?: CinemetaMetaItem }>(
    `/meta/${cType}/${encodeURIComponent(imdbId)}.json`,
  );

  const meta = data.meta;
  if (!meta || !meta.name) {
    throw new Error('Título não encontrado no catálogo IMDb/Cinemeta.');
  }

  // BingeAPI não suporta specials (season === 0), então filtramos season >= 1
  const episodesBySeason: Record<number, NormalizedEpisode[]> = {};
  for (const v of meta.videos || []) {
    const s = v.season ?? 0;
    const e = v.episode ?? v.number ?? 0;
    if (s < 1 || e < 1) continue;

    if (!episodesBySeason[s]) episodesBySeason[s] = [];
    episodesBySeason[s].push({
      id: v.id || `${imdbId}:${s}:${e}`,
      seasonNumber: s,
      episodeNumber: e,
      name: v.name || v.title || `Episódio ${e}`,
      overview: v.overview || v.description,
      thumbnailUrl: v.thumbnail || null,
      airDate: v.released || v.firstAired || null,
      rating: parseRating(v.rating),
    });
  }

  const seasonNumbers = Object.keys(episodesBySeason)
    .map(Number)
    .sort((a, b) => a - b);

  for (const sn of seasonNumbers) {
    episodesBySeason[sn].sort((a, b) => a.episodeNumber - b.episodeNumber);
  }

  return {
    id: meta.imdb_id || imdbId,
    imdbId: meta.imdb_id || imdbId,
    tmdbId: meta.moviedb_id,
    mediaType,
    title: meta.name,
    overview: meta.description,
    posterUrl: buildPosterUrl(meta),
    backdropUrl: buildBackdropUrl(meta),
    releaseYear: extractYear(meta),
    runtime: meta.runtime || null,
    rating: parseRating(meta.imdbRating),
    genres: meta.genres || meta.genre || [],
    cast: meta.cast || [],
    director: meta.director || undefined,
    awards: meta.awards,
    status: meta.status,
    seasons: seasonNumbers.map((sn) => ({
      seasonNumber: sn,
      name: `Temporada ${sn}`,
      episodeCount: episodesBySeason[sn].length,
    })),
    episodesBySeason,
  };
}
