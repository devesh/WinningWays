import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { GAME_BY_ID } from '../data/catalog';
import { loadTutorialsForGame } from '../data/tutorials/loader';
import { GameStudio } from '../components/GameStudio';
import { GameTutorials } from '../types/game';

export function GamePage() {
  const { gameId } = useParams<{ gameId: string }>();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const initialMode =
    tabParam === 'learn' ? 'learn' : tabParam === 'analyze' ? 'analyze' : 'play';

  const game = gameId ? GAME_BY_ID[gameId] : undefined;
  const [loaded, setLoaded] = useState<{ gameId: string; tutorials: GameTutorials } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!game) return;
    let cancelled = false;
    setLoadError(null);
    loadTutorialsForGame(game.id, game.volumeId)
      .then((tutorials) => {
        if (!cancelled) {
          setLoaded({ gameId: game.id, tutorials });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load tutorial data.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [game?.id, game?.volumeId]);

  if (!game) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-title text-3xl font-bold text-[var(--ink)]">
          Game Not Found
        </h1>
        <p className="text-sm text-[var(--ink-muted)]">
          Could not locate game ID &ldquo;{gameId}&rdquo; in the Winning Ways atlas.
        </p>
        <Link to="/" className="btn-primary inline-block px-4 py-2 text-sm">
          Return to Atlas
        </Link>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-title text-2xl font-bold text-[var(--ink)]">
          Unable to Load Tutorial
        </h1>
        <p className="text-sm text-[var(--ink-muted)]">{loadError}</p>
        <Link to="/" className="btn-primary inline-block px-4 py-2 text-sm">
          Return to Atlas
        </Link>
      </div>
    );
  }

  if (!loaded || loaded.gameId !== game.id) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Loading tutorial…
      </div>
    );
  }

  return <GameStudio key={game.id} game={game} tutorials={loaded.tutorials} initialMode={initialMode} />;
}
