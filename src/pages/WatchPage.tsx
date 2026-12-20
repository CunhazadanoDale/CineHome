import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Play,
  Star,
  Tv,
} from 'lucide-react';
import { EmbedPlayer } from '../components/EmbedPlayer';
import { MediaCarousel } from '../components/MediaCarousel';
import { useAppState } from '../context/AppStateContext';
import { getCinemetaDetails } from '../lib/cinemeta';
import { buildEmbedUrl, isImdbId } from '../lib/embed';
import {
  getMediaDetails,
  getSeasonDetails,
  normalizeMediaItem,
  tmdbImageUrl,
} from '../lib/tmdb';
import type {
  MediaType,
  NormalizedDetails,
  NormalizedEpisode,
} from '../types/media';

export function WatchPage() {
  const { type, id = '' } = useParams<{ type: string; id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    tmdbKey,
    hasTmdbKey,
    embedBaseUrl,
    playerOptions,
    isFavorite,
    toggleFavorite,
    recordWatch,
    getHistoryEntry,
  } = useAppState();

  const mediaType: MediaType = type === 'tv' ? 'tv' : 'movie';
  const paramSeason = searchParams.get('s');
  const paramEpisode = searchParams.get('e');
  const historyEntry = getHistoryEntry(mediaType, id);

  // Na BingeAPI, séries sempre começam na temporada 1 e episódio 1 (season 0 não existe)
  const [season, setSeason] = useState<number>(
    Math.max(1, Number(paramSeason) || historyEntry?.season || 1),
  );
  const [episode, setEpisode] = useState<number>(
    Math.max(1, Number(paramEpisode) || historyEntry?.episode || 1),
  );

  useEffect(() => {
    setSeason(Math.max(1, Number(paramSeason) || 1));
    setEpisode(Math.max(1, Number(paramEpisode) || 1));
  }, [id, mediaType, paramSeason, paramEpisode]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id, mediaType]);

  const idIsImdb = isImdbId(id);

  // Cinemeta (padrão sem chave TMDB, funciona para qualquer IMDb ID tt...)
  const canFetchCinemeta = idIsImdb && !hasTmdbKey;
  const cinemetaQuery = useQuery({
    queryKey: ['cinemeta-details', mediaType, id],
    queryFn: () => getCinemetaDetails(mediaType, id),
    enabled: canFetchCinemeta,
    staleTime: 1000 * 60 * 15,
  });

  // TMDB (se chave configurada; para TV com IMDb ID preferimos Cinemeta se TMDB falhar)
  const canFetchTmdb =
    hasTmdbKey && Boolean(id) && !(mediaType === 'tv' && idIsImdb);
  const tmdbQuery = useQuery({
    queryKey: ['details', mediaType, id, tmdbKey],
    queryFn: () => getMediaDetails(tmdbKey, mediaType, id),
    enabled: canFetchTmdb,
    staleTime: 1000 * 60 * 15,
  });

  // Fallback para Cinemeta se TMDB estiver ativo mas o usuário abriu uma série por IMDb ID
  const fallbackCinemetaQuery = useQuery({
    queryKey: ['cinemeta-fallback', mediaType, id],
    queryFn: () => getCinemetaDetails(mediaType, id),
    enabled: hasTmdbKey && mediaType === 'tv' && idIsImdb,
    staleTime: 1000 * 60 * 15,
  });

  const tmdbSeasonQuery = useQuery({
    queryKey: ['season', id, season, tmdbKey],
    queryFn: () => getSeasonDetails(tmdbKey, id, season),
    enabled: canFetchTmdb && mediaType === 'tv' && season > 0,
    staleTime: 1000 * 60 * 15,
  });

  const details: NormalizedDetails | undefined = useMemo(() => {
    if (cinemetaQuery.data) return cinemetaQuery.data;
    if (fallbackCinemetaQuery.data) return fallbackCinemetaQuery.data;
    const raw = tmdbQuery.data;
    if (!raw) return undefined;

    const validSeasons = (raw.seasons || []).filter(
      (s) => s.season_number > 0 && s.episode_count > 0,
    );

    const tmdbEpisodes: NormalizedEpisode[] = (
      tmdbSeasonQuery.data?.episodes || []
    ).map((ep) => ({
      id: String(ep.id),
      seasonNumber: ep.season_number,
      episodeNumber: ep.episode_number,
      name: ep.name,
      overview: ep.overview,
      thumbnailUrl: tmdbImageUrl(ep.still_path, 'w300'),
      runtime: ep.runtime ? `${ep.runtime} min` : null,
      airDate: ep.air_date,
      rating: ep.vote_average || null,
    }));

    return {
      id: raw.id,
      imdbId: raw.external_ids?.imdb_id || undefined,
      tmdbId: raw.id,
      mediaType,
      title: raw.title || raw.name || `${mediaType === 'tv' ? 'Série' : 'Filme'} #${id}`,
      tagline: raw.tagline,
      overview: raw.overview,
      posterUrl: tmdbImageUrl(raw.poster_path, 'w500'),
      backdropUrl: tmdbImageUrl(raw.backdrop_path, 'w1280'),
      releaseYear: (raw.release_date || raw.first_air_date)?.slice(0, 4),
      runtime:
        raw.runtime ||
        (raw.episode_run_time && raw.episode_run_time[0]) ||
        null,
      rating: raw.vote_average || undefined,
      genres: raw.genres.map((g) => g.name),
      cast: (raw.credits?.cast || []).slice(0, 10).map((c) => c.name),
      status: raw.status,
      seasons: validSeasons.map((s) => ({
        seasonNumber: s.season_number,
        name: s.name || `Temporada ${s.season_number}`,
        episodeCount: s.episode_count,
      })),
      episodesBySeason: tmdbEpisodes.length > 0 ? { [season]: tmdbEpisodes } : {},
    };
  }, [
    cinemetaQuery.data,
    fallbackCinemetaQuery.data,
    tmdbQuery.data,
    tmdbSeasonQuery.data,
    mediaType,
    id,
    season,
  ]);

  const episodes: NormalizedEpisode[] = details?.episodesBySeason[season] || [];
  const currentEpisodeObj = episodes.find((ep) => ep.episodeNumber === episode);

  const title =
    details?.title ||
    historyEntry?.title ||
    `${mediaType === 'tv' ? 'Série' : 'Filme'} #${id}`;

  const summaryItem = useMemo(
    () => ({
      id,
      imdbId: details?.imdbId || (idIsImdb ? id : undefined),
      tmdbId: details?.tmdbId,
      mediaType,
      title,
      overview: details?.overview || historyEntry?.overview,
      posterUrl: details?.posterUrl ?? historyEntry?.posterUrl ?? null,
      backdropUrl: details?.backdropUrl ?? historyEntry?.backdropUrl ?? null,
      releaseDate: details?.releaseYear || historyEntry?.releaseDate,
      voteAverage: details?.rating ?? historyEntry?.voteAverage,
    }),
    [details, historyEntry, id, idIsImdb, mediaType, title],
  );

  const embedUrl = buildEmbedUrl({
    baseUrl: embedBaseUrl,
    mediaType,
    id,
    season: mediaType === 'tv' ? season : undefined,
    episode: mediaType === 'tv' ? episode : undefined,
    options: playerOptions,
  });

  const favored = isFavorite(mediaType, id);

  useEffect(() => {
    if (!id) return;
    recordWatch({
      ...summaryItem,
      season: mediaType === 'tv' ? season : undefined,
      episode: mediaType === 'tv' ? episode : undefined,
      episodeName: mediaType === 'tv' ? currentEpisodeObj?.name : undefined,
    });
  }, [id, mediaType, season, episode, currentEpisodeObj?.name, details?.title]);

  const selectEpisode = (nextSeason: number, nextEpisode: number) => {
    const safeS = Math.max(1, nextSeason);
    const safeE = Math.max(1, nextEpisode);
    setSeason(safeS);
    setEpisode(safeE);
    setSearchParams({ s: String(safeS), e: String(safeE) }, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevEpisode = () => {
    if (episode > 1) {
      selectEpisode(season, episode - 1);
    } else if (details && season > 1) {
      const idx = details.seasons.findIndex((s) => s.seasonNumber === season);
      if (idx > 0) {
        const prevSeason = details.seasons[idx - 1];
        selectEpisode(prevSeason.seasonNumber, Math.max(1, prevSeason.episodeCount));
      }
    }
  };

  const handleNextEpisode = () => {
    const maxEp = episodes.length || Number.POSITIVE_INFINITY;
    if (episode < maxEp) {
      selectEpisode(season, episode + 1);
    } else if (details) {
      const idx = details.seasons.findIndex((s) => s.seasonNumber === season);
      if (idx >= 0 && idx + 1 < details.seasons.length) {
        selectEpisode(details.seasons[idx + 1].seasonNumber, 1);
      }
    }
  };

  const recommendations = (tmdbQuery.data?.recommendations?.results || [])
    .slice(0, 14)
    .map((item) => normalizeMediaItem(item, mediaType));

  const subtitle =
    mediaType === 'tv'
      ? `Temporada ${season} • Episódio ${episode}${
          currentEpisodeObj?.name ? ` — ${currentEpisodeObj.name}` : ''
        }`
      : details?.releaseYear
        ? `Filme • ${details.releaseYear}`
        : 'Filme';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao início
        </Link>

        <button
          type="button"
          onClick={() => toggleFavorite(summaryItem)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            favored
              ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
              : 'border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${favored ? 'fill-current' : ''}`} />
          {favored ? 'Na Minha Lista' : 'Salvar'}
        </button>
      </div>

      {/* Player principal BingeAPI */}
      <EmbedPlayer src={embedUrl} title={title} subtitle={subtitle} />

      {/* Controles rápidos de episódio para séries */}
      {mediaType === 'tv' && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
            <span className="font-semibold text-white">
              T{season} • E{episode}
            </span>
            <span className="text-zinc-500">
              (BingeAPI: /embed/tv/{id}/{season}/{episode})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <label htmlFor="manual-s">T</label>
              <input
                id="manual-s"
                type="number"
                min="1"
                value={season}
                onChange={(e) =>
                  selectEpisode(Math.max(1, Number(e.target.value) || 1), 1)
                }
                className="w-16 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-rose-500"
              />
              <label htmlFor="manual-e">E</label>
              <input
                id="manual-e"
                type="number"
                min="1"
                value={episode}
                onChange={(e) =>
                  selectEpisode(season, Math.max(1, Number(e.target.value) || 1))
                }
                className="w-16 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="button"
              disabled={season <= 1 && episode <= 1}
              onClick={handlePrevEpisode}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Anterior
            </button>
            <button
              type="button"
              onClick={handleNextEpisode}
              className="inline-flex items-center gap-1 rounded-xl bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-white"
            >
              Próximo
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Detalhes do título (Cinemeta/IMDb ou TMDB) */}
      {details && (
        <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/60">
          {details.backdropUrl && (
            <img
              src={details.backdropUrl}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
            />
          )}
          <div className="relative z-10 grid gap-6 p-6 sm:p-8 md:grid-cols-[200px_1fr]">
            {details.posterUrl ? (
              <img
                src={details.posterUrl}
                alt={title}
                className="mx-auto w-44 rounded-2xl border border-zinc-700/70 shadow-2xl md:mx-0 md:w-full"
              />
            ) : (
              <div className="flex aspect-[2/3] w-44 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500 md:w-full">
                <Tv className="h-10 w-10" />
              </div>
            )}

            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {title}
                </h1>
                {details.tagline && (
                  <p className="mt-1 text-sm italic text-zinc-400">
                    "{details.tagline}"
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-300">
                {details.rating && details.rating > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-amber-300 ring-1 ring-amber-500/30">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {details.rating.toFixed(1)}
                  </span>
                )}
                {details.releaseYear && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {details.releaseYear}
                  </span>
                )}
                {details.runtime && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1">
                    <Clock className="h-3.5 w-3.5" />
                    {typeof details.runtime === 'number'
                      ? `${details.runtime} min`
                      : details.runtime}
                  </span>
                )}
                {details.seasons.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1">
                    <Layers className="h-3.5 w-3.5" />
                    {details.seasons.length} temporada(s)
                  </span>
                )}
                {details.imdbId && (
                  <span className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-zinc-300">
                    IMDb: {details.imdbId}
                  </span>
                )}
                {details.tmdbId && (
                  <span className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-zinc-400">
                    TMDB: {details.tmdbId}
                  </span>
                )}
              </div>

              {details.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {details.genres.map((g) => (
                    <span
                      key={g}
                      className="rounded-lg border border-zinc-700/80 bg-zinc-950/60 px-2.5 py-1 text-xs text-zinc-300"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {details.overview && (
                <p className="max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {details.overview}
                </p>
              )}

              {details.awards && (
                <p className="inline-flex items-center gap-1.5 text-xs text-amber-200/80">
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  {details.awards}
                </p>
              )}

              {details.cast.length > 0 && (
                <div className="pt-1">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Elenco principal
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {details.cast.slice(0, 8).map((person) => (
                      <span
                        key={person}
                        className="rounded-lg bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200"
                      >
                        {person}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Lista de temporadas e episódios para séries */}
      {mediaType === 'tv' && details && details.seasons.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white">Episódios</h2>
            <div className="flex flex-wrap gap-1.5">
              {details.seasons.map((s) => (
                <button
                  key={s.seasonNumber}
                  type="button"
                  onClick={() => setSeason(s.seasonNumber)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    season === s.seasonNumber
                      ? 'bg-rose-500 text-white'
                      : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {tmdbSeasonQuery.isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl bg-zinc-900"
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {episodes.map((ep) => {
                const isActive =
                  ep.seasonNumber === season && ep.episodeNumber === episode;

                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => selectEpisode(ep.seasonNumber, ep.episodeNumber)}
                    className={`group flex gap-3 overflow-hidden rounded-2xl border p-2.5 text-left transition ${
                      isActive
                        ? 'border-rose-500/70 bg-rose-500/10'
                        : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
                      {ep.thumbnailUrl ? (
                        <img
                          src={ep.thumbnailUrl}
                          alt={ep.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-zinc-500">
                          <Play className="h-5 w-5" />
                        </div>
                      )}
                      <span className="absolute bottom-1 left-1 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        EP {ep.episodeNumber}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 py-0.5">
                      <p
                        className={`truncate text-sm font-semibold ${
                          isActive
                            ? 'text-rose-300'
                            : 'text-zinc-100 group-hover:text-white'
                        }`}
                      >
                        {ep.name}
                      </p>
                      {ep.overview ? (
                        <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                          {ep.overview}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-zinc-500">
                          Sem sinopse disponível.
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-500">
                        {ep.runtime && <span>{ep.runtime}</span>}
                        {ep.rating && ep.rating > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-amber-400/90">
                            <Star className="h-3 w-3 fill-current" />
                            {ep.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {recommendations.length > 0 && (
        <MediaCarousel title="Você também pode gostar" items={recommendations} />
      )}
    </div>
  );
}
