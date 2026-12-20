import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock, Compass, Trash2 } from 'lucide-react';
import { MediaCard } from '../components/MediaCard';
import { useAppState } from '../context/AppStateContext';

export function MyListPage() {
  const { favorites, history, removeFromHistory, clearHistory } = useAppState();
  const [tab, setTab] = useState<'favorites' | 'history'>('favorites');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Minha Lista
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Salvo localmente neste navegador — sem necessidade de login.
          </p>
        </div>

        <div className="flex rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'favorites'
                ? 'bg-rose-500 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Favoritos ({favorites.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === 'history'
                ? 'bg-rose-500 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Histórico ({history.length})
          </button>
        </div>
      </div>

      {tab === 'favorites' ? (
        favorites.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {favorites.map((item) => (
              <MediaCard key={`${item.mediaType}-${item.id}`} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-12 text-center">
            <Bookmark className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
            <h2 className="text-lg font-semibold text-zinc-200">
              Sua lista ainda está vazia
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Clique no ícone de marcador em qualquer filme ou série para salvar aqui.
            </p>
            <Link
              to="/buscar"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-400"
            >
              <Compass className="h-4 w-4" />
              Explorar catálogo
            </Link>
          </div>
        )
      ) : history.length > 0 ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-rose-500/40 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar todo o histórico
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {history.map((item) => (
              <div key={`${item.mediaType}-${item.id}`} className="relative">
                <MediaCard
                  item={item}
                  badgeText={
                    item.mediaType === 'tv' && item.season && item.episode
                      ? `T${item.season}:E${item.episode}`
                      : undefined
                  }
                  watchUrl={
                    item.mediaType === 'tv' && item.season && item.episode
                      ? `/assistir/tv/${item.id}?s=${item.season}&e=${item.episode}`
                      : `/assistir/${item.mediaType}/${item.id}`
                  }
                />
                <button
                  type="button"
                  onClick={() => removeFromHistory(item.mediaType, item.id)}
                  className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-500 transition hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                  Remover
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-12 text-center">
          <Clock className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
          <h2 className="text-lg font-semibold text-zinc-200">
            Nenhum item no histórico
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Os filmes e episódios que você abrir aparecerão aqui automaticamente.
          </p>
        </div>
      )}
    </div>
  );
}
