import { useQuery } from '@tanstack/react-query';
import { AlertCircle, KeyRound, Sparkles } from 'lucide-react';
import { DirectIdPlayerCard } from '../components/DirectIdPlayerCard';
import { HeroBanner } from '../components/HeroBanner';
import { MediaCarousel } from '../components/MediaCarousel';
import { useAppState } from '../context/AppStateContext';
import { getPopular, getTopRated, getTrending } from '../lib/tmdb';

export function HomePage() {
  const { tmdbKey, hasTmdbKey, openSettings, history, favorites } = useAppState();

  const trendingQuery = useQuery({
    queryKey: ['trending', 'all', 'week', tmdbKey],
    queryFn: () => getTrending(tmdbKey, 'all', 'week'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const popularMoviesQuery = useQuery({
    queryKey: ['popular', 'movie', tmdbKey],
    queryFn: () => getPopular(tmdbKey, 'movie'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const popularTvQuery = useQuery({
    queryKey: ['popular', 'tv', tmdbKey],
    queryFn: () => getPopular(tmdbKey, 'tv'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const topRatedMoviesQuery = useQuery({
    queryKey: ['top_rated', 'movie', tmdbKey],
    queryFn: () => getTopRated(tmdbKey, 'movie'),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 10,
  });

  const featured =
    trendingQuery.data?.find((item) => item.backdropPath) || trendingQuery.data?.[0];

  const firstError =
    trendingQuery.error ||
    popularMoviesQuery.error ||
    popularTvQuery.error ||
    topRatedMoviesQuery.error;

  return (
    <div className="space-y-10">
      {!hasTmdbKey && (
        <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-950 to-rose-950/30 p-7 sm:p-10">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30">
              <Sparkles className="h-3.5 w-3.5" />
              Catálogo pessoal • 100% no seu navegador
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Seu catálogo de filmes e séries, em casa.
            </h1>
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              Configure sua chave gratuita da API do TMDB para destravar busca por nome,
              pôsteres, sinopses, lista de episódios e recomendações — ou use o player
              direto por ID logo abaixo.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={openSettings}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-400"
              >
                <KeyRound className="h-4 w-4" />
                Configurar chave do TMDB
              </button>
              <a
                href="https://www.themoviedb.org/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-xl border border-zinc-700 bg-zinc-900/70 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                Criar conta grátis no TMDB
              </a>
            </div>
          </div>
        </section>
      )}

      {hasTmdbKey && featured && <HeroBanner item={featured} />}

      {hasTmdbKey && trendingQuery.isLoading && (
        <div className="h-[380px] w-full animate-pulse rounded-3xl bg-zinc-900 sm:h-[440px]" />
      )}

      {hasTmdbKey && firstError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>
              {firstError instanceof Error
                ? firstError.message
                : 'Erro ao carregar dados do TMDB.'}
            </span>
          </div>
          <button
            type="button"
            onClick={openSettings}
            className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/30"
          >
            Revisar chave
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

      {favorites.length > 0 && !hasTmdbKey && (
        <MediaCarousel
          title="Minha Lista"
          subtitle="Favoritos salvos localmente"
          items={favorites}
        />
      )}

      {hasTmdbKey && (
        <>
          <MediaCarousel
            title="Em alta na semana"
            subtitle="Os títulos mais comentados agora"
            items={trendingQuery.data}
            isLoading={trendingQuery.isLoading}
          />
          <MediaCarousel
            title="Filmes populares"
            items={popularMoviesQuery.data}
            isLoading={popularMoviesQuery.isLoading}
          />
          <MediaCarousel
            title="Séries populares"
            items={popularTvQuery.data}
            isLoading={popularTvQuery.isLoading}
          />
          <MediaCarousel
            title="Mais bem avaliados"
            subtitle="Clássicos e notas altas no TMDB"
            items={topRatedMoviesQuery.data}
            isLoading={topRatedMoviesQuery.isLoading}
          />
        </>
      )}
    </div>
  );
}
