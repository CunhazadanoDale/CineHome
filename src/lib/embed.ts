import type { MediaType } from '../types/media';

export const DEFAULT_EMBED_BASE_URL =
  import.meta.env.VITE_EMBED_BASE_URL || 'https://myembed.biz';

export function normalizeEmbedBaseUrl(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_EMBED_BASE_URL;
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export interface EmbedUrlParams {
  baseUrl?: string;
  mediaType: MediaType;
  id: string | number;
  season?: number | string | null;
  episode?: number | string | null;
}

/**
 * Monta a URL exatamente no padrão da API do embedmovies.org / myembed.biz:
 * - Filme: {base}/filme/{id}
 * - Série com temporada e episódio: {base}/serie/{id}/{season}/{episode}
 * - Série sem temporada/episódio (como no index.html original): {base}/serie/{id}
 */
export function buildEmbedUrl({
  baseUrl = DEFAULT_EMBED_BASE_URL,
  mediaType,
  id,
  season,
  episode,
}: EmbedUrlParams): string {
  const base = normalizeEmbedBaseUrl(baseUrl);
  const cleanId = encodeURIComponent(String(id).trim());

  if (mediaType === 'movie') {
    return `${base}/filme/${cleanId}`;
  }

  const hasSeason =
    season !== undefined && season !== null && String(season).trim() !== '';
  const hasEpisode =
    episode !== undefined && episode !== null && String(episode).trim() !== '';

  if (hasSeason && hasEpisode) {
    return `${base}/serie/${cleanId}/${encodeURIComponent(String(season).trim())}/${encodeURIComponent(String(episode).trim())}`;
  }

  return `${base}/serie/${cleanId}`;
}

export function isImdbId(id: string | number): boolean {
  return /^tt\d+$/i.test(String(id).trim());
}

export function isValidMediaId(id: string | number): boolean {
  const s = String(id).trim();
  return /^\d+$/.test(s) || /^tt\d+$/i.test(s);
}
