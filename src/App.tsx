import { HashRouter, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SettingsModal } from './components/SettingsModal';
import { AppStateProvider } from './context/AppStateContext';
import { HomePage } from './pages/HomePage';
import { MyListPage } from './pages/MyListPage';
import { SearchPage } from './pages/SearchPage';
import { WatchPage } from './pages/WatchPage';

export function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
          <Navbar />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/buscar" element={<SearchPage />} />
              <Route path="/minha-lista" element={<MyListPage />} />
              <Route path="/assistir/:type/:id" element={<WatchPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
          <SettingsModal />
        </div>
      </HashRouter>
    </AppStateProvider>
  );
}

export default App;
