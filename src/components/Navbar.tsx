import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Compass,
  Film,
  Home,
  Menu,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export function Navbar() {
  const navigate = useNavigate();
  const { hasTmdbKey, openSettings, favorites } = useAppState();
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate('/buscar');
      return;
    }
    navigate(`/buscar?q=${encodeURIComponent(trimmed)}`);
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? 'bg-zinc-800 text-white'
        : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/70 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white transition hover:opacity-90"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 shadow-lg shadow-rose-500/25">
              <Film className="h-5 w-5 text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Cine<span className="text-rose-400">Home</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              <Home className="h-4 w-4" />
              Início
            </NavLink>
            <NavLink to="/buscar" className={navLinkClass}>
              <Compass className="h-4 w-4" />
              Explorar
            </NavLink>
            <NavLink to="/minha-lista" className={navLinkClass}>
              <Bookmark className="h-4 w-4" />
              Minha Lista
              {favorites.length > 0 && (
                <span className="ml-0.5 rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                  {favorites.length}
                </span>
              )}
            </NavLink>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2.5">
          <form
            onSubmit={handleSubmit}
            className="relative hidden w-full max-w-xs sm:block lg:max-w-sm"
          >
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar filmes, séries..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-rose-500/60 focus:ring-2 focus:ring-rose-500/20"
            />
          </form>

          <button
            type="button"
            onClick={openSettings}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
              hasTmdbKey
                ? 'border-zinc-800 bg-zinc-900 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
            }`}
            title="Configurações da API do TMDB e player"
          >
            <Settings className="h-4 w-4" />
            <span className="hidden lg:inline">
              {hasTmdbKey ? 'Configurar' : 'Adicionar chave TMDB'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 md:hidden"
            aria-label="Menu"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-zinc-800/70 bg-zinc-950 px-4 py-3 md:hidden">
          <form onSubmit={handleSubmit} className="relative mb-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar filmes, séries..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-rose-500/60"
            />
          </form>
          <div className="flex flex-col gap-1">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Home className="h-4 w-4" />
              Início
            </NavLink>
            <NavLink
              to="/buscar"
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Compass className="h-4 w-4" />
              Explorar
            </NavLink>
            <NavLink
              to="/minha-lista"
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Bookmark className="h-4 w-4" />
              Minha Lista ({favorites.length})
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
