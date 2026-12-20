import { useEffect, useState } from 'react';
import {
  Cast,
  Check,
  Copy,
  ExternalLink,
  Maximize2,
  Play,
  RotateCw,
} from 'lucide-react';

interface PresentationConnectionLike extends EventTarget {
  state: string;
}

interface PresentationWindow extends Window {
  PresentationRequest?: new (urls: string[]) => {
    start(): Promise<PresentationConnectionLike>;
  };
}

interface ScreenOrientationLock {
  lock?(orientation: 'landscape'): Promise<void>;
  unlock?(): void;
}

interface EmbedPlayerProps {
  src: string;
  title: string;
  subtitle?: string;
}

/**
 * Player iframe seguindo exatamente a documentação da BingeAPI:
 * <iframe src="..." width="100%" height="100%" frameborder="0"
 *   allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>
 */
export function EmbedPlayer({ src, title, subtitle }: EmbedPlayerProps) {
  const [copied, setCopied] = useState(false);
  const [castMessage, setCastMessage] = useState('');
  const [playerError, setPlayerError] = useState('');
  const [playerVersion, setPlayerVersion] = useState(0);

  useEffect(() => {
    setPlayerError('');
    const playerOrigin = new URL(src).origin;
    const handlePlayerMessage = (event: MessageEvent<unknown>) => {
      if (
        event.origin !== playerOrigin ||
        typeof event.data !== 'object' ||
        event.data === null
      ) {
        return;
      }

      const message = event.data as Record<string, unknown>;
      if (message.source === 'bingeapi_player' && message.event === 'error') {
        setPlayerError(
          typeof message.info === 'string'
            ? message.info
            : 'O player não conseguiu iniciar a reprodução.',
        );
      }
    };

    window.addEventListener('message', handlePlayerMessage);
    return () => window.removeEventListener('message', handlePlayerMessage);
  }, [src]);

  useEffect(() => {
    let orientationLocked = false;
    const handleFullscreenChange = () => {
      const orientation = (screen as unknown as { orientation?: ScreenOrientationLock })
        .orientation;

      if (document.fullscreenElement && orientation?.lock) {
        void orientation
          .lock('landscape')
          .then(() => {
            orientationLocked = true;
          })
          .catch(() => {
            // iOS Safari e alguns navegadores não permitem travar a orientação.
          });
      } else if (orientationLocked) {
        orientation?.unlock?.();
        orientationLocked = false;
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleCast = async () => {
    const PresentationRequestConstructor = (window as PresentationWindow)
      .PresentationRequest;

    if (!PresentationRequestConstructor) {
      setCastMessage(
        'Transmissão não suportada neste navegador. Tente pelo Chrome em um dispositivo compatível.',
      );
      return;
    }

    setCastMessage('');
    try {
      const castUrl = new URL(src);
      // autoplay=0 exibe apenas a tela de play no dispositivo receptor.
      castUrl.searchParams.set('autoplay', '1');
      await new PresentationRequestConstructor([castUrl.toString()]).start();
      setCastMessage(
        'Player enviado. A TV abre uma sessão separada desde o início; reprodução e controles não são sincronizados.',
      );
    } catch {
      setCastMessage('Não foi possível conectar. Verifique se a TV está disponível.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(src);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard indisponível em contexto não-HTTPS
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/60 shadow-2xl shadow-black/50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 bg-zinc-900/90 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
            <Play className="h-3 w-3 fill-current" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-100">{title}</p>
            {subtitle && (
              <p className="truncate text-xs text-zinc-400">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCast}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-800/70 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-700/80"
            title="Transmitir o player para uma tela compatível"
          >
            <Cast className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Transmitir</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-800/70 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-700/80"
            title="Copiar URL do iframe"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden text-emerald-400 sm:inline">Copiada</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Copiar URL</span>
              </>
            )}
          </button>

          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-800/70 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-700/80"
            title="Abrir player em nova aba"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Abrir</span>
          </a>
        </div>
      </div>

      {castMessage && (
        <p role="status" className="border-t border-zinc-800/80 bg-zinc-950/60 px-4 py-2 text-xs text-zinc-400">
          {castMessage}
        </p>
      )}

      <div className="relative h-[55svh] min-h-[240px] max-h-[560px] w-full bg-black sm:aspect-video sm:h-auto sm:min-h-0 sm:max-h-none">
        <iframe
          key={`${src}-${playerVersion}`}
          src={src}
          width="100%"
          height="100%"
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          title={title}
          className="absolute inset-0 block h-full w-full"
        />
      </div>

      {playerError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-100"
        >
          <div className="min-w-0 flex-1">
            <p className="font-semibold">O player informou um erro: {playerError}</p>
            <p className="mt-1 text-amber-100/70">
              Tente recarregar ou escolher outro servidor nas opções do player.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPlayerError('');
              setPlayerVersion((version) => version + 1);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/30 bg-zinc-900/70 px-3 py-2 font-semibold text-amber-100 transition hover:bg-zinc-800"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Recarregar
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 bg-zinc-950/60 px-4 py-2 text-[11px] text-zinc-400">
        <code className="truncate font-mono text-zinc-400">{src}</code>
        <span className="inline-flex shrink-0 items-center gap-1 text-zinc-500">
          <Maximize2 className="h-3 w-3" />
          BingeAPI • Tela cheia disponível
        </span>
      </div>
    </div>
  );
}
