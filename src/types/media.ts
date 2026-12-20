export type MediaType = 'movie' | 'tv';

export interface MediaItemSummary {
  id: number | string;
  mediaType: MediaType;
  title: string;
  originalTitle?: string;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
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
