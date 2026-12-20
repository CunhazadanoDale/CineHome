import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Film, Link2, Play, Tv } from 'lucide-react';
import { buildEmbedUrl, isValidMediaId } from '../lib/embed';
import { useAppState } from '../context/AppStateContext';
import type { MediaType } from '../types/media';

const QUICK_EXAMPLES: { label: string; mediaType: MediaType; id: string; note: string }[] = [
  { label: 'Filme #1257147', mediaType: 'movie', id: '1257147', note: 'do filme.html' },
  { label: 'Série #156390', mediaType: 'tv', id: '156390', note: 'do index.html' },
  { label: 'Clube da Luta', mediaType: 'movie', id: '550', note: 'TMDB 550' },
  { label: 'IMDB tt0137523', mediaType: 'movie', id: 'tt0137523', note: 'exemplo IMDB' },
];

export function DirectIdPlayerCard() {
  const navigate = useNavigate();
  const { embedBaseUrl } = useAppState();
  const [mediaType, setMediaType] = useState<MediaType>('movie');
  const [id, setId] = useState('');
  const [season, setSeason] = useState('');
  const [episode, setEpisode] = useState('');
  const [error, setError] = useState('');

  const previewUrl = isValidMediaId(id)
    ? buildEmbedUrl({
        baseUrl: embedBaseUrl,
        mediaType,
        id,
        season: mediaType === 'tv' ? season : undefined,
        episode: mediaType === 'tv' ? episode : undefined,
      })
    : buildEmbedUrl({
        baseUrl: embedBaseUrl,
        mediaType,
        id: mediaType === 'movie' ? '1257147' : '156390',
        season: mediaType === 'tv' && season ? season : undefined,
        episode: mediaType === 'tv' && episode ? episode : undefined,
      });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanId = id.trim();
    if (!isValidMediaId(cleanId)) {
      setError('Digite um ID válido do TMDB (ex: 550) ou IMDB (ex: tt0137523).');
      return;
    }
    setError('');
    const params = new URLSearchParams();
    if (mediaType === 'tv' && season.trim() && episode.trim()) {
      params.set('s', season.trim());
      params.set('e', episode.trim());
    }
    const qs = params.toString();
    navigate(`/assistir/${mediaType}/${cleanId}${qs ? `?${qs}` : ''}`);
  };

  return (
    <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-800 text-rose-400">
            <Link2 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-white sm:text-lg">
              Abrir direto por ID (TMDB ou IMDB)
            </h2>
            <p className="text-xs text-zinc-400">
              Funciona mesmo sem chave da API do TMDB configurada.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-12">
        <div className="flex rounded-xl border border-zinc-800 bg-zinc-950 p-1 md:col-span-2">
          <button
            type="button"
            onClick={() => setMediaType('movie')}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition ${
              mediaType === 'movie'
                ? 'bg-rose-500 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            Filme
          </button>
          <button
            type="button"
            onClick={() => setMediaType('tv')}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition ${
              mediaType === 'tv'
                ? 'bg-rose-500 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Tv className="h-3.5 w-3.5" />
            Série
          </button>
        </div>

        <input
          type="text"
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            if (error) setError('');
          }}
          placeholder={
            mediaType === 'movie'
              ? 'ID TMDB (ex: 1257147) ou IMDB (ex: tt0137523)'
              : 'ID TMDB (ex: 156390) ou IMDB'
          }
          className={`rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-rose-500/60 focus:ring-2 focus:ring-rose-500/20 ${
            mediaType === 'tv' ? 'md:col-span-4' : 'md:col-span-8'
          }`}
        />

        {mediaType === 'tv' && (
          <>
            <input
              type="number"
              min="1"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              placeholder="Temp (opc.)"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-rose-500/60 md:col-span-2"
            />
            <input
              type="number"
              min="1"
              value={episode}
              onChange={(e) => setEpisode(e.target.value)}
              placeholder="Ep (opc.)"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-rose-500/60 md:col-span-2"
            />
          </>
        )}

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-400 md:col-span-2"
        >
          <Play className="h-4 w-4 fill-current" />
          Assistir
        </button>
      </form>

      {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-zinc-500">Atalhos:</span>
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={`${ex.mediaType}-${ex.id}`}
              type="button"
              onClick={() => navigate(`/assistir/${ex.mediaType}/${ex.id}`)}
              className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1 text-zinc-300 transition hover:border-rose-500/40 hover:text-white"
              title={ex.note}
            >
              {ex.label}{' '}
              <span className="text-zinc-500">({ex.note})</span>
            </button>
          ))}
        </div>
        <code className="truncate font-mono text-[11px] text-zinc-500">
          {previewUrl}
        </code>
      </div>
    </section>
  );
}
