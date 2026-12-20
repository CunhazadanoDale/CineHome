import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_EMBED_BASE_URL,
  DEFAULT_PLAYER_OPTIONS,
  normalizeEmbedBaseUrl,
  type BingePlayerOptions,
} from '../lib/embed';
import type { MediaItemSummary, MediaType, WatchHistoryItem } from '../types/media';

const STORAGE_KEYS = {
  tmdbKey: 'cinehome.tmdb_key',
  embedBaseUrl: 'cinehome.embed_base_url',
  playerOptions: 'cinehome.player_options',
  favorites: 'cinehome.favorites',
  history: 'cinehome.history',
} as const;

const MAX_HISTORY_ITEMS = 40;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

interface AppStateContextValue {
  tmdbKey: string;
  hasTmdbKey: boolean;
  setTmdbKey: (key: string) => void;
  embedBaseUrl: string;
  setEmbedBaseUrl: (url: string) => void;
  playerOptions: BingePlayerOptions;
  setPlayerOptions: (options: BingePlayerOptions) => void;
  favorites: MediaItemSummary[];
  isFavorite: (mediaType: MediaType, id: string | number) => boolean;
  toggleFavorite: (item: MediaItemSummary) => void;
  history: WatchHistoryItem[];
  getHistoryEntry: (
    mediaType: MediaType,
    id: string | number,
  ) => WatchHistoryItem | undefined;
  recordWatch: (item: Omit<WatchHistoryItem, 'updatedAt'>) => void;
  removeFromHistory: (mediaType: MediaType, id: string | number) => void;
  clearHistory: () => void;
  resetAllData: () => void;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [tmdbKey, setTmdbKeyState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.tmdbKey);
      if (stored !== null) return JSON.parse(stored) as string;
    } catch {
      // ignore
    }
    return import.meta.env.VITE_TMDB_API_KEY || '';
  });

  const [embedBaseUrl, setEmbedBaseUrlState] = useState<string>(() => {
    const stored = readStorage<string>(STORAGE_KEYS.embedBaseUrl, '');
    // Migra automaticamente do antigo myembed.biz (offline) para bingeapi.st
    if (!stored || stored.includes('myembed.biz')) {
      return DEFAULT_EMBED_BASE_URL;
    }
    return normalizeEmbedBaseUrl(stored);
  });

  const [playerOptions, setPlayerOptionsState] = useState<BingePlayerOptions>(() => {
    const stored = readStorage<
      Partial<BingePlayerOptions> & { subFallback?: boolean }
    >(STORAGE_KEYS.playerOptions, {});
    const { subFallback, ...rest } = stored;
    const migrated: BingePlayerOptions = {
      ...DEFAULT_PLAYER_OPTIONS,
      ...rest,
    };
    // Migra parâmetro antigo sub_fallback -> sub_os e padrão por -> pob (PT-BR)
    if (rest.subOs === undefined && subFallback !== undefined) {
      migrated.subOs = subFallback;
    }
    if (rest.subLang === 'por') {
      migrated.subLang = 'pob';
    }
    return migrated;
  });

  const [favorites, setFavorites] = useState<MediaItemSummary[]>(() =>
    readStorage<MediaItemSummary[]>(STORAGE_KEYS.favorites, []),
  );

  const [history, setHistory] = useState<WatchHistoryItem[]>(() =>
    readStorage<WatchHistoryItem[]>(STORAGE_KEYS.history, []),
  );

  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.tmdbKey, tmdbKey);
  }, [tmdbKey]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.embedBaseUrl, embedBaseUrl);
  }, [embedBaseUrl]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.playerOptions, playerOptions);
  }, [playerOptions]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.history, history);
  }, [history]);

  const setTmdbKey = useCallback((key: string) => {
    setTmdbKeyState(key.trim());
  }, []);

  const setEmbedBaseUrl = useCallback((url: string) => {
    setEmbedBaseUrlState(normalizeEmbedBaseUrl(url));
  }, []);

  const setPlayerOptions = useCallback((options: BingePlayerOptions) => {
    setPlayerOptionsState(options);
  }, []);

  const isFavorite = useCallback(
    (mediaType: MediaType, id: string | number) =>
      favorites.some(
        (f) => f.mediaType === mediaType && String(f.id) === String(id),
      ),
    [favorites],
  );

  const toggleFavorite = useCallback((item: MediaItemSummary) => {
    setFavorites((prev) => {
      const exists = prev.some(
        (f) => f.mediaType === item.mediaType && String(f.id) === String(item.id),
      );
      if (exists) {
        return prev.filter(
          (f) =>
            !(f.mediaType === item.mediaType && String(f.id) === String(item.id)),
        );
      }
      return [item, ...prev];
    });
  }, []);

  const getHistoryEntry = useCallback(
    (mediaType: MediaType, id: string | number) =>
      history.find(
        (h) => h.mediaType === mediaType && String(h.id) === String(id),
      ),
    [history],
  );

  const recordWatch = useCallback(
    (item: Omit<WatchHistoryItem, 'updatedAt'>) => {
      const entry: WatchHistoryItem = { ...item, updatedAt: Date.now() };
      setHistory((prev) => {
        const filtered = prev.filter(
          (h) =>
            !(h.mediaType === item.mediaType && String(h.id) === String(item.id)),
        );
        return [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      });
    },
    [],
  );

  const removeFromHistory = useCallback(
    (mediaType: MediaType, id: string | number) => {
      setHistory((prev) =>
        prev.filter(
          (h) =>
            !(h.mediaType === mediaType && String(h.id) === String(id)),
        ),
      );
    },
    [],
  );

  const clearHistory = useCallback(() => setHistory([]), []);

  const resetAllData = useCallback(() => {
    setTmdbKeyState('');
    setEmbedBaseUrlState(DEFAULT_EMBED_BASE_URL);
    setPlayerOptionsState(DEFAULT_PLAYER_OPTIONS);
    setFavorites([]);
    setHistory([]);
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  }, []);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      tmdbKey,
      hasTmdbKey: Boolean(tmdbKey.trim()),
      setTmdbKey,
      embedBaseUrl,
      setEmbedBaseUrl,
      playerOptions,
      setPlayerOptions,
      favorites,
      isFavorite,
      toggleFavorite,
      history,
      getHistoryEntry,
      recordWatch,
      removeFromHistory,
      clearHistory,
      resetAllData,
      settingsOpen,
      openSettings,
      closeSettings,
    }),
    [
      tmdbKey,
      setTmdbKey,
      embedBaseUrl,
      setEmbedBaseUrl,
      playerOptions,
      setPlayerOptions,
      favorites,
      isFavorite,
      toggleFavorite,
      history,
      getHistoryEntry,
      recordWatch,
      removeFromHistory,
      clearHistory,
      resetAllData,
      settingsOpen,
      openSettings,
      closeSettings,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState precisa estar dentro de AppStateProvider.');
  }
  return ctx;
}
