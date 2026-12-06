import React, { createContext, useContext, useEffect, useState } from 'react';

export interface GameProgress {
  played: boolean;
  won: boolean;
  learnDone: boolean;
  analyzeDone: boolean;
}

interface ProgressState {
  games: Record<string, GameProgress>;
}

interface ProgressContextValue {
  progress: ProgressState;
  markPlayed: (gameId: string, won?: boolean) => void;
  markLearnDone: (gameId: string) => void;
  markAnalyzeDone: (gameId: string) => void;
  resetProgress: () => void;
}

const STORAGE_KEY = 'winning-ways-progress-v1';

const defaultProgress: GameProgress = {
  played: false,
  won: false,
  learnDone: false,
  analyzeDone: false,
};

const ProgressContext = createContext<ProgressContextValue>({
  progress: { games: {} },
  markPlayed: () => {},
  markLearnDone: () => {},
  markAnalyzeDone: () => {},
  resetProgress: () => {},
});

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => {
    if (typeof window === 'undefined') return { games: {} };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProgressState;
        if (parsed && typeof parsed.games === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return { games: {} };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const markPlayed = (gameId: string, won = false) => {
    setProgress((prev) => {
      const cur = prev.games[gameId] ?? defaultProgress;
      return {
        games: {
          ...prev.games,
          [gameId]: { ...cur, played: true, won: cur.won || won },
        },
      };
    });
  };

  const markLearnDone = (gameId: string) => {
    setProgress((prev) => {
      const cur = prev.games[gameId] ?? defaultProgress;
      return {
        games: {
          ...prev.games,
          [gameId]: { ...cur, learnDone: true },
        },
      };
    });
  };

  const markAnalyzeDone = (gameId: string) => {
    setProgress((prev) => {
      const cur = prev.games[gameId] ?? defaultProgress;
      return {
        games: {
          ...prev.games,
          [gameId]: { ...cur, analyzeDone: true },
        },
      };
    });
  };

  const resetProgress = () => setProgress({ games: {} });

  return (
    <ProgressContext.Provider
      value={{ progress, markPlayed, markLearnDone, markAnalyzeDone, resetProgress }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  return useContext(ProgressContext);
}
