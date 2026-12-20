import type { MediaType } from '../types/media';

export const DEFAULT_EMBED_BASE_URL =
  import.meta.env.VITE_EMBED_BASE_URL || 'https://bingeapi.st';

export interface BingePlayerOptions {
  /** 0 mostra botão de play antes de iniciar; 1 inicia automático (padrão BingeAPI: 1) */
  autoplay?: boolean;
  /** Cor de destaque em hex sem # (ex: f43f5e) */
  color?: string;
  /** Idioma preferencial da legenda: pob (PT-BR), por (PT-PT), eng, spa ou vazio */
  subLang?: string;
  /** Usa OpenSubtitles automaticamente (sub_os=1) quando o servidor não tiver legenda no idioma */
  subOs?: boolean;
  /** Inicia próximo episódio automaticamente */
  autoNext?: boolean;
  /** Ordem preferida de servidores BingeAPI, separados por vírgula (ex: 95,87,80,84) */
  servers?: string;
}

export const DEFAULT_PLAYER_OPTIONS: BingePlayerOptions = {
  autoplay: false,
  color: 'f43f5e',
  subLang: 'pob',
  subOs: true,
  autoNext: true,
  servers: '',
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
 * Monta a URL exatamente no padrão da documentação oficial da BingeAPI (https://bingeapi.com/docs/):
 * - Filme: {base}/embed/movie/{id}
 * - Série: {base}/embed/tv/{id}/{season}/{episode}
 *   (season e episode começam em 1; specials temporada 0 não existem na BingeAPI)
 * - Legenda PT-BR: sub_lang=pob
 * - Fallback OpenSubtitles: sub_os=1
 * - Prioridade de servidores: servers=95,87,80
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
      if (options.subOs) {
        params.set('sub_os', '1');
      }
    }
    if (options.autoNext === false) {
      params.set('autonext', '0');
    }
    if (options.servers && options.servers.trim()) {
      const cleanServers = options.servers
        .split(',')
        .map((s) => s.trim())
        .filter((s) => /^\d+$/.test(s))
        .join(',');
      if (cleanServers) {
        params.set('servers', cleanServers);
      }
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
