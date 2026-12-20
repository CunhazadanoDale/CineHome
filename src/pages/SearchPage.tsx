import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Search,
  Tv,
} from 'lucide-react';
import { MediaCard, MediaCardSkeleton } from '../components/MediaCard';
import { useAppState } from '../context/AppStateContext';
import {
  CINEMETA_GENRES,
  GENRE_LABELS_PT,
  getCinemetaCatalog,
  searchCinemeta,
} from '../lib/cinemeta';
import {
  discoverByGenre,
  getGenres,
  searchMulti,
} from '../lib/tmdb';
import type { MediaType } from '../types/media';

const CINEMETA_PAGE_SIZE = 20;

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tmdbKey, hasTmdbKey } = useAppState();

  const initialQuery = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [browseType, setBrowseType] = useState<MediaType>('movie');
  const [selectedTmdbGenre, setSelectedTmdbGenre] = useState<number | null>(null);
  const [selectedCinemetaGenre, setSelectedCinemetaGenre] = useState<string | null>(
    null,
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setInputValue(q);
    setDebouncedQuery(q);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(inputValue.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [inputValue]);

  // --- Cinemeta (padrão, sem API key, retorna IDs IMDb) ---
  const cinemetaSearchQuery = useQuery({
    queryKey: ['cinemeta-search', debouncedQuery],
    queryFn: () => searchCinemeta(debouncedQuery, 'all'),
    enabled: !hasTmdbKey && debouncedQuery.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  const cinemetaDiscoverQuery = useQuery({
    queryKey: ['cinemeta-discover', browseType, selectedCinemetaGenre, page],
    queryFn: () =>
      getCinemetaCatalog(browseType, 'top', {
        genre: selectedCinemetaGenre,
        skip: (page - 1) * CINEMETA_PAGE_SIZE,
      }),
    enabled: !hasTmdbKey && debouncedQuery.length === 0,
    staleTime: 1000 * 60 * 10,
  });

  // --- TMDB (opcional, se o usuário informou chave nas configurações) ---
  const tmdbGenresQuery = useQuery({
    queryKey: ['genres', browseType, tmdbKey],
    queryFn: () => getGenres(tmdbKey, browseType),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 60,
  });

  const tmdbSearchQuery = useQuery({
    queryKey: ['search', debouncedQuery, page, tmdbKey],
    queryFn: () => searchMulti(tmdbKey, debouncedQuery, page),
    enabled: hasTmdbKey && debouncedQuery.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  const tmdbDiscoverQuery = useQuery({
    queryKey: ['discover', browseType, selectedTmdbGenre, page, tmdbKey],
    queryFn: () =>
      discoverByGenre(tmdbKey, browseType, selectedTmdbGenre, page),
    enabled: hasTmdbKey && debouncedQuery.length === 0,
    staleTime: 1000 * 60 * 5,
  });

  const isLoading = hasTmdbKey
    ? debouncedQuery
      ? tmdbSearchQuery.isLoading
      : tmdbDiscoverQuery.isLoading
    : debouncedQuery
      ? cinemetaSearchQuery.isLoading
      : cinemetaDiscoverQuery.isLoading;

  const error = hasTmdbKey
    ? debouncedQuery
      ? tmdbSearchQuery.error
      : tmdbDiscoverQuery.error
    : debouncedQuery
      ? cinemetaSearchQuery.error
      : cinemetaDiscoverQuery.error;

  const items = hasTmdbKey
    ? (debouncedQuery ? tmdbSearchQuery.data?.items : tmdbDiscoverQuery.data?.items) ||
      []
    : debouncedQuery
      ? cinemetaSearchQuery.data || []
      : (cinemetaDiscoverQuery.data || []).slice(0, CINEMETA_PAGE_SIZE);

  const totalPages = hasTmdbKey
    ? (debouncedQuery
        ? tmdbSearchQuery.data?.totalPages
        : tmdbDiscoverQuery.data?.totalPages) || 1
    : debouncedQuery
      ? 1
      : 10;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Explorar catálogo
            </h1>
            <p className="mt-0.5 text-xs text-zinc-400">
              {hasTmdbKey
                ? 'Buscando via TMDB (pt-BR)'
                : 'Buscando IDs IMDb via Cinemeta — grátis e sem chave API'}
            </p>
          </div>
        </div>

        <div className="relative max-w-2xl">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={inputValue}
            onChange={(e) => {
              const val = e.target.value;
              setInputValue(val);
              if (val.trim()) {
                setSearchParams({ q: val }, { replace: true });
              } else {
                setSearchParams({}, { replace: true });
              }
            }}
            placeholder="Digite o nome de um filme ou série (ex: Inception, Breaking Bad)..."
            className="w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-3.5 pr-4 pl-12 text-base text-white placeholder-zinc-500 outline-none transition focus:border-rose-500/60 focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        {!debouncedQuery && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBrowseType('movie');
                  setSelectedTmdbGenre(null);
                  setSelectedCinemetaGenre(null);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  browseType === 'movie'
                    ? 'bg-rose-500 text-white'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <Film className="h-4 w-4" />
                Filmes
              </button>
              <button
                type="button"
                onClick={() => {
                  setBrowseType('tv');
                  setSelectedTmdbGenre(null);
                  setSelectedCinemetaGenre(null);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  browseType === 'tv'
                    ? 'bg-rose-500 text-white'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <Tv className="h-4 w-4" />
                Séries
              </button>
            </div>

            {hasTmdbKey && tmdbGenresQuery.data && tmdbGenresQuery.data.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTmdbGenre(null);
                    setPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    selectedTmdbGenre === null
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  Todos
                </button>
                {tmdbGenresQuery.data.map((genre) => (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => {
                      setSelectedTmdbGenre(genre.id);
                      setPage(1);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      selectedTmdbGenre === genre.id
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            )}

            {!hasTmdbKey && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCinemetaGenre(null);
                    setPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    selectedCinemetaGenre === null
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  Todos
                </button>
                {CINEMETA_GENRES.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => {
                      setSelectedCinemetaGenre(genre);
                      setPage(1);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      selectedCinemetaGenre === genre
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {GENRE_LABELS_PT[genre] || genre}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {debouncedQuery && (
        <p className="text-sm text-zinc-400">
          Resultados para{' '}
          <span className="font-semibold text-white">"{debouncedQuery}"</span>
        </p>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error instanceof Error ? error.message : 'Erro ao carregar resultados.'}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {isLoading
          ? Array.from({ length: 15 }).map((_, i) => <MediaCardSkeleton key={i} />)
          : items.map((item) => (
              <MediaCard key={`${item.mediaType}-${item.id}`} item={item} />
            ))}
      </div>

      {!isLoading && items.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-10 text-center text-sm text-zinc-400">
          Nenhum título encontrado. Tente o título original em inglês ou outro gênero.
        </div>
      )}

      {totalPages > 1 && items.length > 0 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>
          <span className="text-sm text-zinc-400">
            Página <strong className="text-white">{page}</strong>
            {hasTmdbKey ? ` de ${totalPages}` : ''}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-40"
          >
            Próxima
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
