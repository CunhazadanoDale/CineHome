import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-800/70 bg-zinc-950/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-zinc-400 sm:justify-start">
          <BrandLogo className="h-6 w-auto text-zinc-100" />
          <span className="text-zinc-500">— Uso pessoal &amp; projeto de portfólio</span>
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
