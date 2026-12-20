import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  DEFAULT_EMBED_BASE_URL,
  DEFAULT_PLAYER_OPTIONS,
  type BingePlayerOptions,
} from '../lib/embed';
import { validateTmdbKey } from '../lib/tmdb';

export function SettingsModal() {
  const {
    settingsOpen,
    closeSettings,
    tmdbKey,
    setTmdbKey,
    embedBaseUrl,
    setEmbedBaseUrl,
    playerOptions,
    setPlayerOptions,
    clearHistory,
    resetAllData,
    history,
    favorites,
  } = useAppState();

  const [keyDraft, setKeyDraft] = useState(tmdbKey);
  const [embedDraft, setEmbedDraft] = useState(embedBaseUrl);
  const [optionsDraft, setOptionsDraft] = useState<BingePlayerOptions>(playerOptions);
  const [status, setStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (settingsOpen) {
      setKeyDraft(tmdbKey);
      setEmbedDraft(embedBaseUrl);
      setOptionsDraft(playerOptions);
      setStatus('idle');
      setFeedback('');
    }
  }, [settingsOpen, tmdbKey, embedBaseUrl, playerOptions]);

  if (!settingsOpen) return null;

  const handleSave = async () => {
    const cleanKey = keyDraft.trim();
    const cleanEmbed = embedDraft.trim() || DEFAULT_EMBED_BASE_URL;

    if (!cleanKey) {
      setTmdbKey('');
      setEmbedBaseUrl(cleanEmbed);
      setPlayerOptions(optionsDraft);
      setStatus('ok');
      setFeedback('Configurações salvas! Usando catálogo IMDb/Cinemeta (sem chave).');
      return;
    }

    setStatus('testing');
    setFeedback('Testando chave opcional na API do TMDB...');
    try {
      await validateTmdbKey(cleanKey);
      setTmdbKey(cleanKey);
      setEmbedBaseUrl(cleanEmbed);
      setPlayerOptions(optionsDraft);
      setStatus('ok');
      setFeedback('Salvo! Chave TMDB válida — catálogo em pt-BR ativado.');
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
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <h2 id="settings-title" className="text-lg font-bold text-white">
                Configurações
              </h2>
              <p className="text-xs text-zinc-400">
                Catálogo IMDb ativo sem chave • Tudo salvo localmente.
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

        <div className="space-y-5">
          {/* Seção BingeAPI */}
          <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Player BingeAPI
              </h3>
              <a
                href="https://bingeapi.com/docs/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-400 hover:text-rose-300"
              >
                Docs
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div>
              <label
                htmlFor="embed-url"
                className="mb-1 block text-xs font-medium text-zinc-300"
              >
                URL base
              </label>
              <input
                id="embed-url"
                type="url"
                value={embedDraft}
                onChange={(e) => setEmbedDraft(e.target.value)}
                placeholder={DEFAULT_EMBED_BASE_URL}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Gera <code className="text-zinc-400">/embed/movie/{'{id}'}</code> e{' '}
                <code className="text-zinc-400">
                  /embed/tv/{'{id}'}/{'{season}'}/{'{episode}'}
                </code>
                .
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sub-lang"
                  className="mb-1 block text-xs font-medium text-zinc-300"
                >
                  Legenda preferida
                </label>
                <select
                  id="sub-lang"
                  value={optionsDraft.subLang || ''}
                  onChange={(e) =>
                    setOptionsDraft((prev) => ({ ...prev, subLang: e.target.value }))
                  }
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-rose-500"
                >
                  <option value="pob">Português BR (pob)</option>
                  <option value="por">Português PT (por)</option>
                  <option value="eng">Inglês (eng)</option>
                  <option value="spa">Espanhol (spa)</option>
                  <option value="">Desligada</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="player-color"
                  className="mb-1 block text-xs font-medium text-zinc-300"
                >
                  Cor do player
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-2.5 py-1.5">
                  <input
                    id="player-color"
                    type="color"
                    value={`#${(optionsDraft.color || 'f43f5e').replace(/^#/, '')}`}
                    onChange={(e) =>
                      setOptionsDraft((prev) => ({
                        ...prev,
                        color: e.target.value.replace(/^#/, ''),
                      }))
                    }
                    className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs text-zinc-300">
                    #{(optionsDraft.color || 'f43f5e').replace(/^#/, '')}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="binge-servers"
                className="mb-1 block text-xs font-medium text-zinc-300"
              >
                Ordem de servidores{' '}
                <span className="font-normal text-zinc-500">(opcional)</span>
              </label>
              <input
                id="binge-servers"
                type="text"
                value={optionsDraft.servers || ''}
                onChange={(e) =>
                  setOptionsDraft((prev) => ({ ...prev, servers: e.target.value }))
                }
                placeholder="Ex: 95,87,80,84 (vazio = padrão BingeAPI)"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-rose-500"
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Servidor <code className="text-zinc-400">95</code> (Regulus) tem multi áudio
                + legendas; <code className="text-zinc-400">87</code>/<code className="text-zinc-400">80</code>/<code className="text-zinc-400">84</code> têm legendas embutidas.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-zinc-300">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(optionsDraft.subOs)}
                  onChange={(e) =>
                    setOptionsDraft((prev) => ({
                      ...prev,
                      subOs: e.target.checked,
                    }))
                  }
                  className="accent-rose-500"
                />
                Fallback OpenSubtitles (sub_os=1)
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(optionsDraft.autoplay)}
                  onChange={(e) =>
                    setOptionsDraft((prev) => ({
                      ...prev,
                      autoplay: e.target.checked,
                    }))
                  }
                  className="accent-rose-500"
                />
                Autoplay inicial
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={optionsDraft.autoNext !== false}
                  onChange={(e) =>
                    setOptionsDraft((prev) => ({
                      ...prev,
                      autoNext: e.target.checked,
                    }))
                  }
                  className="accent-rose-500"
                />
                Auto próximo ep.
              </label>
            </div>
          </div>

          {/* Seção TMDB opcional */}
          <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/30 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="tmdb-key"
                className="text-sm font-medium text-zinc-200"
              >
                Chave TMDB{' '}
                <span className="text-xs font-normal text-zinc-500">(opcional)</span>
              </label>
              <a
                href="https://www.themoviedb.org/settings/api"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300"
              >
                TMDB API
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
              placeholder="Deixe em branco para usar IMDb/Cinemeta grátis"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
            <p className="text-[11px] text-zinc-500">
              Sem chave, o app usa automaticamente o catálogo público{' '}
              <code className="text-zinc-400">v3-cinemeta.strem.io</code> (IDs IMDb,
              capas, sinopses e episódios). Se um dia adicionar uma chave TMDB, os
              títulos e sinopses passam a vir em português (pt-BR).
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

          <div className="flex items-center justify-end gap-2 pt-1">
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
              Salvar
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-zinc-800 pt-4">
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
                setOptionsDraft(DEFAULT_PLAYER_OPTIONS);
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
