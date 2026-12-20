import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { DEFAULT_EMBED_BASE_URL } from '../lib/embed';
import { validateTmdbKey } from '../lib/tmdb';

export function SettingsModal() {
  const {
    settingsOpen,
    closeSettings,
    tmdbKey,
    setTmdbKey,
    embedBaseUrl,
    setEmbedBaseUrl,
    clearHistory,
    resetAllData,
    history,
    favorites,
  } = useAppState();

  const [keyDraft, setKeyDraft] = useState(tmdbKey);
  const [embedDraft, setEmbedDraft] = useState(embedBaseUrl);
  const [status, setStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (settingsOpen) {
      setKeyDraft(tmdbKey);
      setEmbedDraft(embedBaseUrl);
      setStatus('idle');
      setFeedback('');
    }
  }, [settingsOpen, tmdbKey, embedBaseUrl]);

  if (!settingsOpen) return null;

  const handleSave = async () => {
    const cleanKey = keyDraft.trim();
    const cleanEmbed = embedDraft.trim() || DEFAULT_EMBED_BASE_URL;

    if (!cleanKey) {
      setTmdbKey('');
      setEmbedBaseUrl(cleanEmbed);
      setStatus('ok');
      setFeedback('Configurações salvas (sem chave do TMDB).');
      return;
    }

    setStatus('testing');
    setFeedback('Testando chave na API do TMDB...');
    try {
      await validateTmdbKey(cleanKey);
      setTmdbKey(cleanKey);
      setEmbedBaseUrl(cleanEmbed);
      setStatus('ok');
      setFeedback('Chave válida! Catálogo pronto para uso.');
    } catch (err) {
      setStatus('error');
      setFeedback(
        err instanceof Error ? err.message : 'Não foi possível validar a chave.',
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={closeSettings}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 id="settings-title" className="text-lg font-bold text-white">
                Configurações
              </h2>
              <p className="text-xs text-zinc-400">
                Tudo fica salvo apenas no seu navegador (localStorage).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSettings}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="tmdb-key"
                className="text-sm font-medium text-zinc-200"
              >
                Chave da API do TMDB (v3 ou Token v4)
              </label>
              <a
                href="https://www.themoviedb.org/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300"
              >
                Pegar grátis no TMDB
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              id="tmdb-key"
              type="password"
              value={keyDraft}
              onChange={(e) => {
                setKeyDraft(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="Cole sua API Key (v3) ou Read Access Token (v4)"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Sua chave nunca é enviada para nenhum servidor além de{' '}
              <code className="text-zinc-400">api.themoviedb.org</code>.
            </p>
          </div>

          <div>
            <label
              htmlFor="embed-url"
              className="mb-1.5 block text-sm font-medium text-zinc-200"
            >
              URL base do player embed
            </label>
            <input
              id="embed-url"
              type="url"
              value={embedDraft}
              onChange={(e) => setEmbedDraft(e.target.value)}
              placeholder={DEFAULT_EMBED_BASE_URL}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Gera <code className="text-zinc-400">/filme/{'{id}'}</code> e{' '}
              <code className="text-zinc-400">
                /serie/{'{id}'}/{'{season}'}/{'{episode}'}
              </code>
              .
            </p>
          </div>

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                status === 'ok'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : status === 'error'
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                    : 'border-zinc-700 bg-zinc-800/60 text-zinc-300'
              }`}
            >
              {status === 'testing' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {status === 'ok' && <CheckCircle2 className="h-3.5 w-3.5" />}
              <span>{feedback}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeSettings}
              className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={status === 'testing'}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:opacity-60"
            >
              {status === 'testing' && <Loader2 className="h-4 w-4 animate-spin" />}
              Salvar e testar
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-zinc-800 pt-4">
          <p className="mb-2.5 text-xs font-medium text-zinc-400">
            Dados locais: {favorites.length} favorito(s) • {history.length} no histórico
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                clearHistory();
                setStatus('ok');
                setFeedback('Histórico limpo.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar histórico
            </button>
            <button
              type="button"
              onClick={() => {
                resetAllData();
                setKeyDraft('');
                setEmbedDraft(DEFAULT_EMBED_BASE_URL);
                setStatus('ok');
                setFeedback('Todos os dados locais foram redefinidos.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Resetar tudo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
