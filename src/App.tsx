import { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SoundProvider } from './context/SoundContext';
import { ProgressProvider } from './context/ProgressContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';

const GamePage = lazy(() =>
  import('./pages/GamePage').then((m) => ({ default: m.GamePage }))
);
const LabPage = lazy(() =>
  import('./pages/LabPage').then((m) => ({ default: m.LabPage }))
);

export default function App() {
  return (
    <ThemeProvider>
      <SoundProvider>
        <ProgressProvider>
          <HashRouter>
            <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
              <Navbar />
              <main className="flex-1">
                <Suspense
                  fallback={
                    <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
                      Loading…
                    </div>
                  }
                >
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/game/:gameId" element={<GamePage />} />
                    <Route path="/lab" element={<LabPage />} />
                  </Routes>
                </Suspense>
              </main>
              <footer className="border-t border-[var(--border)] py-5 text-center text-xs text-[var(--ink-muted)]">
                Winning Ways Interactive Atlas · All 4 Volumes &amp; 25 Chapters of Berlekamp, Conway &amp; Guy
              </footer>
            </div>
          </HashRouter>
        </ProgressProvider>
      </SoundProvider>
    </ThemeProvider>
  );
}
