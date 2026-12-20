import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  KeyRound,
  Search,
  Tv,
} from 'lucide-react';
import { MediaCard, MediaCardSkeleton } from '../components/MediaCard';
import { useAppState } from '../context/AppStateContext';
import {
  discoverByGenre,
  getGenres,
  searchMulti,
} from '../lib/tmdb';
import type { MediaType } from '../types/media';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tmdbKey, hasTmdbKey, openSettings } = useAppState();

  const initialQuery = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [browseType, setBrowseType] = useState<MediaType>('movie');
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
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

  const genresQuery = useQuery({
    queryKey: ['genres', browseType, tmdbKey],
    queryFn: () => getGenres(tmdbKey, browseType),
    enabled: hasTmdbKey,
    staleTime: 1000 * 60 * 60,
  });

  const searchQuery = useQuery({
    queryKey: ['search', debouncedQuery, page, tmdbKey],
    queryFn: () => searchMulti(tmdbKey, debouncedQuery, page),
    enabled: hasTmdbKey && debouncedQuery.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  const discoverQuery = useQuery({
    queryKey: ['discover', browseType, selectedGenre, page, tmdbKey],
    queryFn: () =>
      discoverByGenre(tmdbKey, browseType, selectedGenre, page),
    enabled: hasTmdbKey && debouncedQuery.length === 0,
    staleTime: 1000 * 60 * 5,
  });

  const activeQuery =
    debouncedQuery.length > 0 ? searchQuery : discoverQuery;

  const items = activeQuery.data?.items || [];
  const totalPages = activeQuery.data?.totalPages || 1;

  if (!hasTmdbKey) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
          <KeyRound className="h-6 w-6" />
        </span>
        <h1 className="text-2xl font-bold text-white">
          Configure sua chave do TMDB
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Para pesquisar por nome e explorar por gênero, adicione uma chave gratuita da
          API do TMDB nas configurações.
        </p>
        <button
          type="button"
          onClick={openSettings}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-400"
        >
          <KeyRound className="h-4 w-4" />
          Abrir Configurações
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Explorar catálogo
        </h1>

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
            placeholder="Digite o nome de um filme ou série..."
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
                  setSelectedGenre(null);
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
                  setSelectedGenre(null);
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

            {genresQuery.data && genresQuery.data.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGenre(null);
                    setPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    selectedGenre === null
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  Todos
                </button>
                {genresQuery.data.map((genre) => (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => {
                      setSelectedGenre(genre.id);
                      setPage(1);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      selectedGenre === genre.id
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {genre.name}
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

      {activeQuery.isError && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {activeQuery.error instanceof Error
            ? activeQuery.error.message
            : 'Erro ao carregar resultados.'}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {activeQuery.isLoading
          ? Array.from({ length: 15 }).map((_, i) => <MediaCardSkeleton key={i} />)
          : items.map((item) => (
              <MediaCard key={`${item.mediaType}-${item.id}`} item={item} />
            ))}
      </div>

      {!activeQuery.isLoading && items.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-10 text-center text-sm text-zinc-400">
          Nenhum título encontrado. Tente outro termo de busca ou gênero.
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
            Página <strong className="text-white">{page}</strong> de {totalPages}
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
