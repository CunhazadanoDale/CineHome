import { useQuery } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { DirectIdPlayerCard } from '../components/DirectIdPlayerCard';
import { HeroBanner } from '../components/HeroBanner';
import { MediaCarousel } from '../components/MediaCarousel';
import { useAppState } from '../context/AppStateContext';
import { getCinemetaCatalog } from '../lib/cinemeta';
import { getPopular, getTopRated, getTrending } from '../lib/tmdb';

export function HomePage() {
  const { tmdbKey, hasTmdbKey, openSettings, history } = useAppState();

  // Modo padrão (ZERO chave necessária): Cinemeta / IMDb IDs
  const cinemetaPopularMovies = useQuery({
    queryKey: ['cinemeta', 'movie', 'top'],
    queryFn: () => getCinemetaCatalog('movie', 'top'),
    enabled: !hasTmdbKey,
    staleTime: 1000 * 60 * 15,
  });

  const cinemetaPopularSeries = useQuery({
    queryKey: ['cinemeta', 'tv', 'top'],
    queryFn: () => getCinemetaCatalog('tv', 'top'),
    enabled: !hasTmdbKey,
    staleTime: 1000 * 60 * 15,
  });

  const cinemetaTopMovies = useQuery({
    queryKey: ['cinemeta', 'movie', 'imdbRating'],
    queryFn: () => getCinemetaCatalog('movie', 'imdbRating'),
    enabled: !hasTmdbKey,
    staleTime: 1000 * 60 * 15,
  });

  const cinemetaTopSeries = useQuery({
    queryKey: ['cinemeta', 'tv', 'imdbRating'],
    queryFn: () => getCinemetaCatalog('tv', 'imdbRating'),
    enabled: !hasTmdbKey,
    staleTime: 1000 * 60 * 15,
  });

  // Modo opcional (se o usuário configurar chave TMDB): títulos/sinopses em pt-BR
  const tmdbTrending = useQuery({
    queryKey: ['trending', 'all', 'week', tmdbKey],
    queryFn: () => getTrending(tmdbKey, 'all', 'week'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const tmdbPopularMovies = useQuery({
    queryKey: ['popular', 'movie', tmdbKey],
    queryFn: () => getPopular(tmdbKey, 'movie'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const tmdbPopularTv = useQuery({
    queryKey: ['popular', 'tv', tmdbKey],
    queryFn: () => getPopular(tmdbKey, 'tv'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const tmdbTopRatedMovies = useQuery({
    queryKey: ['top_rated', 'movie', tmdbKey],
    queryFn: () => getTopRated(tmdbKey, 'movie'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const popularMovies = hasTmdbKey
    ? tmdbPopularMovies.data
    : cinemetaPopularMovies.data?.slice(0, 24);
  const popularMoviesLoading = hasTmdbKey
    ? tmdbPopularMovies.isLoading
    : cinemetaPopularMovies.isLoading;

  const popularSeries = hasTmdbKey
    ? tmdbPopularTv.data
    : cinemetaPopularSeries.data?.slice(0, 24);
  const popularSeriesLoading = hasTmdbKey
    ? tmdbPopularTv.isLoading
    : cinemetaPopularSeries.isLoading;

  const topMovies = hasTmdbKey
    ? tmdbTopRatedMovies.data
    : cinemetaTopMovies.data?.slice(0, 24);
  const topMoviesLoading = hasTmdbKey
    ? tmdbTopRatedMovies.isLoading
    : cinemetaTopMovies.isLoading;

  const topSeries = hasTmdbKey
    ? undefined
    : cinemetaTopSeries.data?.slice(0, 24);

  const featuredSource = hasTmdbKey
    ? tmdbTrending.data
    : cinemetaPopularMovies.data;
  const featured =
    featuredSource?.find((item) => item.backdropUrl || item.backdropPath) ||
    featuredSource?.[0];
  const heroLoading = hasTmdbKey
    ? tmdbTrending.isLoading
    : cinemetaPopularMovies.isLoading;

  const firstError = hasTmdbKey
    ? tmdbTrending.error || tmdbPopularMovies.error || tmdbPopularTv.error
    : cinemetaPopularMovies.error || cinemetaPopularSeries.error;

  return (
    <div className="space-y-10">
      {featured && <HeroBanner item={featured} />}

      {heroLoading && !featured && (
        <div className="h-[380px] w-full animate-pulse rounded-3xl bg-zinc-900 sm:h-[440px]" />
      )}

      {firstError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>
              {firstError instanceof Error
                ? firstError.message
                : 'Erro ao carregar catálogo.'}
            </span>
          </div>
          <button
            type="button"
            onClick={openSettings}
            className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/30"
          >
            Configurações
          </button>
        </div>
      )}

      <DirectIdPlayerCard />

      {history.length > 0 && (
        <MediaCarousel
          title="Continuar assistindo"
          subtitle="Seus últimos filmes e episódios abertos neste navegador"
          items={history}
          getBadgeText={(item) => {
            const h = history.find(
              (entry) =>
                entry.mediaType === item.mediaType &&
                String(entry.id) === String(item.id),
            );
            if (h?.mediaType === 'tv' && h.season && h.episode) {
              return `T${h.season}:E${h.episode}`;
            }
            return undefined;
          }}
          getWatchUrl={(item) => {
            const h = history.find(
              (entry) =>
                entry.mediaType === item.mediaType &&
                String(entry.id) === String(item.id),
            );
            if (h?.mediaType === 'tv' && h.season && h.episode) {
              return `/assistir/tv/${item.id}?s=${h.season}&e=${h.episode}`;
            }
            return `/assistir/${item.mediaType}/${item.id}`;
          }}
        />
      )}

      {hasTmdbKey && tmdbTrending.data && (
        <MediaCarousel
          title="Em alta na semana"
          subtitle="Catálogo em pt-BR via TMDB"
          items={tmdbTrending.data}
          isLoading={tmdbTrending.isLoading}
        />
      )}

      <MediaCarousel
        title="Filmes populares"
        subtitle={
          hasTmdbKey ? 'TMDB • pt-BR' : 'Catálogo IMDb (sem precisar de chave API)'
        }
        items={popularMovies}
        isLoading={popularMoviesLoading}
      />

      <MediaCarousel
        title="Séries populares"
        items={popularSeries}
        isLoading={popularSeriesLoading}
      />

      <MediaCarousel
        title="Mais bem avaliados"
        subtitle="Clássicos e notas altas"
        items={topMovies}
        isLoading={topMoviesLoading}
      />

      {!hasTmdbKey && (
        <MediaCarousel
          title="Séries aclamadas no IMDb"
          items={topSeries}
          isLoading={cinemetaTopSeries.isLoading}
        />
      )}
    </div>
  );
}
