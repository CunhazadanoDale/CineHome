export type MediaType = 'movie' | 'tv';

export interface MediaItemSummary {
  /** Aceita ID IMDb (ex: tt1375666) ou TMDB (ex: 27205) */
  id: number | string;
  imdbId?: string;
  tmdbId?: number;
  mediaType: MediaType;
  title: string;
  originalTitle?: string;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  /** URLs completas (usadas pelo Cinemeta/IMDb sem precisar de chave TMDB) */
  posterUrl?: string | null;
  backdropUrl?: string | null;
  releaseDate?: string;
  voteAverage?: number;
}

export interface WatchHistoryItem extends MediaItemSummary {
  season?: number;
  episode?: number;
  episodeName?: string;
  updatedAt: number;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface NormalizedEpisode {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  name: string;
  overview?: string;
  thumbnailUrl?: string | null;
  runtime?: string | number | null;
  airDate?: string | null;
  rating?: number | null;
}

export interface NormalizedDetails {
  id: string | number;
  imdbId?: string;
  tmdbId?: number;
  mediaType: MediaType;
  title: string;
  tagline?: string;
  overview?: string;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  releaseYear?: string;
  runtime?: string | number | null;
  rating?: number;
  genres: string[];
  cast: string[];
  director?: string[];
  awards?: string;
  status?: string;
  seasons: {
    seasonNumber: number;
    name: string;
    episodeCount: number;
  }[];
  episodesBySeason: Record<number, NormalizedEpisode[]>;
}

export interface TmdbSeasonSummary {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
}

export interface TmdbEpisode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  still_path: string | null;
  runtime: number | null;
  vote_average: number;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface TmdbMediaDetailsRaw {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  runtime?: number | null;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  tagline?: string;
  status?: string;
  genres: TmdbGenre[];
  seasons?: TmdbSeasonSummary[];
  external_ids?: {
    imdb_id?: string | null;
  };
  credits?: {
    cast: TmdbCastMember[];
  };
  recommendations?: {
    results: TmdbListItemRaw[];
  };
}

export interface TmdbListItemRaw {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
}

export interface TmdbListResponse {
  page: number;
  results: TmdbListItemRaw[];
  total_pages: number;
  total_results: number;
}

export interface TmdbSeasonDetailsRaw {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  episodes: TmdbEpisode[];
}
