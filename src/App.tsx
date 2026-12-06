import { HashRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ProgressProvider } from './context/ProgressContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { GamePage } from './pages/GamePage';
import { LabPage } from './pages/LabPage';

export default function App() {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <HashRouter>
          <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/game/:gameId" element={<GamePage />} />
                <Route path="/lab" element={<LabPage />} />
              </Routes>
            </main>
            <footer className="border-t border-[var(--border)] py-5 text-center text-xs text-[var(--ink-muted)]">
              Winning Ways Interactive Atlas · All 4 Volumes &amp; 25 Chapters of Berlekamp, Conway &amp; Guy
            </footer>
          </div>
        </HashRouter>
      </ProgressProvider>
    </ThemeProvider>
  );
}
