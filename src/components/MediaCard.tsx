import { Link } from 'react-router-dom';
import { Bookmark, Film, Play, Star, Tv } from 'lucide-react';
import { tmdbImageUrl } from '../lib/tmdb';
import { useAppState } from '../context/AppStateContext';
import type { MediaItemSummary } from '../types/media';

interface MediaCardProps {
  item: MediaItemSummary;
  badgeText?: string;
  watchUrl?: string;
}

export function MediaCard({ item, badgeText, watchUrl }: MediaCardProps) {
  const { isFavorite, toggleFavorite } = useAppState();
  const favored = isFavorite(item.mediaType, item.id);
  const poster = item.posterUrl || tmdbImageUrl(item.posterPath, 'w342');
  const year = item.releaseDate ? item.releaseDate.slice(0, 4) : null;
  const href = watchUrl || `/assistir/${item.mediaType}/${item.id}`;

  return (
    <div className="group relative flex flex-col">
      <Link
        to={href}
        className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900 transition duration-300 group-hover:border-rose-500/50 group-hover:shadow-xl group-hover:shadow-black/60"
      >
        {poster ? (
          <img
            src={poster}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-900 to-zinc-800 p-4 text-center text-zinc-500">
            {item.mediaType === 'tv' ? (
              <Tv className="h-9 w-9" />
            ) : (
              <Film className="h-9 w-9" />
            )}
            <span className="line-clamp-2 text-xs font-medium text-zinc-400">
              {item.title}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-300 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-500/40 transition group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>

        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-200 backdrop-blur-sm">
            {item.mediaType === 'tv' ? 'Série' : 'Filme'}
          </span>
          {badgeText && (
            <span className="inline-flex items-center rounded-md bg-rose-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
              {badgeText}
            </span>
          )}
        </div>

        {typeof item.voteAverage === 'number' && item.voteAverage > 0 && (
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
            <Star className="h-3 w-3 fill-current" />
            {item.voteAverage.toFixed(1)}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(item);
        }}
        className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-sm transition ${
          favored
            ? 'bg-rose-500 text-white opacity-100'
            : 'bg-black/65 text-zinc-200 opacity-0 hover:bg-black/90 group-hover:opacity-100'
        }`}
        title={favored ? 'Remover da Minha Lista' : 'Salvar na Minha Lista'}
        aria-label={favored ? 'Remover da Minha Lista' : 'Salvar na Minha Lista'}
      >
        <Bookmark className={`h-3.5 w-3.5 ${favored ? 'fill-current' : ''}`} />
      </button>

      <Link to={href} className="mt-2.5 min-w-0">
        <h3 className="truncate text-sm font-semibold text-zinc-100 transition group-hover:text-rose-400">
          {item.title}
        </h3>
        <p className="text-xs text-zinc-500">
          {year || `ID ${item.id}`}
        </p>
      </Link>
    </div>
  );
}

export function MediaCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="aspect-[2/3] w-full animate-pulse rounded-xl bg-zinc-800/70" />
      <div className="mt-2.5 h-4 w-3/4 animate-pulse rounded bg-zinc-800/70" />
      <div className="mt-1.5 h-3 w-1/3 animate-pulse rounded bg-zinc-800/50" />
    </div>
  );
}
