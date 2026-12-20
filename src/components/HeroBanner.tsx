import { Link } from 'react-router-dom';
import { Bookmark, Info, Play, Star } from 'lucide-react';
import { tmdbImageUrl } from '../lib/tmdb';
import { useAppState } from '../context/AppStateContext';
import type { MediaItemSummary } from '../types/media';

interface HeroBannerProps {
  item: MediaItemSummary;
}

export function HeroBanner({ item }: HeroBannerProps) {
  const { isFavorite, toggleFavorite } = useAppState();
  const favored = isFavorite(item.mediaType, item.id);
  const backdrop =
    item.backdropUrl ||
    item.posterUrl ||
    tmdbImageUrl(item.backdropPath || item.posterPath, 'w1280');
  const year = item.releaseDate ? item.releaseDate.slice(0, 4) : null;
  const href = `/assistir/${item.mediaType}/${item.id}`;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-900">
      {backdrop && (
        <img
          src={backdrop}
          alt={item.title}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/30" />

      <div className="relative z-10 flex min-h-[380px] max-w-2xl flex-col justify-end p-6 sm:min-h-[440px] sm:p-10">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-rose-500/20 px-3 py-1 text-rose-300 ring-1 ring-rose-500/30">
            Em destaque
          </span>
          <span className="rounded-full bg-zinc-900/80 px-3 py-1 text-zinc-200 ring-1 ring-zinc-700">
            {item.mediaType === 'tv' ? 'Série' : 'Filme'}
          </span>
          {year && (
            <span className="rounded-full bg-zinc-900/80 px-3 py-1 text-zinc-300 ring-1 ring-zinc-700">
              {year}
            </span>
          )}
          {typeof item.voteAverage === 'number' && item.voteAverage > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900/80 px-3 py-1 text-amber-300 ring-1 ring-zinc-700">
              <Star className="h-3.5 w-3.5 fill-current" />
              {item.voteAverage.toFixed(1)}
            </span>
          )}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          {item.title}
        </h1>

        {item.overview && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {item.overview}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to={href}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-400"
          >
            <Play className="h-4 w-4 fill-current" />
            Assistir agora
          </Link>

          <button
            type="button"
            onClick={() => toggleFavorite(item)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold backdrop-blur-sm transition ${
              favored
                ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                : 'border-zinc-700 bg-zinc-900/80 text-zinc-100 hover:bg-zinc-800'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${favored ? 'fill-current' : ''}`} />
            {favored ? 'Salvo na lista' : 'Minha Lista'}
          </button>

          <Link
            to={href}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:text-white"
          >
            <Info className="h-4 w-4" />
            Detalhes
          </Link>
        </div>
      </div>
    </section>
  );
}
