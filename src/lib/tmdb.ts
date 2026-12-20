import type {
  MediaItemSummary,
  MediaType,
  TmdbGenre,
  TmdbListItemRaw,
  TmdbListResponse,
  TmdbMediaDetailsRaw,
  TmdbSeasonDetailsRaw,
} from '../types/media';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p';
const DEFAULT_LANGUAGE = 'pt-BR';

export type TmdbImageSize = 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original';

export function tmdbImageUrl(
  path: string | null | undefined,
  size: TmdbImageSize = 'w500',
): string | null {
  if (!path) return null;
  return `${TMDB_IMG_BASE}/${size}${path}`;
}

function isBearerToken(key: string): boolean {
  const trimmed = key.trim();
  return trimmed.startsWith('eyJ') || trimmed.split('.').length === 3 || trimmed.length > 48;
}

async function tmdbFetch<T>(
  path: string,
  apiKey: string,
  params: Record<string, string | number | undefined> = {},
): Promise<T> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Configure sua chave da API do TMDB nas configurações.');
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set('language', DEFAULT_LANGUAGE);

  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') {
      url.searchParams.set(k, String(v));
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (isBearerToken(cleanKey)) {
    headers.Authorization = `Bearer ${cleanKey}`;
  } else {
    url.searchParams.set('api_key', cleanKey);
  }

  const response = await fetch(url.toString(), { headers });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Chave do TMDB inválida ou expirada. Verifique em Configurações.');
    }
    if (response.status === 404) {
      throw new Error('Conteúdo não encontrado no TMDB.');
    }
    throw new Error(`Erro ao consultar o TMDB (${response.status}).`);
  }

  return response.json() as Promise<T>;
}

export function normalizeMediaItem(
  raw: TmdbListItemRaw,
  fallbackType: MediaType = 'movie',
): MediaItemSummary {
  const mediaType: MediaType =
    raw.media_type === 'tv' || raw.media_type === 'movie'
      ? raw.media_type
      : fallbackType;

  return {
    id: raw.id,
    mediaType,
    title: raw.title || raw.name || 'Sem título',
    originalTitle: raw.original_title || raw.original_name,
    overview: raw.overview,
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    releaseDate: raw.release_date || raw.first_air_date,
    voteAverage: raw.vote_average,
  };
}

export async function validateTmdbKey(apiKey: string): Promise<boolean> {
  await tmdbFetch('/configuration', apiKey);
  return true;
}

export async function getTrending(
  apiKey: string,
  mediaType: 'all' | MediaType = 'all',
  timeWindow: 'day' | 'week' = 'week',
): Promise<MediaItemSummary[]> {
  const data = await tmdbFetch<TmdbListResponse>(
    `/trending/${mediaType}/${timeWindow}`,
    apiKey,
  );
  return data.results
    .filter((item) => item.media_type !== 'person')
    .map((item) => normalizeMediaItem(item, mediaType === 'tv' ? 'tv' : 'movie'));
}

export async function getPopular(
  apiKey: string,
  mediaType: MediaType,
  page = 1,
): Promise<MediaItemSummary[]> {
  const data = await tmdbFetch<TmdbListResponse>(`/${mediaType}/popular`, apiKey, {
    page,
  });
  return data.results.map((item) => normalizeMediaItem(item, mediaType));
}

export async function getTopRated(
  apiKey: string,
  mediaType: MediaType,
  page = 1,
): Promise<MediaItemSummary[]> {
  const data = await tmdbFetch<TmdbListResponse>(`/${mediaType}/top_rated`, apiKey, {
    page,
  });
  return data.results.map((item) => normalizeMediaItem(item, mediaType));
}

export async function getGenres(
  apiKey: string,
  mediaType: MediaType,
): Promise<TmdbGenre[]> {
  const data = await tmdbFetch<{ genres: TmdbGenre[] }>(
    `/genre/${mediaType}/list`,
    apiKey,
  );
  return data.genres;
}

export async function discoverByGenre(
  apiKey: string,
  mediaType: MediaType,
  genreId?: number | null,
  page = 1,
): Promise<{ items: MediaItemSummary[]; totalPages: number }> {
  const params: Record<string, string | number | undefined> = {
    sort_by: 'popularity.desc',
    page,
  };
  if (genreId && genreId > 0) {
    params.with_genres = genreId;
  }
  const data = await tmdbFetch<TmdbListResponse>(
    `/discover/${mediaType}`,
    apiKey,
    params,
  );
  return {
    items: data.results.map((item) => normalizeMediaItem(item, mediaType)),
    totalPages: Math.min(data.total_pages, 20),
  };
}

export async function searchMulti(
  apiKey: string,
  query: string,
  page = 1,
): Promise<{ items: MediaItemSummary[]; totalPages: number }> {
  const data = await tmdbFetch<TmdbListResponse>('/search/multi', apiKey, {
    query,
    include_adult: 'false',
    page,
  });
  return {
    items: data.results
      .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
      .map((item) => normalizeMediaItem(item)),
    totalPages: Math.min(data.total_pages, 20),
  };
}

export async function getMediaDetails(
  apiKey: string,
  mediaType: MediaType,
  id: string | number,
): Promise<TmdbMediaDetailsRaw> {
  return tmdbFetch<TmdbMediaDetailsRaw>(`/${mediaType}/${id}`, apiKey, {
    append_to_response: 'external_ids,credits,recommendations',
  });
}

export async function getSeasonDetails(
  apiKey: string,
  tvId: string | number,
  seasonNumber: number,
): Promise<TmdbSeasonDetailsRaw> {
  return tmdbFetch<TmdbSeasonDetailsRaw>(
    `/tv/${tvId}/season/${seasonNumber}`,
    apiKey,
  );
}
