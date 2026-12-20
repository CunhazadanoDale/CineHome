import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaCard, MediaCardSkeleton } from './MediaCard';
import type { MediaItemSummary } from '../types/media';

interface MediaCarouselProps {
  title: string;
  subtitle?: string;
  items?: MediaItemSummary[];
  isLoading?: boolean;
  getBadgeText?: (item: MediaItemSummary) => string | undefined;
  getWatchUrl?: (item: MediaItemSummary) => string | undefined;
}

export function MediaCarousel({
  title,
  subtitle,
  items = [],
  isLoading = false,
  getBadgeText,
  getWatchUrl,
}: MediaCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = Math.max(el.clientWidth * 0.8, 320);
    el.scrollBy({
      left: direction === 'left' ? -offset : offset,
      behavior: 'smooth',
    });
  };

  if (!isLoading && items.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-sm text-zinc-400">{subtitle}</p>
          )}
        </div>
        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
            aria-label="Rolar para a esquerda"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
            aria-label="Rolar para a direita"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
      >
        {isLoading
          ? Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="w-36 shrink-0 snap-start sm:w-44 md:w-48"
              >
                <MediaCardSkeleton />
              </div>
            ))
          : items.map((item) => (
              <div
                key={`${item.mediaType}-${item.id}`}
                className="w-36 shrink-0 snap-start sm:w-44 md:w-48"
              >
                <MediaCard
                  item={item}
                  badgeText={getBadgeText?.(item)}
                  watchUrl={getWatchUrl?.(item)}
                />
              </div>
            ))}
      </div>
    </section>
  );
}
