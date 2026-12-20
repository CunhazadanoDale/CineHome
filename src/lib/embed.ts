import type { MediaType } from '../types/media';

export const DEFAULT_EMBED_BASE_URL =
  import.meta.env.VITE_EMBED_BASE_URL || 'https://bingeapi.st';

export interface BingePlayerOptions {
  /** 0 mostra botão de play antes de iniciar; 1 inicia automático (padrão BingeAPI: 1) */
  autoplay?: boolean;
  /** Cor de destaque em hex sem # (ex: f43f5e) */
  color?: string;
  /** Idioma preferencial da legenda (ex: por, eng, spa) ou vazio para desligado */
  subLang?: string;
  /** Busca legenda no OpenSubtitles se o servidor não tiver no idioma escolhido */
  subFallback?: boolean;
  /** Inicia próximo episódio automaticamente */
  autoNext?: boolean;
}

export const DEFAULT_PLAYER_OPTIONS: BingePlayerOptions = {
  autoplay: false,
  color: 'f43f5e',
  subLang: 'por',
  subFallback: true,
  autoNext: true,
};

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
  options?: BingePlayerOptions;
}

/**
 * Monta a URL exatamente no padrão da documentação da BingeAPI (https://bingeapi.com/docs/):
 * - Filme: {base}/embed/movie/{id}
 * - Série: {base}/embed/tv/{id}/{season}/{episode}
 *   (season e episode começam em 1; specials temporada 0 não existem na BingeAPI)
 */
export function buildEmbedUrl({
  baseUrl = DEFAULT_EMBED_BASE_URL,
  mediaType,
  id,
  season,
  episode,
  options,
}: EmbedUrlParams): string {
  const base = normalizeEmbedBaseUrl(baseUrl);
  const cleanId = encodeURIComponent(String(id).trim());

  let path: string;
  if (mediaType === 'movie') {
    path = `/embed/movie/${cleanId}`;
  } else {
    const s = Math.max(1, Number(season) || 1);
    const e = Math.max(1, Number(episode) || 1);
    path = `/embed/tv/${cleanId}/${s}/${e}`;
  }

  const params = new URLSearchParams();
  if (options) {
    if (options.autoplay === false) params.set('autoplay', '0');
    if (options.color) {
      const hex = options.color.replace(/^#/, '').trim();
      if (/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(hex)) {
        params.set('color', hex);
      }
    }
    if (options.subLang && options.subLang.trim()) {
      params.set('sub_lang', options.subLang.trim());
      if (options.subFallback) {
        params.set('sub_fallback', '1');
      }
    }
    if (options.autoNext === false) {
      params.set('autonext', '0');
    }
  }

  const qs = params.toString();
  return `${base}${path}${qs ? `?${qs}` : ''}`;
}

export function isImdbId(id: string | number): boolean {
  return /^tt\d+$/i.test(String(id).trim());
}

export function isValidMediaId(id: string | number): boolean {
  const s = String(id).trim();
  return /^\d+$/.test(s) || /^tt\d+$/i.test(s);
}
