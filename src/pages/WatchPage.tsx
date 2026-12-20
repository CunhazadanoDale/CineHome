import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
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
import { buildEmbedUrl, isImdbId } from '../lib/embed';
import {
  getMediaDetails,
  getSeasonDetails,
  normalizeMediaItem,
  tmdbImageUrl,
} from '../lib/tmdb';
import type { MediaType } from '../types/media';

export function WatchPage() {
  const { type, id = '' } = useParams<{ type: string; id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    tmdbKey,
    hasTmdbKey,
    embedBaseUrl,
    isFavorite,
    toggleFavorite,
    recordWatch,
    getHistoryEntry,
  } = useAppState();

  const mediaType: MediaType = type === 'tv' ? 'tv' : 'movie';
  const paramSeason = searchParams.get('s');
  const paramEpisode = searchParams.get('e');

  const historyEntry = getHistoryEntry(mediaType, id);

  // Para séries: permite tanto o modo simples `/serie/{id}` (como no index.html original)
  // quanto o modo específico `/serie/{id}/{season}/{episode}`.
  const [useEpisodeMode, setUseEpisodeMode] = useState<boolean>(
    Boolean(paramSeason && paramEpisode),
  );
  const [season, setSeason] = useState<number>(
    Number(paramSeason) || historyEntry?.season || 1,
  );
  const [episode, setEpisode] = useState<number>(
    Number(paramEpisode) || historyEntry?.episode || 1,
  );

  useEffect(() => {
    if (paramSeason && paramEpisode) {
      setUseEpisodeMode(true);
      setSeason(Number(paramSeason) || 1);
      setEpisode(Number(paramEpisode) || 1);
    } else if (mediaType === 'tv') {
      setUseEpisodeMode(false);
      setSeason(1);
      setEpisode(1);
    }
  }, [id, mediaType, paramSeason, paramEpisode]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id, mediaType]);

  const canFetchTmdb =
    hasTmdbKey && Boolean(id) && !(mediaType === 'tv' && isImdbId(id));

  const detailsQuery = useQuery({
    queryKey: ['details', mediaType, id, tmdbKey],
    queryFn: () => getMediaDetails(tmdbKey, mediaType, id),
    enabled: canFetchTmdb,
    staleTime: 1000 * 60 * 15,
  });

  const details = detailsQuery.data;

  const validSeasons = useMemo(
    () =>
      (details?.seasons || []).filter(
        (s) => s.season_number > 0 && s.episode_count > 0,
      ),
    [details?.seasons],
  );

  const seasonQuery = useQuery({
    queryKey: ['season', id, season, tmdbKey],
    queryFn: () => getSeasonDetails(tmdbKey, id, season),
    enabled: canFetchTmdb && mediaType === 'tv' && season > 0,
    staleTime: 1000 * 60 * 15,
  });

  const episodes = seasonQuery.data?.episodes || [];
  const currentEpisodeObj = episodes.find((ep) => ep.episode_number === episode);

  const title =
    details?.title ||
    details?.name ||
    historyEntry?.title ||
    `${mediaType === 'tv' ? 'Série' : 'Filme'} #${id}`;

  const summaryItem = useMemo(
    () => ({
      id,
      mediaType,
      title,
      originalTitle: details?.original_title || details?.original_name,
      overview: details?.overview || historyEntry?.overview,
      posterPath: details?.poster_path ?? historyEntry?.posterPath ?? null,
      backdropPath: details?.backdrop_path ?? historyEntry?.backdropPath ?? null,
      releaseDate:
        details?.release_date ||
        details?.first_air_date ||
        historyEntry?.releaseDate,
      voteAverage: details?.vote_average ?? historyEntry?.voteAverage,
    }),
    [details, historyEntry, id, mediaType, title],
  );

  const embedUrl = buildEmbedUrl({
    baseUrl: embedBaseUrl,
    mediaType,
    id,
    season: mediaType === 'tv' && useEpisodeMode ? season : undefined,
    episode: mediaType === 'tv' && useEpisodeMode ? episode : undefined,
  });

  const favored = isFavorite(mediaType, id);

  useEffect(() => {
    if (!id) return;
    recordWatch({
      ...summaryItem,
      season: mediaType === 'tv' && useEpisodeMode ? season : undefined,
      episode: mediaType === 'tv' && useEpisodeMode ? episode : undefined,
      episodeName:
        mediaType === 'tv' && useEpisodeMode
          ? currentEpisodeObj?.name
          : undefined,
    });
  }, [
    id,
    mediaType,
    useEpisodeMode,
    season,
    episode,
    currentEpisodeObj?.name,
    details?.id,
  ]);

  const selectEpisode = (nextSeason: number, nextEpisode: number) => {
    setUseEpisodeMode(true);
    setSeason(nextSeason);
    setEpisode(nextEpisode);
    setSearchParams(
      { s: String(nextSeason), e: String(nextEpisode) },
      { replace: true },
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchToSeriesGeneral = () => {
    setUseEpisodeMode(false);
    setSearchParams({}, { replace: true });
  };

  const handlePrevEpisode = () => {
    if (episode > 1) {
      selectEpisode(season, episode - 1);
    }
  };

  const handleNextEpisode = () => {
    const maxEp = episodes.length || Number.POSITIVE_INFINITY;
    if (episode < maxEp) {
      selectEpisode(season, episode + 1);
    } else {
      const idx = validSeasons.findIndex((s) => s.season_number === season);
      if (idx >= 0 && idx + 1 < validSeasons.length) {
        selectEpisode(validSeasons[idx + 1].season_number, 1);
      }
    }
  };

  const backdrop = tmdbImageUrl(details?.backdrop_path, 'w1280');
  const poster = tmdbImageUrl(details?.poster_path, 'w500');
  const releaseYear = (details?.release_date || details?.first_air_date)?.slice(0, 4);
  const runtime =
    details?.runtime ||
    (details?.episode_run_time && details.episode_run_time[0]) ||
    null;

  const recommendations = (details?.recommendations?.results || [])
    .slice(0, 14)
    .map((item) => normalizeMediaItem(item, mediaType));

  const subtitle =
    mediaType === 'tv'
      ? useEpisodeMode
        ? `Temporada ${season} • Episódio ${episode}${
            currentEpisodeObj?.name ? ` — ${currentEpisodeObj.name}` : ''
          }`
        : 'Modo série (sem temporada/episódio — /serie/{id})'
      : releaseYear
        ? `Filme • ${releaseYear}`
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

        <div className="flex items-center gap-2">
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
      </div>

      {/* Player principal */}
      <EmbedPlayer src={embedUrl} title={title} subtitle={subtitle} />

      {/* Controles rápidos de série */}
      {mediaType === 'tv' && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={switchToSeriesGeneral}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                !useEpisodeMode
                  ? 'bg-rose-500 text-white'
                  : 'border border-zinc-700 bg-zinc-800/70 text-zinc-300 hover:text-white'
              }`}
            >
              Série geral (/serie/{id})
            </button>
            <button
              type="button"
              onClick={() => selectEpisode(season, episode)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                useEpisodeMode
                  ? 'bg-rose-500 text-white'
                  : 'border border-zinc-700 bg-zinc-800/70 text-zinc-300 hover:text-white'
              }`}
            >
              Por episódio (T{season}:E{episode})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {useEpisodeMode && (
              <>
                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <label htmlFor="manual-s">T</label>
                  <input
                    id="manual-s"
                    type="number"
                    min="1"
                    value={season}
                    onChange={(e) =>
                      selectEpisode(Math.max(1, Number(e.target.value) || 1), episode)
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
                  disabled={episode <= 1}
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
              </>
            )}
          </div>
        </section>
      )}

      {/* Detalhes do título (quando disponível via TMDB) */}
      {details && (
        <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/60">
          {backdrop && (
            <img
              src={backdrop}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
            />
          )}
          <div className="relative z-10 grid gap-6 p-6 sm:p-8 md:grid-cols-[200px_1fr]">
            {poster ? (
              <img
                src={poster}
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
                {details.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-amber-300 ring-1 ring-amber-500/30">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {details.vote_average.toFixed(1)}
                  </span>
                )}
                {releaseYear && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {releaseYear}
                  </span>
                )}
                {runtime && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1">
                    <Clock className="h-3.5 w-3.5" />
                    {runtime} min
                  </span>
                )}
                {details.number_of_seasons && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1">
                    <Layers className="h-3.5 w-3.5" />
                    {details.number_of_seasons} temporada(s)
                  </span>
                )}
                <span className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-zinc-400">
                  TMDB: {details.id}
                </span>
                {details.external_ids?.imdb_id && (
                  <span className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-zinc-400">
                    IMDB: {details.external_ids.imdb_id}
                  </span>
                )}
              </div>

              {details.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {details.genres.map((g) => (
                    <span
                      key={g.id}
                      className="rounded-lg border border-zinc-700/80 bg-zinc-950/60 px-2.5 py-1 text-xs text-zinc-300"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              {details.overview && (
                <p className="max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {details.overview}
                </p>
              )}

              {details.credits?.cast && details.credits.cast.length > 0 && (
                <div className="pt-2">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Elenco principal
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {details.credits.cast.slice(0, 8).map((person) => (
                      <span
                        key={person.id}
                        className="rounded-lg bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200"
                        title={person.character}
                      >
                        {person.name}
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
      {mediaType === 'tv' && validSeasons.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white">Episódios</h2>
            <div className="flex flex-wrap gap-1.5">
              {validSeasons.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSeason(s.season_number);
                  }}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    season === s.season_number
                      ? 'bg-rose-500 text-white'
                      : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {seasonQuery.isLoading ? (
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
                  useEpisodeMode &&
                  ep.season_number === season &&
                  ep.episode_number === episode;
                const still = tmdbImageUrl(ep.still_path, 'w300');

                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => selectEpisode(ep.season_number, ep.episode_number)}
                    className={`group flex gap-3 overflow-hidden rounded-2xl border p-2.5 text-left transition ${
                      isActive
                        ? 'border-rose-500/70 bg-rose-500/10'
                        : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
                      {still ? (
                        <img
                          src={still}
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
                        EP {ep.episode_number}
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
                      {ep.runtime && (
                        <p className="mt-1.5 text-[11px] text-zinc-500">
                          {ep.runtime} min
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Recomendações */}
      {recommendations.length > 0 && (
        <MediaCarousel
          title="Você também pode gostar"
          items={recommendations}
        />
      )}
    </div>
  );
}
