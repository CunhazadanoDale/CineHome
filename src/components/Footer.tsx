import { Film } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-800/70 bg-zinc-950/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-zinc-400">
          <Film className="h-4 w-4 text-rose-500" />
          <span className="font-semibold text-zinc-200">CineHome</span>
          <span>— Uso pessoal &amp; projeto de portfólio</span>
        </div>
        <p className="text-center sm:text-right">
          Catálogo IMDb via{' '}
          <a
            href="https://v3-cinemeta.strem.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-300 underline decoration-zinc-700 underline-offset-2 hover:text-white"
          >
            Cinemeta
          </a>{' '}
          (sem chave API) • Player via{' '}
          <a
            href="https://bingeapi.com/docs/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-300 underline decoration-zinc-700 underline-offset-2 hover:text-white"
          >
            BingeAPI
          </a>
          . Este app não hospeda arquivos de mídia.
        </p>
      </div>
    </footer>
  );
}
